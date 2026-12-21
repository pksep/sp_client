'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(
  path.join(__dirname, '../src/stores/backend-connection.ts'),
  'utf8'
);
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
    esModuleInterop: true
  }
}).outputText;

/**
 * @typedef {{ok: boolean, status?: number, body: {cancel: () => Promise<unknown>} | null}} HealthResponse
 * @typedef {{status: string, start: () => void, stop: () => void, checkNow: () => Promise<void>}} TestState
 * @typedef {{fn: () => void, ms: number}} Timer
 */

/**
 * @param {(calls: string[], options: RequestInit) => HealthResponse | Promise<HealthResponse>} responseFactory
 * @param {boolean} lifecycle
 * @returns {{
 *   calls: string[], timers: Map<number, Timer>, requests: {url: string, options: RequestInit}[],
 *   state: TestState, listeners: Map<string, () => void>, storage: Map<string, string>,
 *   fireTimer: (id: number) => void, check: () => Promise<void>
 * }}
 */
function fixture(responseFactory, lifecycle = false) {
  const calls = [];
  const timers = new Map();
  const requests = [];
  const listeners = new Map();
  const storage = new Map();
  let nextTimer = 0;

  const exports = {};
  const context = vm.createContext({
    exports,
    module: { exports },
    URL,
    AbortController,
    DOMException,
    sessionStorage: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value)
    },
    window: {
      location: {
        origin: 'http://fixture.invalid',
        reload: () => calls.push('reload')
      },
      addEventListener: (name, fn) => listeners.set(name, fn),
      removeEventListener: (name, fn) => {
        if (listeners.get(name) === fn) listeners.delete(name);
      }
    },
    /** @returns {object} */
    require(name) {
      if (name === '@/utils/path') {
        return { __esModule: true, default: '/__fixture/' };
      }
      if (name === 'pinia') return { defineStore: (_name, options) => options };
      throw new Error('Unexpected test dependency');
    },
    fetch: async (url, options) => {
      requests.push({ url, options });
      return responseFactory(calls, options);
    },
    /** @returns {number} */
    setTimeout(fn, ms) {
      const id = ++nextTimer;
      timers.set(id, { fn, ms });
      return id;
    },
    /** @returns {void} */
    clearTimeout(id) {
      timers.delete(id);
    }
  });

  vm.runInContext(compiled, context);

  const store = exports.useBackendConnectionStore;
  const state = { ...store.state() };

  for (const [name, action] of Object.entries(store.actions)) {
    state[name] = action.bind(state);
  }

  for (const [name, label] of [
    ['handleSuccess', 'success'],
    ['handleFailure', 'failure']
  ]) {
    const action = state[name];
    state[name] = () => {
      calls.push(label);
      if (lifecycle) action();
    };
  }

  return {
    calls,
    timers,
    requests,
    state,
    listeners,
    storage,
    /** @returns {void} */
    fireTimer(id) {
      const { fn } = timers.get(id);
      timers.delete(id);
      return fn();
    },
    check: () => store.actions.performHealthCheck.call(state)
  };
}

test('health response body is released before marking the backend online', async () => {
  const f = fixture(calls => ({
    ok: true,
    status: 200,
    body: { cancel: async () => calls.push('cancel') }
  }));
  await f.check();
  assert.deepEqual(f.calls, ['cancel', 'success']);
  assert.equal(f.timers.size, 0);
  assert.equal(f.requests[0].options.credentials, 'include');
  assert.equal(f.requests[0].options.cache, 'no-store');
  assert.equal(f.requests[0].options.method, 'GET');
  assert.equal(f.requests[0].options.headers.Accept, 'application/json');
  assert.equal(new URL(f.requests[0].url).pathname, '/__fixture/api/health');
});

test('parallel checks and repeated start use one request and one next-check timer', async () => {
  let release;
  const f = fixture(
    () =>
      new Promise(resolve => {
        release = resolve;
      }),
    true
  );
  f.state.start();
  f.state.start();
  const pending = Array.from({ length: 20 }, () => f.state.checkNow());
  assert.equal(f.requests.length, 1);
  assert.equal(f.listeners.size, 2);
  assert.equal(f.timers.size, 1);
  release({ ok: true, body: { cancel: async () => f.calls.push('cancel') } });
  await Promise.all(pending);
  assert.deepEqual(f.calls, ['cancel', 'success']);
  assert.equal(f.state.status, 'online');
  assert.deepEqual(
    [...f.timers.values()].map(t => t.ms),
    [5000]
  );
  f.state.stop();
  assert.equal(f.timers.size, 0);
  assert.equal(f.listeners.size, 0);
});

test('stop during a request still releases its body without scheduling another check', async () => {
  let release;
  const f = fixture(
    () =>
      new Promise(resolve => {
        release = resolve;
      }),
    true
  );
  f.state.start();
  const pending = f.state.checkNow();
  f.state.stop();
  release({ ok: true, body: { cancel: async () => f.calls.push('cancel') } });
  await pending;
  assert.deepEqual(f.calls, ['cancel', 'success']);
  assert.equal(f.timers.size, 0);
  assert.equal(f.listeners.size, 0);
  f.state.start();
  assert.equal(f.requests.length, 2);
  const restarted = f.state.checkNow();
  release({ ok: true, body: null });
  await restarted;
  f.state.stop();
});

