#!/usr/bin/env node
'use strict';
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os'),
  cp = require('node:child_process'),
  http = require('node:http');
const core = require('./core.cjs');
const directory =
  process.env.SP_DIAGNOSTICS_DIR ||
  path.join(os.homedir(), '.local/state/smart-press-diagnostics');
function loadState(dir = directory, name = 'state') {
  try {
    return JSON.parse(core.read(path.join(dir, name + '.json')));
  } catch {
    return {};
  }
}
function saveState(state, dir = directory, name = 'state') {
  const tmp = path.join(dir, name + '.new');
  fs.writeFileSync(tmp, JSON.stringify(state), { mode: 0o600 });
  fs.renameSync(tmp, path.join(dir, name + '.json'));
}
function crashFiles(state, options = {}) {
  const outputDir = options.directory || directory,
    now = options.now || Date.now();
  state.crashes ||= {};
  const roots = options.roots || [
    path.join(os.homedir(), '.config/chromium/Crash Reports'),
    '/run/user/' +
      process.getuid() +
      '/smart-press-chromium-profile/Crash Reports'
  ];
  const found = [];
  for (const root of roots)
    for (const sub of ['pending', 'completed']) {
      const dir = path.join(root, sub);
      let files;
      try {
        files = fs.readdirSync(dir);
      } catch {
        continue;
      }
      for (const name of files.filter(n => /^[a-f\d-]+\.dmp$/.test(n)))
        try {
          const file = path.join(dir, name),
            s = fs.lstatSync(file);
          if (!s.isFile()) continue;
          const key = core.hash(
            root + '/' + name + ':' + s.mtimeMs + ':' + s.size
          );
          if (state.crashes[key]) continue;
          if (found.length >= 2) return found;
          if (s.size > 16 * 1024 * 1024) {
            state.crashes[key] = now;
            found.push({ skipped: 'dump exceeds 16 MiB', historical: true });
            continue;
          }
          const bytes = fs.readFileSync(file);
          if (bytes.subarray(0, 4).toString() !== 'MDMP') {
            state.crashes[key] = now;
            continue;
          }
          const hash = core.hash(bytes),
            target = path.join(outputDir, 'crash-' + hash + '.dmp');
          if (!fs.existsSync(target))
            fs.writeFileSync(target, bytes, { mode: 0o600, flag: 'wx' });
          state.crashes[key] = now;
          found.push({
            hash,
            bytes: s.size,
            mtime: s.mtime.toISOString(),
            profile: root.includes('/run/user/') ? 'special' : 'ordinary',
            historical: s.mtimeMs < (state.startedAt || now)
          });
        } catch {}
    }
  return found;
}
function probe(url, parse = false) {
  // Native HTTP avoids the memory overhead of fetch in a ten-second oneshot.
  return new Promise(resolve => {
    const started = performance.now();
    let done = false,
      timer;
    const finish = value => {
      if (!done) {
        done = true;
        clearTimeout(timer);
        resolve({ ...value, ms: Math.round(performance.now() - started) });
      }
    };
    const request = http.get(url, { agent: false }, response => {
      let bytes = 0,
        text = '';
      response.on('data', chunk => {
        bytes += chunk.length;
        if (parse && bytes < 4096) text += chunk.toString();
        if (bytes > 1024 * 1024) {
          finish({ status: response.statusCode, bodyTruncated: true });
          response.destroy();
        }
      });
      response.on('end', () => {
        let phase;
        try {
          phase = JSON.parse(text).phase;
        } catch {}
        finish({
          status: response.statusCode,
          ...(['idle', 'running', 'pending', 'shutting-down'].includes(phase)
            ? { phase }
            : {})
        });
      });
      response.on('error', () => finish({ failed: true }));
    });
    request.on('error', () => finish({ failed: true }));
    timer = setTimeout(() => {
      finish({ failed: true, timeout: true });
      request.destroy();
    }, 1800);
  });
}
function budget(state, cpuMs, rss, detail = false, now = Date.now()) {
  // Detailed FD inode/smaps collection runs once per minute, not every tick.
  state.slowCount =
    cpuMs > (detail ? 700 : 200) ? (state.slowCount || 0) + 1 : 0;
  const overBudget = rss > 80 * 1024 * 1024 || state.slowCount >= 3;
  if (overBudget && (!state.disableExtended || detail)) {
    state.disableExtended = true;
    state.extendedBackoffMs = Math.min(
      900000,
      (state.extendedBackoffMs || 30000) * 2
    );
    state.extendedRetryAt = now + state.extendedBackoffMs;
  } else if (detail && !overBudget) {
    state.disableExtended = false;
    state.extendedBackoffMs = 0;
    state.extendedRetryAt = null;
  }
}
function detailDue(state, now) {
  // Migrate old permanently-disabled states to bounded, cautious retries.
  if (state.disableExtended && !state.extendedRetryAt) {
    state.extendedRetryAt = now + 60000;
  }
  return (
    now - (state.detailAt || 0) >= 60000 &&
    (!state.disableExtended || now >= state.extendedRetryAt)
  );
}
function resourceWarnings(state, sample, now) {
  const warnings = [];
  const history = {};
  for (const p of sample.processes
    .filter(p => p.type === 'renderer')
    .slice(0, 16)) {
    const previous = (state.fdHistory?.[p.identity] || []).filter(
      s => s.at >= now - 900000 && s.at < now
    );
    const first = previous[0];
    p.fdGrowth15m = first ? p.fds - first.fds : 0;
    p.fdGrowthWindowMs = first ? now - first.at : 0;
    if (p.fdGrowth15m >= 100)
      warnings.push({
        kind: 'renderer_fd_growth',
        identity: p.identity,
        delta: p.fdGrowth15m,
        windowMs: p.fdGrowthWindowMs
      });
    history[p.identity] = [...previous, { at: now, fds: p.fds }].slice(-91);
  }
  state.fdHistory = history;
  const ratio = sample.system.sharedMemory?.usedRatio;
  if (Number.isFinite(ratio) && ratio > 0.75) {
    if (!state.shmSeenAt || now - state.shmSeenAt > 30000)
      state.shmHighSince = now;
    state.shmHighSince ??= now;
    if (now - state.shmHighSince >= 60000)
      warnings.push({
        kind: 'shared_memory_pressure',
        usedRatio: ratio,
        durationMs: now - state.shmHighSince
      });
    state.shmSeenAt = now;
  } else {
    state.shmHighSince = null;
    state.shmSeenAt = null;
  }
  return warnings;
}
async function tick(options = {}) {
  const dir = options.directory || directory,
    began = performance.now(),
    cpu = process.cpuUsage(),
    now = options.now || Date.now();
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const state = loadState(dir);
  state.startedAt ||= now;
  const detail = detailDue(state, now);
  const bootId = core.read('/proc/sys/kernel/random/boot_id').trim();
  const sample = {
    at: new Date(now).toISOString(),
    bootId,
    processes: core.processes(
      options.proc || '/proc',
      process.getuid(),
      detail
    ),
    system: core.system(
      options.proc || '/proc',
      options.sys || '/sys',
      options.shm || '/dev/shm'
    )
  };
  const events = [];
  try {
    const pages = JSON.parse(
      core.read(path.join(dir, 'frontend-status.json'))
    ).pages;
    sample.frontend = Object.entries(pages)
      .slice(0, 8)
      .map(([session, page]) => ({
        session,
        visibility: page.visibility,
        ageMs: Math.max(0, now - Date.parse(page.at))
      }));
    for (const page of sample.frontend)
      if (
        page.visibility === 'visible' &&
        page.ageMs > 30000 &&
        page.ageMs < 900000
      )
        events.push({
          kind: 'frontend_heartbeat_missing',
          session: page.session,
          ageMs: page.ageMs,
          cause:
            'unknown: tab may be stalled, throttled, closed or disconnected'
        });
  } catch {}
  if (state.bootId && state.bootId !== bootId) {
    events.push({ kind: 'host_reboot' });
    state.processes = [];
    state.fdHistory = {};
    state.shmHighSince = null;
    state.shmSeenAt = null;
  }
  state.bootId = bootId;
  const present = new Set(sample.processes.map(p => p.identity));
  for (const previous of state.processes || [])
    if (!present.has(previous.identity))
      events.push({
        kind: 'process_disappeared',
        identity: previous.identity,
        type: previous.type,
        profile: previous.profile,
        cause: 'unknown: exit status unavailable for unowned processes'
      });
  const prior = new Set((state.processes || []).map(p => p.identity));
  for (const p of sample.processes)
    if (!prior.has(p.identity))
      events.push({
        kind: 'process_started',
        identity: p.identity,
        type: p.type,
        profile: p.profile
      });
  state.logs ||= {};
  for (const [name, file] of options.logs || [
    ['kiosk', path.join(os.homedir(), '.local/state/smart-press-kiosk.log')],
    ['desktop', path.join(os.homedir(), '.xsession-errors')]
  ]) {
    const tail = core.tailLog(file, state.logs[name]);
    state.logs[name] = tail.cursor;
    for (const message of tail.lines)
      events.push({ kind: 'browser_log', source: name, message });
  }
  const dumps = crashFiles(state, {
    directory: dir,
    roots: options.crashRoots,
    now
  });
  for (const dump of dumps) events.push({ kind: 'crash_dump', ...dump });
  if (detail) {
    const [ui, api] = await Promise.all([
      probe('http://127.0.0.1:5001/production/manual'),
      probe('http://127.0.0.1:5002/api/system-shutdown/status', true)
    ]);
    sample.health = { ui, api };
    const format =
      '{"name":{{json .Name}},"imageId":{{json .Image}},"containerId":{{json .Id}},"running":{{json .State.Running}},"startedAt":{{json .State.StartedAt}},"restarts":{{json .RestartCount}},"oom":{{json .State.OOMKilled}}}';
    try {
      sample.containers = cp
        .execFileSync(
          'docker',
          ['inspect', '--format', format, 'sp-client', 'sp-server'],
          {
            encoding: 'utf8',
            timeout: 1500,
            maxBuffer: 10000,
            stdio: ['ignore', 'pipe', 'ignore']
          }
        )
        .trim()
        .split('\n')
        .map(s => JSON.parse(s));
    } catch {
      sample.containerInspectUnavailable = true;
    }
    try {
      sample.throttled = cp
        .execFileSync('vcgencmd', ['get_throttled'], {
          encoding: 'utf8',
          timeout: 1000,
          stdio: ['ignore', 'pipe', 'ignore']
        })
        .trim();
    } catch {}
    try {
      sample.chromiumVersion = cp
        .execFileSync('dpkg-query', ['-W', '-f=$' + '{Version}', 'chromium'], {
          encoding: 'utf8',
          timeout: 1000,
          stdio: ['ignore', 'pipe', 'ignore']
        })
        .trim();
    } catch {}
    state.detailAt = now;
  }
  const warnings = resourceWarnings(state, sample, now);
  core.append(dir, 'samples', sample);
  const incidentIds = [];
  for (const warning of warnings) {
    const id = core.incident(
      dir,
      warning.kind + ':' + (warning.identity || 'host'),
      state,
      { ...sample, trigger: warning },
      now
    );
    if (id) {
      incidentIds.push(id);
      core.append(dir, 'events', { at: sample.at, ...warning, incidentId: id });
      if (options.watch)
        console.warn(
          JSON.stringify({ at: sample.at, ...warning, incidentId: id })
        );
    }
  }
  for (const p of sample.processes.filter(p => p.fdPressure)) {
    const id = core.incident(
      dir,
      'descriptor_pressure:' + p.identity,
      state,
      sample,
      now
    );
    if (id) incidentIds.push(id);
  }
  for (const e of events) {
    core.append(dir, 'events', { at: sample.at, ...e });
    if (
      (e.kind === 'process_disappeared' &&
        ['browser', 'renderer', 'gpu-process'].includes(e.type)) ||
      e.kind === 'frontend_heartbeat_missing' ||
      (e.kind === 'crash_dump' && !e.historical) ||
      (e.kind === 'browser_log' &&
        /FATAL|AllocateRingBuffer|Too many open|shared_memory|Out of memory/i.test(
          e.message
        ))
    ) {
      const id = core.incident(
        dir,
        e.kind + ':' + (e.identity || e.hash || e.source),
        state,
        { ...sample, trigger: e },
        now
      );
      if (id) incidentIds.push(id);
    }
  }
  state.processes = sample.processes.map(({ identity, type, profile }) => ({
    identity,
    type,
    profile
  }));
  const usage = process.cpuUsage(cpu),
    cpuMs = (usage.user + usage.system) / 1000,
    rss = process.memoryUsage().rss;
  budget(state, cpuMs, rss, detail, now);
  state.incidents = Object.fromEntries(
    Object.entries(state.incidents || {}).filter(
      ([, at]) => now - at < 7 * 86400000
    )
  );
  state.crashes = Object.fromEntries(
    Object.entries(state.crashes || {}).slice(-512)
  );
  const status = {
    at: sample.at,
    browserProcesses: sample.processes.length,
    fdPressure: sample.processes
      .filter(p => p.fdPressure)
      .map(p => ({
        identity: p.identity,
        type: p.type,
        fds: p.fds,
        limit: p.softLimit
      })),
    incidentIds,
    warnings,
    sharedMemory: sample.system.sharedMemory,
    elapsedMs: Math.round(performance.now() - began),
    cpuMs: Math.round(cpuMs),
    totalProcessCpuMs: Math.round(
      (process.cpuUsage().user + process.cpuUsage().system) / 1000
    ),
    mode: options.watch ? 'watch' : 'oneshot',
    rssBytes: rss,
    extendedSamplingDisabled: !!state.disableExtended,
    extendedRetryAt: state.extendedRetryAt || null,
    bytesRetained: core.prune(dir)
  };
  saveState(state, dir);
  fs.writeFileSync(
    path.join(dir, 'status.json'),
    JSON.stringify(status, null, 2) + '\n',
    { mode: 0o600 }
  );
  if (options.print !== false) console.log(JSON.stringify(status));
  return status;
}
async function watch(options = {}) {
  // Keep a single low-priority process: ARM's Node startup costs more than the
  // actual cheap sample. Sequential ticks cannot overlap or queue up work.
  for (;;) {
    const started = performance.now();
    try {
      await tick({ ...options, watch: true, print: false });
    } catch {
      console.error('Passive diagnostics sample failed');
    }
    await new Promise(resolve =>
      setTimeout(resolve, Math.max(1000, 10000 - (performance.now() - started)))
    );
  }
}
if (require.main === module) {
  const mode = process.argv[2] || 'sample';
  if (mode === 'mark') {
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
    const now = Date.now(),
      state = loadState(directory, 'mark-state');
    core.append(directory, 'events', {
      at: new Date(now).toISOString(),
      kind: 'operator_mark'
    });
    console.log(
      JSON.stringify({
        incidentId: core.incident(
          directory,
          'operator_mark',
          state,
          {
            at: new Date(now).toISOString(),
            processes: core.processes('/proc', process.getuid(), true),
            system: core.system()
          },
          now
        )
      })
    );
    saveState(state, directory, 'mark-state');
    core.prune(directory);
  } else if (mode === 'archive') {
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
    const state = loadState(directory, 'archive-state'),
      found = crashFiles(state);
    core.append(directory, 'events', {
      at: new Date().toISOString(),
      kind: 'prelaunch_archive',
      dumps: found
    });
    saveState(state, directory, 'archive-state');
    core.prune(directory);
    console.log(JSON.stringify({ archived: found.length }));
  } else if (mode === 'watch')
    watch().catch(() => {
      process.exitCode = 1;
    });
  else if (mode === 'status')
    console.log(core.read(path.join(directory, 'status.json')) || '{}');
  else if (mode === 'sample')
    tick().catch(() => {
      console.error(
        JSON.stringify({
          failed: true,
          message: 'Collector failed; no application action taken'
        })
      );
      process.exitCode = 1;
    });
  else process.exitCode = 2;
}
module.exports = {
  tick,
  crashFiles,
  probe,
  budget,
  detailDue,
  resourceWarnings,
  watch
};
