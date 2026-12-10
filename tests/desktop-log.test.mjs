import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const script = readFileSync(
  new URL('../src-tauri/src/webview-log.js', import.meta.url),
  'utf8'
);

function desktop(fetch) {
  const entries = [];
  const window = {
    fetch,
    location: { href: 'http://localhost/' },
    addEventListener() {},
    __TAURI_INTERNALS__: {
      async invoke(_, entry) {
        entries.push(entry);
      }
    }
  };
  window.top = window;
  runInNewContext(script, {
    window,
    console: Object.create(console),
    URL,
    Request,
    TextDecoder,
    setTimeout,
    clearTimeout
  });

  return { window, entries };
}

test('HTTP failure retains the original response and logs only diagnostic fields', async () => {
  const { window, entries } = desktop(async path =>
    path === '/api/previous'
      ? new Response('ok')
      : Response.json(
          {
            message: 'Контрольное чтение не подтверждено',
            token: 'secret-body'
          },
          {
            status: 502,
            headers: { 'X-Request-Id': 'request-8' }
          }
        )
  );
  await window.fetch('/api/previous');
  const response = await window.fetch('/api/write?token=secret-query', {
    method: 'POST',
    body: 'secret-payload'
  });
  assert.equal((await response.json()).token, 'secret-body');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(entries.length, 1);
  assert.equal(entries[0].level, 'error');
  assert.match(entries[0].message, /Контрольное чтение не подтверждено/);
  assert.match(entries[0].message, /request-8/);
  assert.match(entries[0].message, /previous/);
  assert.doesNotMatch(entries[0].message, /secret-(body|query|payload)/);
});

test('logs status and request id even when the diagnostic body stalls', async () => {
  const stream = new ReadableStream({ start() {} });
  const { window, entries } = desktop(async () => new Response(stream, {
    status: 502, headers: { 'content-type': 'application/json', 'x-request-id': 'stalled-response' }
  }));
  await window.fetch('/api/busy');
  await new Promise(resolve => setTimeout(resolve, 2100));
  assert.equal(entries.length, 1);
  assert.match(entries[0].message, /stalled-response/);
  assert.match(entries[0].message, /502/);
});

test('repeated health failures keep their count and recovery is logged', async () => {
  let offline = true;
  const { window, entries } = desktop(async () => {
    if (offline) throw new TypeError('Network offline');
    return new Response('ok');
  });
  for (let i = 0; i < 3; i++)
    await assert.rejects(window.fetch('/api/health'), /Network offline/);
  offline = false;
  await window.fetch('/api/health');
  assert.deepEqual(
    entries.map(entry => entry.level),
    ['error', 'info']
  );
  assert.match(entries[1].message, /"count":3/);
});

test('an explicit cancellation stays silent and a timeout remains an error', async () => {
  const { window, entries } = desktop(async (_, { signal }) => {
    throw signal.reason;
  });
  for (const name of ['AbortError', 'TimeoutError']) {
    const signal = AbortSignal.abort(new DOMException('cancelled', name));
    await assert.rejects(window.fetch('/api/read', { signal }), { name });
  }
  assert.equal(entries.length, 1);
  assert.equal(entries[0].level, 'error');
});