test('offline/online events preserve single-flight checks, recovery and reload cooldown', async () => {
  let healthy = false;
  const f = fixture(
    () => ({
      ok: healthy,
      status: healthy ? 200 : 503,
      body: { cancel: async () => f.calls.push('cancel') }
    }),
    true
  );
  f.state.start();
  await f.state.checkNow();
  assert.equal(f.state.status, 'checking');
  assert.deepEqual(
    [...f.timers.values()].map(t => t.ms),
    [1000]
  );
  f.listeners.get('offline')();
  assert.equal(f.state.status, 'offline');
  assert.equal(f.timers.size, 1);
  healthy = true;
  f.listeners.get('online')();
  await f.state.checkNow();
  assert.equal(f.state.status, 'recovering');
  const reload = [...f.timers].find(([, timer]) => timer.ms === 700);
  assert.ok(reload);
  f.fireTimer(reload[0]);
  assert.equal(f.calls.filter(c => c === 'reload').length, 1);
  f.state.stop();
  assert.equal(f.timers.size, 0);
  f.state.status = 'offline';
  f.state.start();
  await f.state.checkNow();
  assert.equal(f.state.status, 'online');
  assert.ok([...f.timers.values()].every(t => t.ms !== 700));
  assert.equal(f.calls.filter(c => c === 'cancel').length, f.requests.length);
  f.state.stop();
});

test('an HTTP error also releases its response before recording failure', async () => {
  const f = fixture(calls => ({
    ok: false,
    status: 503,
    body: { cancel: async () => calls.push('cancel') }
  }));
  await f.check();
  assert.deepEqual(f.calls, ['cancel', 'failure']);
  assert.equal(f.timers.size, 0);
});

test('body cleanup failure is handled and the request timeout is cleared', async () => {
  const f = fixture(calls => ({
    ok: true,
    status: 200,
    body: {
      cancel: async () => {
        calls.push('cancel');
        throw new Error('Synthetic cancellation failure');
      }
    }
  }));
  await f.check();
  assert.deepEqual(f.calls, ['cancel', 'failure']);
  assert.equal(f.timers.size, 0);
});

test('a response without a body remains a successful health response', async () => {
  const f = fixture(() => ({ ok: true, status: 204, body: null }));
  await f.check();
  assert.deepEqual(f.calls, ['success']);
  assert.equal(f.timers.size, 0);
});

test('a fetch rejection is handled without a live timeout', async () => {
  const f = fixture(() => {
    throw new Error('Synthetic network failure');
  });
  await f.check();
  assert.deepEqual(f.calls, ['failure']);
  assert.equal(f.timers.size, 0);
});

test('success waits for cleanup instead of leaving a pending response stream', async () => {
  let finish;
  const f = fixture(calls => ({
    ok: true,
    status: 200,
    body: {
      cancel: () => {
        calls.push('cancel');
        return new Promise(resolve => {
          finish = resolve;
        });
      }
    }
  }));
  const pending = f.check();
  await new Promise(setImmediate);
  assert.deepEqual(f.calls, ['cancel']);
  assert.equal(f.timers.size, 1);
  finish();
  await pending;
  assert.deepEqual(f.calls, ['cancel', 'success']);
  assert.equal(f.timers.size, 0);
});

test('the request timeout also covers pending body cleanup', async () => {
  const f = fixture((calls, options) => ({
    ok: true,
    status: 200,
    body: {
      cancel: () =>
        new Promise((_, reject) => {
          calls.push('cancel');
          options.signal.addEventListener(
            'abort',
            () => reject(new Error('Synthetic timeout')),
            { once: true }
          );
        })
    }
  }));
  const pending = f.check();
  await new Promise(setImmediate);
  assert.equal(f.timers.size, 1);
  const timer = [...f.timers.values()][0];
  assert.equal(timer.ms, 3000);
  timer.fn();
  await pending;
  assert.equal(f.requests[0].options.signal.aborted, true);
  assert.deepEqual(f.calls, ['cancel', 'failure']);
  assert.equal(f.timers.size, 0);
});

test('repeated checks cancel every real unread response stream', async () => {
  const openStreams = new Set();
  let cancelled = 0;
  const f = fixture(() => {
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('{"status":"ok"}'));
      },
      cancel() {
        openStreams.delete(stream);
        cancelled += 1;
      }
    });
    openStreams.add(stream);
    return new Response(stream, { status: 200 });
  });

  for (let attempt = 0; attempt < 100; attempt += 1) {
    await f.check();
    assert.equal(openStreams.size, 0);
    assert.equal(f.timers.size, 0);
  }

  assert.equal(cancelled, 100);
  assert.equal(f.requests.length, 100);
  assert.deepEqual(f.calls, Array(100).fill('success'));
});