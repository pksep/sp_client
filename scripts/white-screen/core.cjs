'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const LIMIT = 200 * 1024 * 1024;
const AGE = 7 * 86400000;
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
function read(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}
function clean(value) {
  return String(value)
    .replace(/(?:Bearer\s+)?eyJ[\w=-]+\.[\w=-]+\.[\w=-]+/g, '[JWT]')
    .replace(/\b(?:hvs\.|gh[pousr]_|glpat-)[\w.-]+/g, '[CREDENTIAL]')
    .replace(
      /\b(?:https?|wss?|postgres(?:ql)?|redis|amqps?):\/\/[^\s<>"')]+/gi,
      '[URL]'
    )
    .replace(
      /\b(?:token|secret|password|authorization|cookie|api[_-]?key)\b\s*["']?\s*[:=]\s*(?:"[^"]*"|'[^']*'|[^\s,;}]+)/gi,
      '[CREDENTIAL]'
    )
    .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
    .slice(0, 800);
}
function processes(proc = '/proc', uid = process.getuid(), detail = false) {
  const result = [];
  for (const pid of fs.readdirSync(proc).filter(n => /^\d+$/.test(n))) {
    try {
      const root = path.join(proc, pid);
      if (read(root + '/comm').trim() !== 'chromium') continue;
      if (fs.statSync(root).uid !== uid) continue;
      const args = read(root + '/cmdline')
        .split('\0')
        .flatMap(s => s.split(' '));
      if (args[0] !== '/usr/lib/chromium/chromium') continue;
      const stat = read(root + '/stat')
        .split(') ')[1]
        ?.split(' ');
      const limits = read(root + '/limits').match(
        /^Max open files\s+(\d+)\s+(\d+)/m
      );
      if (!stat || !limits) continue;
      const status = read(root + '/status'),
        fds = fs.readdirSync(root + '/fd');
      const row = {
        pid: +pid,
        parent: +stat[1],
        startTicks: stat[19],
        identity: pid + ':' + stat[19],
        type: args.find(a => a.startsWith('--type='))?.slice(7) || 'browser',
        profile: args.some(a => a.includes('smart-press-chromium-profile'))
          ? 'special'
          : 'ordinary',
        softwareRendering: args.includes('--disable-gpu'),
        cpuTicks: Number(stat[11]) + Number(stat[12]),
        rssKb: Number(status.match(/^VmRSS:\s+(\d+)/m)?.[1] || 0),
        fds: fds.length,
        softLimit: +limits[1],
        hardLimit: +limits[2],
        fdPressure: fds.length / Number(limits[1]) >= 0.75
      };
      if (detail) {
        const categories = {},
          sizes = {},
          seen = new Set();
        let uniqueSharedBytes = 0;
        for (const fd of fds)
          try {
            const file = root + '/fd/' + fd,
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
            if (category === 'shared-memory') {
              const s = fs.statSync(file),
                key = s.dev + ':' + s.ino;
              if (!seen.has(key)) {
                seen.add(key);
                uniqueSharedBytes += s.size;
                sizes[s.size] = (sizes[s.size] || 0) + 1;
              }
            }
          } catch {}
        row.categories = categories;
        row.uniqueSharedBufferBytes = uniqueSharedBytes;
        row.sharedBufferSizes = sizes;
        row.pssShmemKb = Number(
          read(root + '/smaps_rollup').match(/^Pss_Shmem:\s+(\d+)/m)?.[1] || 0
        );
      }
      result.push(row);
    } catch (error) {
      if (!['ENOENT', 'ESRCH', 'EACCES', 'EPERM'].includes(error.code))
        throw error;
    }
  }
  // Renderer command lines omit user-data-dir. Inherit the browser's profile.
  const byPid = new Map(result.map(p => [p.pid, p]));
  for (const row of result) {
    let parent = byPid.get(row.parent),
      depth = 0;
    while (parent && depth++ < 16) {
      if (parent.profile === 'special') {
        row.profile = 'special';
        break;
      }
      parent = byPid.get(parent.parent);
    }
  }
  return result.sort((a, b) => a.pid - b.pid);
}
function sharedMemory(directory = '/dev/shm') {
  try {
    const s = fs.statfsSync(directory);
    const totalBytes = s.blocks * s.bsize;
    const freeBytes = s.bfree * s.bsize;
    return {
      totalBytes,
      freeBytes,
      availableBytes: s.bavail * s.bsize,
      usedBytes: totalBytes - freeBytes,
      usedRatio: totalBytes ? (totalBytes - freeBytes) / totalBytes : null,
      totalInodes: s.files,
      freeInodes: s.ffree
    };
  } catch (error) {
    return { unavailable: true, code: error.code || 'UNKNOWN' };
  }
}
function system(proc = '/proc', sys = '/sys', shm = '/dev/shm') {
  const mem = {};
  for (const name of [
    'MemTotal',
    'MemAvailable',
    'SwapTotal',
    'SwapFree',
    'Shmem'
  ])
    mem[name + 'Kb'] = Number(
      read(proc + '/meminfo').match(
        new RegExp('^' + name + ':\\s+(\\d+)', 'm')
      )?.[1] || 0
    );
  return {
    memory: mem,
    sharedMemory: sharedMemory(shm),
    load: read(proc + '/loadavg')
      .trim()
      .split(' ')
      .slice(0, 3)
      .map(Number),
    temperatureC:
      Number(read(sys + '/class/thermal/thermal_zone0/temp')) / 1000,
    pressure: Object.fromEntries(
      ['cpu', 'memory', 'io'].map(n => [
        n,
        read(proc + '/pressure/' + n).trim()
      ])
    )
  };
}
function append(directory, name, value) {
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const file = path.join(directory, name + '.jsonl');
  if (fs.existsSync(file) && fs.statSync(file).size > 2 * 1024 * 1024)
    fs.renameSync(
      file,
      path.join(
        directory,
        name +
          '-' +
          Date.now() +
          '-' +
          crypto.randomBytes(3).toString('hex') +
          '.jsonl'
      )
    );
  fs.appendFileSync(file, JSON.stringify(value) + '\n', { mode: 0o600 });
}
function prune(directory, now = Date.now(), limit = LIMIT, age = AGE) {
  const files = [];
  for (const item of fs.readdirSync(directory, { withFileTypes: true })) {
    if (
      !item.isFile() ||
      !/\.(?:jsonl|json|dmp)$/.test(item.name) ||
      item.name === 'state.json' ||
      item.name === 'status.json'
    )
      continue;
    const file = path.join(directory, item.name),
      s = fs.lstatSync(file);
    if (!s.isFile()) continue;
    files.push({ file, size: s.size, mtime: s.mtimeMs });
  }
  files.sort((a, b) => a.mtime - b.mtime);
  let total = files.reduce((n, f) => n + f.size, 0);
  for (const f of files)
    if (now - f.mtime > age || total > limit) {
      fs.unlinkSync(f.file);
      total -= f.size;
    }
  return total;
}
function recent(directory, now = Date.now()) {
  // Include rotated segments so incidents keep the preceding fifteen minutes.
  const files = fs
    .readdirSync(directory)
    .filter(n => /^samples(?:-\d+-[a-f\d]+)?\.jsonl$/.test(n))
    .map(n => ({
      file: path.join(directory, n),
      mtime: fs.statSync(path.join(directory, n)).mtimeMs
    }))
    .sort((a, b) => b.mtime - a.mtime)
    .slice(0, 8);
  const rows = [];
  for (const { file } of files)
    for (const line of read(file).split('\n'))
      try {
        const r = JSON.parse(line),
          at = Date.parse(r.at);
        if (at <= now && now - at <= 900000) rows.push(r);
      } catch {}
  return rows.sort((a, b) => Date.parse(a.at) - Date.parse(b.at)).slice(-100);
}
function incident(directory, reason, state, sample, now = Date.now()) {
  state.incidents ||= {};
  const key = hash(reason).slice(0, 16);
  if (now - (state.incidents[key] || 0) < 300000) return null;
  const id = new Date(now).toISOString().replace(/[:.]/g, '-') + '-' + key;
  fs.writeFileSync(
    path.join(directory, 'incident-' + id + '.json'),
    JSON.stringify(
      {
        id,
        at: new Date(now).toISOString(),
        reason: clean(reason),
        sample,
        history: recent(directory, now)
      },
      null,
      2
    ),
    { mode: 0o600 }
  );
  state.incidents[key] = now;
  return id;
}
function tailLog(file, previous) {
  let s;
  try {
    s = fs.statSync(file);
  } catch {
    return { cursor: previous, lines: [] };
  }
  const same = previous?.inode === s.ino,
    offset =
      same && previous.offset <= s.size
        ? previous.offset
        : Math.max(0, s.size - 16000);
  if (offset === s.size) return { cursor: { inode: s.ino, offset }, lines: [] };
  const start = Math.max(offset, s.size - 16000),
    buffer = Buffer.alloc(s.size - start),
    fd = fs.openSync(file, 'r');
  try {
    fs.readSync(fd, buffer, 0, buffer.length, start);
  } finally {
    fs.closeSync(fd);
  }
  // Byte offsets remain correct even when a UTF-8 character straddles reads.
  const skip = start > offset || (!same && start > 0),
    first = skip ? buffer.indexOf(10) + 1 : 0;
  const last = buffer.lastIndexOf(10);
  const complete =
    last >= first ? buffer.subarray(first, last).toString('utf8') : '';
  const cursor = { inode: s.ino, offset: last >= 0 ? start + last + 1 : start };
  // Whitelist browser/native diagnostics; do not archive arbitrary session output.
  const lines = complete
    .split('\n')
    .filter(
      l =>
        (/^\[\d+:\d+:(?:[^\]]*:)?(?:ERROR|FATAL|WARNING):/.test(l) &&
          !/:CONSOLE/.test(l)) ||
        /Chromium file descriptor limit:|Запуск интерфейса|Gdk-Message:.*Broken pipe/.test(
          l
        )
    )
    .slice(-30)
    .map(clean);
  return { cursor, lines };
}
module.exports = {
  read,
  clean,
  hash,
  processes,
  system,
  sharedMemory,
  append,
  prune,
  recent,
  incident,
  tailLog
};
