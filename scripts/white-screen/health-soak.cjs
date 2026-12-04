#!/usr/bin/env node
'use strict';
// Isolated health-request transport test, NOT a PLC/application acceptance test.
// Only an owned Chromium and a loopback mock server are used. No real API URL,
// browser profile, storage or credentials can be supplied.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const ts = require('typescript');
const { chromium } = require('playwright');
const { snapshot } = require('./fd-snapshot.cjs');
const { sharedMemory } = require('./core.cjs');

const args = Object.fromEntries(
  process.argv.slice(2).map(arg => {
    assert(/^--[a-z-]+(?:=.*)?$/.test(arg), 'Use --name=value');
    const [key, ...value] = arg.slice(2).split('=');
    return [key, value.join('=') || 'true'];
  })
);
for (const key of Object.keys(args))
  assert(
    [
      'mode',
      'duration',
      'warmup',
      'output',
      'chromium',
      'headed',
      'smoke'
    ].includes(key),
    'Unknown option'
  );
const leaking = args.mode === 'leaking';
assert(!args.mode || ['fixed', 'leaking'].includes(args.mode), 'Invalid mode');
const smoke = args.smoke === 'true';
const duration = Number(args.duration || (leaking ? 600 : 28800));
const warmup = Number(args.warmup || (leaking || smoke ? 0 : 900));
assert(
  Number.isFinite(duration) &&
    duration >= 10 &&
    duration <= (leaking ? 600 : 28800)
);
assert(Number.isFinite(warmup) && warmup >= 0 && warmup <= 900);
if (!leaking && !smoke)
  assert(
    duration === 28800 && warmup === 900,
    'Short runs must be labelled --smoke'
  );
assert(args.output, 'An explicit private output directory is required');
const output = path.resolve(args.output);
fs.mkdirSync(output, { mode: 0o700 }); // Refuse to overwrite previous evidence.
const file = path.resolve(__dirname, '../../src/stores/backend-connection.ts');
let source = fs.readFileSync(file, 'utf8');
assert(source.includes('await response.body?.cancel();'));
if (leaking) source = source.replace('await response.body?.cancel();', '');
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
    esModuleInterop: true
  }
}).outputText;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let count = 0;
const server = http.createServer((request, response) => {
  if (request.method !== 'GET') {
    response.writeHead(405);
    return response.end();
  }
  if (request.url === '/') {
    response.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; style-src 'unsafe-inline'"
    );
    response.setHeader('Content-Type', 'text/html');
    return response.end(
      '<!doctype html><title>Isolated health mock</title>Health transport fixture'
    );
  }
  if (!request.url.startsWith('/__mock/api/health?')) {
    response.writeHead(404);
    return response.end();
  }
  const fault = count++ % 48;
  if (fault === 38 || fault === 39) {
    request.socket.destroy();
    return;
  }
  response.setHeader('Content-Type', 'application/json');
  if (fault === 34 || fault === 35) response.statusCode = 503;
  if (fault === 36 || fault === 37) {
    const timer = setTimeout(() => response.end('{"status":"delayed"}'), 3500);
    response.once('close', () => clearTimeout(timer));
    return;
  }
  response.end('{"status":"mock"}');
});

