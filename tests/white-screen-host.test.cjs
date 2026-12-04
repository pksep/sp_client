const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path'),
  http = require('node:http');
const core = require('../scripts/white-screen/core.cjs');
const {
  crashFiles,
  probe,
  budget,
  detailDue,
  resourceWarnings,
  tick
} = require('../scripts/white-screen/collector.cjs');
function temporary(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sp-diagnostic-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function fakeProcess(dir, pid, args, parent = 1, start = 100) {
  const p = path.join(dir, String(pid));
  fs.mkdirSync(p + '/fd', { recursive: true });
  fs.writeFileSync(p + '/cmdline', args + '\0');
  fs.writeFileSync(p + '/comm', 'chromium\n');
  const stat = Array(30).fill('0');
  stat[0] = 'S';
  stat[1] = String(parent);
  stat[11] = '12';
  stat[12] = '8';
  stat[19] = String(start);
  fs.writeFileSync(p + '/stat', `${pid} (chromium) ${stat.join(' ')}`);
  fs.writeFileSync(
    p + '/limits',
    'Max open files            1024                 8192                 files\n'
  );
  fs.writeFileSync(p + '/status', 'VmRSS:\t4096 kB\n');
  fs.writeFileSync(p + '/smaps_rollup', 'Pss_Shmem: 32 kB\n');
  return p;
}
test('all Chromium profiles, flattened cmdline, inheritance, PID reuse and unique shm', t => {
  const dir = temporary(t),
    proc = dir + '/proc';
  fs.mkdirSync(proc);
  fakeProcess(
    proc,
    10,
    '/usr/lib/chromium/chromium --user-data-dir=/run/user/1000/smart-press-chromium-profile --disable-gpu'
  );
  const p = fakeProcess(
    proc,
    11,
    '/usr/lib/chromium/chromium --type=renderer',
    10,
    200
  );
  fakeProcess(proc, 12, '/usr/lib/chromium/chromium\0--type=renderer', 1, 300);
  const shm = dir + '/shm-buffer';
  fs.writeFileSync(shm, Buffer.alloc(2048));
  fs.symlinkSync(shm, p + '/fd/5');
  fs.symlinkSync(shm, p + '/fd/6');
  let rows = core.processes(proc, process.getuid(), true);
  assert.equal(rows.length, 3);
  assert.equal(rows[1].profile, 'special');
  assert.equal(rows[2].profile, 'ordinary');
  assert.equal(rows[1].categories['shared-memory'], 2);
  assert.equal(rows[1].uniqueSharedBufferBytes, 2048);
  assert.equal(rows[1].pssShmemKb, 32);
  assert.equal(rows[1].cpuTicks, 20);
  const old = rows[1].identity;
  fakeProcess(proc, 11, '/usr/lib/chromium/chromium --type=renderer', 10, 201);
  assert.notEqual(core.processes(proc, process.getuid())[1].identity, old);
});
test('tail cursor survives partial Cyrillic lines, truncation and rotation; drops session content', t => {
  const dir = temporary(t),
    file = dir + '/log';
  fs.writeFileSync(
    file,
    'unrelated sensitive session output\n[1:2:ERROR:foo] Сбой'
  );
  let r = core.tailLog(file);
  assert.deepEqual(r.lines, []);
  fs.appendFileSync(file, ' графики\n');
  r = core.tailLog(file, r.cursor);
  assert.equal(r.lines[0], '[1:2:ERROR:foo] Сбой графики');
  assert.deepEqual(core.tailLog(file, r.cursor).lines, []);
  fs.writeFileSync(file, '[1:2:FATAL:x] a\n');
  r = core.tailLog(file, r.cursor);
  assert.equal(r.lines.length, 1);
  fs.renameSync(file, file + '.old');
  fs.writeFileSync(file, '[1:2:WARNING:x] b\n');
  assert.equal(core.tailLog(file, r.cursor).lines[0], '[1:2:WARNING:x] b');
  fs.writeFileSync(
    file,
    '[1:2:1119/123456:INFO:CONSOLE(12)] ERROR password=private\n[1:2:1119/123456:ERROR:gpu] AllocateRingBuffer failed\n'
  );
  const fresh = core.tailLog(file);
  assert.equal(fresh.lines.length, 1);
  assert.ok(!JSON.stringify(fresh.lines).includes('private'));
});
test('redacts known secrets and URLs before retention', () => {
  const r = core.clean(
    'https://example.test/a?token=hidden user@example.test password="abc def" authorization: BearerSomething eyJabc.abc.xyz hvs.not-real'
  );
  for (const s of [
    'example.test',
    'abc def',
    'BearerSomething',
    'eyJabc',
    'hvs.not-real'
  ])
    assert.ok(!r.includes(s));
  assert.equal(core.clean('x'.repeat(1000)).length, 800);
});
test('incident history includes rotated samples, rejects stale/future rows and cools down', t => {
  const dir = temporary(t),
    now = Date.now();
  for (const [file, delta] of [
    ['samples-1-abc.jsonl', -10000],
    ['samples.jsonl', 0],
    ['samples-2-def.jsonl', 100000]
  ])
    fs.writeFileSync(
      dir + '/' + file,
      JSON.stringify({ at: new Date(now + delta).toISOString() }) + '\n'
    );
  assert.equal(core.recent(dir, now).length, 2);
  const state = {};
  assert.ok(core.incident(dir, 'test', state, {}, now));
  assert.equal(core.incident(dir, 'test', state, {}, now + 1000), null);
  const saved = JSON.parse(
    fs.readFileSync(
      dir + '/' + fs.readdirSync(dir).find(n => n.startsWith('incident-'))
    )
  );
  assert.equal(saved.history.length, 2);
});
test('storage retention bounds own diagnostics and preserves state and original files', t => {
  const dir = temporary(t);
  for (const n of [
    'events.jsonl',
    'samples.jsonl',
    'crash-a.dmp',
    'state.json',
    'status.json',
    'original.log'
  ])
    fs.writeFileSync(dir + '/' + n, '12345678');
  assert.ok(core.prune(dir, Date.now(), 8) <= 8);
  for (const n of ['state.json', 'status.json', 'original.log'])
    assert.ok(fs.existsSync(dir + '/' + n));
});
test('dump archive has limits, deduplicates, validates MDMP and never deletes source', t => {
  const dir = temporary(t),
    root = dir + '/source',
    out = dir + '/out';
  fs.mkdirSync(root + '/pending', { recursive: true });
  fs.mkdirSync(root + '/completed');
  fs.mkdirSync(out);
  fs.writeFileSync(root + '/pending/abc.dmp', 'MDMPfixture');
  fs.writeFileSync(root + '/completed/abc.dmp', 'MDMPfixture');
  fs.writeFileSync(root + '/pending/def.dmp', 'not dump');
  for (const file of ['pending/abc.dmp', 'completed/abc.dmp'])
    fs.utimesSync(root + '/' + file, 1000, 1000);
  const state = { startedAt: Date.now() + 1000 };
  let found = crashFiles(state, { directory: out, roots: [root] });
  assert.equal(found.length, 1);
  assert.equal(found[0].historical, true);
  assert.equal(fs.readdirSync(out).length, 1);
  assert.deepEqual(crashFiles(state, { directory: out, roots: [root] }), []);
  assert.ok(fs.existsSync(root + '/pending/abc.dmp'));
  assert.equal(
    fs.statSync(out + '/' + fs.readdirSync(out)[0]).mode & 0o777,
    0o600
  );
});
test('budget sheds expensive sampling after repeated CPU or high RSS, never changes browser', () => {
  const s = {};
  budget(s, 220, 30000000);
  budget(s, 220, 30000000);
  assert.ok(!s.disableExtended);
  budget(s, 220, 30000000);
  assert.equal(s.disableExtended, true);
  const r = {};
  budget(r, 0, 90 * 1024 * 1024);
  assert.equal(r.disableExtended, true);
});
test('budget retries extended sampling with bounded backoff and recovers after a cheap sample', () => {
  const s = { detailAt: 0, disableExtended: true };
  const now = 1000000;
  assert.equal(detailDue(s, now), false);
  assert.equal(detailDue(s, now + 59999), false);
  assert.equal(detailDue(s, now + 60000), true);
  budget(s, 800, 90000000, true, now + 60000);
  assert.equal(s.disableExtended, true);
  assert.equal(s.extendedRetryAt, now + 120000);
  for (let i = 0; i < 10; i++) budget(s, 800, 90000000, true, now + 120000);
  assert.equal(s.extendedBackoffMs, 900000);
  budget(s, 20, 30000000, true, now + 1020000);
  assert.equal(s.disableExtended, false);
  assert.equal(s.extendedRetryAt, null);
});
test('shared-memory statfs records bytes and inodes and missing filesystem is explicit', t => {
  const dir = temporary(t);
  const s = core.sharedMemory(dir);
  assert.ok(s.totalBytes > 0);
  assert.equal(s.usedBytes + s.freeBytes, s.totalBytes);
  assert.ok(s.freeInodes >= 0);
  assert.deepEqual(core.sharedMemory(dir + '/missing'), {
    unavailable: true,
    code: 'ENOENT'
  });
});
test('growth warnings use renderer identity, expire history and bound it to 91 samples', () => {
  const state = {};
  const sample = (identity, fds) => ({
    processes: [{ identity, type: 'renderer', fds }],
    system: { sharedMemory: { usedRatio: 0.2 } }
  });
  assert.deepEqual(resourceWarnings(state, sample('1:1', 20), 1000000), []);
  const warnings = resourceWarnings(state, sample('1:1', 120), 1100000);
  assert.equal(warnings[0].kind, 'renderer_fd_growth');
  assert.equal(warnings[0].delta, 100);
  assert.deepEqual(resourceWarnings(state, sample('1:2', 500), 1110000), []);
  assert.ok(!state.fdHistory['1:1']);
  for (let i = 0; i < 200; i++)
    resourceWarnings(state, sample('1:2', 500), 1120000 + i * 1000);
  assert.equal(state.fdHistory['1:2'].length, 91);
  assert.deepEqual(resourceWarnings(state, sample('1:2', 1000), 3000000), []);
});
test('shared-memory warning requires a continuous minute over 75 percent, resets on gaps', () => {
  const state = {};
  const sample = usedRatio => ({
    processes: [],
    system: { sharedMemory: { usedRatio } }
  });
  for (let delta = 0; delta < 60000; delta += 10000)
    assert.deepEqual(resourceWarnings(state, sample(0.8), 1000000 + delta), []);
  assert.equal(
    resourceWarnings(state, sample(0.8), 1060000)[0].kind,
    'shared_memory_pressure'
  );
  assert.deepEqual(resourceWarnings(state, sample(0.75), 1070000), []);
  assert.deepEqual(resourceWarnings(state, sample(0.9), 1080000), []);
  assert.deepEqual(resourceWarnings(state, sample(0.9), 1150000), []);
  assert.deepEqual(resourceWarnings(state, sample(undefined), 1160000), []);
  assert.equal(state.shmHighSince, null);
});
test('health probe keeps status/timing only, bounds response and times out', async t => {
  const server = http.createServer((q, r) => {
    if (q.url === '/hang') return;
    if (q.url === '/large') return r.end('x'.repeat(1100000));
    r.end('{"phase":"idle","token":"never log me"}');
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  const base = 'http://127.0.0.1:' + server.address().port;
  const result = await probe(base, true);
  assert.equal(result.phase, 'idle');
  assert.ok(!JSON.stringify(result).includes('token'));
  assert.equal((await probe(base + '/large')).bodyTruncated, true);
  assert.equal((await probe(base + '/hang')).timeout, true);
});
test('sampling fake processes records disappearance as unknown, without API/application changes', async t => {
  const dir = temporary(t),
    proc = dir + '/proc',
    out = dir + '/out';
  fs.mkdirSync(proc);
  fs.mkdirSync(out);
  const now = Date.now();
  fs.writeFileSync(
    out + '/state.json',
    JSON.stringify({
      detailAt: now,
      processes: [{ identity: '2:1', type: 'renderer', profile: 'ordinary' }]
    })
  );
  const s = await tick({
    directory: out,
    proc,
    sys: dir,
    logs: [],
    crashRoots: [],
    now,
    print: false
  });
  assert.equal(s.browserProcesses, 0);
  assert.equal(s.incidentIds.length, 1);
  const log = fs.readFileSync(out + '/events.jsonl', 'utf8');
  assert.match(log, /unknown/);
  assert.ok(!log.includes('crash confirmed'));
});

test('persistent watcher samples in one process and independent marks cannot overwrite its state', async t => {
  const cp = require('node:child_process'),
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sp-watch-test-'));
  fs.mkdirSync(dir + '/proc');
  fs.mkdirSync(dir + '/out');
  fs.writeFileSync(
    dir + '/out/state.json',
    JSON.stringify({ detailAt: Date.now() })
  );
  const collector = path.resolve(
    __dirname,
    '../scripts/white-screen/collector.cjs'
  );
  const child = cp.spawn(
    process.execPath,
    [
      '-e',
      `require(${JSON.stringify(collector)}).watch(${JSON.stringify({ directory: dir + '/out', proc: dir + '/proc', sys: dir, logs: [], crashRoots: [] })})`
    ],
    { stdio: 'ignore' }
  );
  t.after(async () => {
    if (child.exitCode === null) {
      child.kill('SIGTERM');
      await new Promise(r => child.once('exit', r));
    }
    fs.rmSync(dir, { recursive: true, force: true });
  });
  for (let i = 0; i < 100 && !fs.existsSync(dir + '/out/status.json'); i++)
    await new Promise(r => setTimeout(r, 20));
  assert.equal(
    JSON.parse(fs.readFileSync(dir + '/out/status.json')).mode,
    'watch'
  );
  const before = fs.readFileSync(dir + '/out/state.json', 'utf8');
  const marked = cp.spawnSync(process.execPath, [collector, 'mark'], {
    encoding: 'utf8',
    env: { ...process.env, SP_DIAGNOSTICS_DIR: dir + '/out' }
  });
  assert.equal(marked.status, 0);
  assert.equal(fs.readFileSync(dir + '/out/state.json', 'utf8'), before);
  assert.ok(fs.existsSync(dir + '/out/mark-state.json'));
  assert.equal(child.exitCode, null);
});
