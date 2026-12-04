'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

// Passive /proc metadata only: never read shared-memory contents, environment,
// complete command lines, socket traffic or application data.
function snapshot(proc = '/proc', options = {}) {
  const rows = [];
  for (const pid of fs.readdirSync(proc).filter(n => /^\d+$/.test(n))) {
    try {
      const directory = path.join(proc, pid);
      if (fs.statSync(directory).uid !== (options.uid ?? process.getuid()))
        continue;
      const command = fs
        .readFileSync(directory + '/cmdline', 'utf8')
        .split('\0')
        .flatMap(argument => argument.split(' '));
      if (!/(?:chromium|chrome)(?:-browser)?$/.test(command[0])) continue;
      const stat = fs.readFileSync(directory + '/stat', 'utf8');
      const fields = stat.slice(stat.lastIndexOf(')') + 2).split(' ');
      rows.push({
        pid: +pid,
        parent: +fields[1],
        identity: pid + ':' + fields[19],
        type: command.find(a => a.startsWith('--type='))?.slice(7) || 'browser'
      });
    } catch {}
  }
  const byPid = new Map(rows.map(p => [p.pid, p]));
  const belongs = row => {
    if (!options.rootPid) return true;
    for (let i = 0; row && i < 32; i++, row = byPid.get(row.parent))
      if (row.pid === options.rootPid) return true;
    return false;
  };
  const buffers = new Map(),
    processes = [];
  for (const row of rows.filter(belongs)) {
    try {
      const directory = path.join(proc, String(row.pid));
      const fds = fs.readdirSync(directory + '/fd');
      const categories = {},
        sizes = {},
        seen = new Set();
      let mappedTwoMiB = 0,
        twoMiBDescriptors = 0;
      const maps = fs
        .readFileSync(directory + '/maps', 'utf8')
        .split('\n')
        .map(line => line.trim().split(/\s+/))
        .filter(parts => parts.length >= 5)
        .map(parts => ({ inode: parts[4], permissions: parts[1] }));
      for (const fd of fds) {
        try {
          const file = directory + '/fd/' + fd,
            target = fs.readlinkSync(file);
          const category = /shm|memfd|org\.chromium/.test(target)
            ? 'shared-memory'
            : target.startsWith('socket:')
              ? 'socket'
              : target.startsWith('pipe:')
                ? 'pipe'
                : target.startsWith('anon_inode:')
                  ? 'anonymous'
                  : 'other';
          categories[category] = (categories[category] || 0) + 1;
          if (category !== 'shared-memory') continue;
          const stat = fs.statSync(file),
            key = stat.dev + ':' + stat.ino;
          if (!seen.has(key)) {
            seen.add(key);
            sizes[stat.size] = (sizes[stat.size] || 0) + 1;
          }
          if (stat.size !== 2097152) continue;
          twoMiBDescriptors++;
          if (maps.some(m => m.inode === String(stat.ino))) mappedTwoMiB++;
          const id = crypto
            .createHash('sha256')
            .update(key)
            .digest('hex')
            .slice(0, 24);
          if (!buffers.has(id)) buffers.set(id, { id, owners: [] });
          buffers
            .get(id)
            .owners.push({ identity: row.identity, type: row.type, fd: +fd });
        } catch {}
      }
      const limits = fs
        .readFileSync(directory + '/limits', 'utf8')
        .match(/^Max open files\s+(\d+)\s+(\d+)/m);
      processes.push({
        ...row,
        fds: fds.length,
        limit: limits ? +limits[1] : null,
        categories,
        sharedBufferSizes: sizes,
        twoMiBDescriptors,
        mappedTwoMiB
      });
    } catch {}
  }
  return {
    at: new Date().toISOString(),
    processes,
    buffers: [...buffers.values()]
  };
}

function compare(first, last) {
  const a = new Map(first.buffers.map(b => [b.id, b]));
  const b = new Map(last.buffers.map(b => [b.id, b]));
  const ownership = {};
  for (const buffer of last.buffers) {
    const key = [...new Set(buffer.owners.map(o => o.type))].sort().join('+');
    ownership[key] = (ownership[key] || 0) + 1;
  }
  return {
    elapsedSeconds: (Date.parse(last.at) - Date.parse(first.at)) / 1000,
    retained: first.buffers.filter(x => b.has(x.id)).length,
    created: last.buffers.filter(x => !a.has(x.id)),
    closed: first.buffers.filter(x => !b.has(x.id)),
    ownership
  };
}

module.exports = { snapshot, compare };