let browserServer;
async function main() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  browserServer = await chromium.launchServer({
    executablePath: args.chromium || '/usr/lib/chromium/chromium',
    headless: args.headed !== 'true',
    args: [
      '--disable-gpu',
      '--disable-gpu-compositing',
      '--disable-background-networking',
      '--disable-component-update',
      '--disable-sync',
      '--no-first-run',
      '--no-proxy-server',
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'
    ]
  });
  const rootPid = browserServer.process().pid;
  const browser = await chromium.connect(browserServer.wsEndpoint());
  const context = await browser.newContext({ serviceWorkers: 'block' });
  let blocked = 0,
    pageErrors = 0;
  await context.route('**/*', route => {
    const q = route.request();
    if (new URL(q.url()).origin !== origin || q.method() !== 'GET') {
      blocked++;
      return route.abort('blockedbyclient');
    }
    return route.continue();
  });
  await context.routeWebSocket('**', socket => {
    blocked++;
    socket.close();
  });
  const page = await context.newPage();
  page.on('pageerror', () => pageErrors++);
  await page.goto(origin);
  await page.evaluate(code => {
    const exports = {};
    new Function('exports', 'require', code)(exports, name => {
      if (name === 'pinia') return { defineStore: (_name, options) => options };
      if (name === '@/utils/path')
        return { __esModule: true, default: '/__mock/' };
      throw new Error('Unapproved fixture import');
    });
    const definition = exports.useBackendConnectionStore;
    const stats = { completed: 0, failed: 0, pending: 0 };
    // Test the real transport method, without its UI reload/recovery actions.
    const state = {
      handleSuccess() {
        stats.completed++;
      },
      handleFailure() {
        stats.failed++;
      }
    };
    const check = async () => {
      stats.pending++;
      try {
        await definition.actions.performHealthCheck.call(state);
      } finally {
        stats.pending--;
      }
    };
    let active = true;
    const loop = async () => {
      await check();
      if (active) setTimeout(loop, 5000);
    };
    window.healthFixture = {
      stats,
      stop() {
        active = false;
      }
    };
    void loop();
  }, compiled);
  const evidence = {
    mode: leaking ? 'leaking' : 'fixed',
    scope: 'isolated health transport only',
    smoke,
    headless: args.headed !== 'true',
    architecture: process.arch,
    browserVersion: browser.version(),
    rootPid,
    warmupSeconds: warmup,
    durationSeconds: duration
  };
  const started = Date.now();
  let baseline,
    last,
    baselineAt,
    stopReason = 'completed',
    hourly = [],
    previousHour;
  while (Date.now() - started <= (warmup + duration) * 1000) {
    const sample = snapshot('/proc', { rootPid });
    assert(
      sample.processes.some(p => p.pid === rootPid),
      'Owned browser vanished'
    );
    const renderers = sample.processes.filter(p => p.type === 'renderer');
    const row = {
      at: sample.at,
      renderers: renderers.map(p => ({
        identity: p.identity,
        fds: p.fds,
        buffers: p.sharedBufferSizes[2097152] || 0
      })),
      sharedMemory: sharedMemory(),
      stats: await page.evaluate(() => window.healthFixture.stats)
    };
    fs.appendFileSync(
      path.join(output, 'samples.jsonl'),
      JSON.stringify(row) + '\n',
      { mode: 0o600 }
    );
    if (!baseline && Date.now() - started >= warmup * 1000) {
      baseline = row;
      baselineAt = Date.now();
      previousHour = row;
      hourly.push(row);
    }
    last = row;
    if (baseline && Date.now() - Date.parse(previousHour.at) >= 3600000) {
      hourly.push(row);
      previousHour = row;
    }
    if (row.sharedMemory.usedRatio > 0.75) {
      stopReason = 'shared_memory_safety_limit';
      break;
    }
    if (
      row.renderers.some(p => {
        const first = baseline?.renderers.find(b => b.identity === p.identity);
        return (
          first &&
          (p.fds - first.fds >= 100 ||
            p.buffers - first.buffers >= 100 ||
            p.fds >= 1500)
        );
      })
    ) {
      stopReason = 'growth_safety_limit';
      break;
    }
    await sleep(smoke ? 2000 : 10000);
  }
  const deltas = last.renderers.map(p => {
    const first = baseline?.renderers.find(b => b.identity === p.identity);
    return {
      identity: p.identity,
      sameRenderer: !!first,
      fds: first ? p.fds - first.fds : null,
      buffers: first ? p.buffers - first.buffers : null
    };
  });
  const sameRenderers =
    baseline &&
    baseline.renderers.length === last.renderers.length &&
    deltas.every(d => d.sameRenderer);
  const sustainedGrowth = deltas.some(d => {
    let streak = 0;
    for (let i = 1; i < hourly.length; i++) {
      const a = hourly[i - 1].renderers.find(p => p.identity === d.identity);
      const b = hourly[i].renderers.find(p => p.identity === d.identity);
      streak =
        a && b && (b.fds > a.fds || b.buffers > a.buffers) ? streak + 1 : 0;
      if (streak >= 3) return true;
    }
    return false;
  });
  const observedSeconds = baselineAt
    ? (Date.parse(last.at) - Date.parse(baseline.at)) / 1000
    : 0;
  const accepted =
    !leaking &&
    !smoke &&
    stopReason === 'completed' &&
    observedSeconds >= 28790 &&
    sameRenderers &&
    !sustainedGrowth &&
    pageErrors === 0 &&
    blocked === 0 &&
    deltas.every(d => d.fds <= 20 && d.buffers <= 10);
  const result = {
    ...evidence,
    stopReason,
    observedSeconds,
    deltas,
    sustainedGrowth,
    blocked,
    pageErrors,
    requests: count,
    accepted,
    last
  };
  fs.writeFileSync(
    path.join(output, 'result.json'),
    JSON.stringify(result, null, 2),
    { mode: 0o600 }
  );
  console.log(JSON.stringify(result));
  if (pageErrors || blocked || (!leaking && !smoke && !accepted))
    process.exitCode = 1;
}
main()
  .catch(error => {
    console.error('Isolated soak failed: ' + error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await browserServer?.close();
    server.closeAllConnections();
    server.close();
  });
