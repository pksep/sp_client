'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');
const {
  snapshot,
  compare
} = require('../scripts/white-screen/fd-snapshot.cjs');
test('passive FD scan distinguishes ownership, duplicate handles and mappings', t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'sp-fd-test-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const shared = directory + '/.org.chromium.synthetic';
  const fd = fs.openSync(shared, 'w');
  fs.ftruncateSync(fd, 2097152);
  fs.closeSync(fd);
  const inode = fs.statSync(shared).ino;
  function process(pid, parent, type, fds) {
    const root = directory + '/' + pid;
    fs.mkdirSync(root + '/fd', { recursive: true });
    const stat = Array(22).fill('0');
    stat[0] = 'S';
    stat[1] = String(parent);
    stat[19] = String(pid * 100);
    fs.writeFileSync(root + '/stat', pid + ' (chromium) ' + stat.join(' '));
    fs.writeFileSync(
      root + '/cmdline',
      '/usr/lib/chromium/chromium\0' +
        (type ? '--type=' + type + '\0' : '') +
        '--auth=not-for-output\0'
    );
    fs.writeFileSync(
      root + '/limits',
      'Max open files            1024                 524288               files\n'
    );
    fs.writeFileSync(
      root + '/maps',
      `1000-2000 rw-s 00000000 00:01 ${inode} hidden-path\n`
    );
    for (const number of fds) fs.symlinkSync(shared, root + '/fd/' + number);
  }
  process(100, 1, '', []);
  process(101, 100, 'renderer', [3, 4]);
  process(102, 100, 'gpu-process', [5]);
  process(103, 100, 'renderer', []);
  const flattened = directory + '/103/cmdline';
  fs.writeFileSync(
    flattened,
    fs.readFileSync(flattened, 'utf8').replace(/\0/g, ' ')
  );
  process(900, 1, 'renderer', [7]);
  const first = snapshot(directory, { rootPid: 100 });
  assert.equal(first.processes.length, 4);
  assert(first.processes.some(p => p.identity === '103:10300'));
  assert.equal(first.buffers.length, 1);
  assert.equal(first.buffers[0].owners.length, 3);
  const renderer = first.processes.find(p => p.type === 'renderer');
  assert.equal(renderer.fds, 2);
  assert.equal(renderer.sharedBufferSizes[2097152], 1);
  assert.equal(renderer.mappedTwoMiB, 2);
  assert(!JSON.stringify(first).includes('not-for-output'));
  assert(!JSON.stringify(first).includes(shared));
  const last = {
    ...first,
    at: new Date(Date.parse(first.at) + 15000).toISOString()
  };
  const delta = compare(first, last);
  assert.equal(delta.elapsedSeconds, 15);
  assert.equal(delta.retained, 1);
  assert.deepEqual(delta.ownership, { 'gpu-process+renderer': 1 });
  assert.equal(delta.created.length, 0);
  assert.equal(delta.closed.length, 0);
});
test('FD comparison distinguishes new unique buffers from closed buffers', () => {
  const first = {
    at: '2026-11-19T12:00:00Z',
    buffers: [
      { id: 'old', owners: [] },
      { id: 'retained', owners: [] }
    ]
  };
  const last = {
    at: '2026-11-19T12:00:10Z',
    buffers: [
      { id: 'retained', owners: [] },
      { id: 'new', owners: [{ type: 'renderer' }] }
    ]
  };
  const delta = compare(first, last);
  assert.equal(delta.retained, 1);
  assert.deepEqual(
    delta.created.map(b => b.id),
    ['new']
  );
  assert.deepEqual(
    delta.closed.map(b => b.id),
    ['old']
  );
});
