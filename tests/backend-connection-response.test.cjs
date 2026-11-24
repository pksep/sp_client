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

function fixture(responseFactory) {
  const calls = [];
  const timers = new Map();
  const requests = [];
  let nextTimer = 0;
  const exports = {};
  const context = vm.createContext({
    exports,
    module: { exports },
    URL,
    AbortController,
    window: { location: { origin: 'http://fixture.invalid' } },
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
    setTimeout(fn, ms) {
      const id = ++nextTimer;
      timers.set(id, { fn, ms });
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    }
  });
  vm.runInContext(compiled, context);
  const store = exports.useBackendConnectionStore;
  const state = {
    ...store.state(),
    handleSuccess: () => calls.push('success'),
    handleFailure: () => calls.push('failure')
  };
  return {
    calls,
    timers,
    requests,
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
