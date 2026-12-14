// Устанавливается до загрузки интерфейса, в том числе на экране входа.
(() => {
  if (window !== window.top) return;

  const sensitive = /password|passwd|пароль|token|secret|authorization|cookie|api[-_]?key|factory[-_]?access/i;

  /** @returns {string} */
  function printable(value) {
    if (typeof value === 'string') return value;
    const seen = new WeakSet();
    let fields = 0;
    return JSON.stringify(value, (key, item) => {
      if (sensitive.test(key)) return '[скрыто]';
      if (item instanceof Error) return item.stack || item.message;
      if (typeof item === 'bigint') return String(item);
      if (typeof item === 'string') return item.slice(0, 32768);
      if (item && typeof item === 'object') {
        if (seen.has(item) || ++fields > 100) return '[…]';
        seen.add(item);
      }
      return item;
    }) ?? String(value);
  }

  /** @returns {void} */
  function write(level, args) {
    try {
      const message = args.map(value => {
        try { return printable(value); } catch { return '[…]'; }
      }).join(' ')
        .replace(/\b(Bearer|Basic)\s+[\w.+/~=-]+/gi, '$1 [скрыто]')
        .replace(/((?:password|token|api[_-]?key|secret|x-factory-access)["']?\s*[:=]\s*["']?)[^\s"',;&}]+/gi, '$1[скрыто]')
        .slice(0, 32768);
      void window.__TAURI_INTERNALS__?.invoke('write_application_log', { level, message }).catch(() => {});
    } catch {
      // Ошибка журнала не должна менять поведение console или вызывать повторную запись.
    }
  }

  // A completed HTTP response confirms only what the server reported.
  let previousSuccess = null;
  let healthFailure = null;

  /** @returns {boolean} */
  function reportHealthFailure(reason) {
    const now = Date.now();
    if (healthFailure?.reason !== reason) {
      if (healthFailure) write('warn', ['Изменилась ошибка проверки связи', healthFailure]);
      healthFailure = { reason, count: 1, since: new Date(now).toISOString(), reportedAt: now };
      return true;
    }

    healthFailure.count++;
    if (now - healthFailure.reportedAt >= 60000) {
      healthFailure.reportedAt = now;
      write('warn', ['Сервер всё ещё недоступен', healthFailure]);
    }
    return false;
  }
  const fetchRequest = window.fetch.bind(window);

  /** @returns {Promise<object | undefined>} */
  async function errorDetails(response) {
    const length = Number(response.headers.get('content-length'));
    if (length > 8192 || !response.body) return;

    const reader = response.clone().body.getReader();
    const timeout = setTimeout(() => { void reader.cancel().catch(() => {}); }, 2000);
    const decoder = new TextDecoder();
    let size = 0;
    let text = '';
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return JSON.parse(text + decoder.decode());
        size += value.byteLength;
        if (size > 8192) {
          void reader.cancel().catch(() => {});
          return;
        }
        text += decoder.decode(value, { stream: true });
      }
    } finally {
      clearTimeout(timeout);
      reader.releaseLock();
    }
  }

  /** @returns {Promise<void>} */
  async function logFailedResponse(response, context) {
    let message;
    let requestId = response.headers.get('x-request-id');
    const json = response.headers.get('content-type')?.includes('application/json');
    if (json && !sensitive.test(context.path) && !context.path.includes('/auth/')) {
      try {
        const details = await errorDetails(response);
        if (typeof details?.message === 'string') message = details.message;
        else if (Array.isArray(details?.message)) message = details.message.filter(item => typeof item === 'string');
        requestId ??= details?.reqId;
      } catch {
        // Status and request ID are still available for malformed responses.
      }
    }
    write('error', ['Ошибка запроса к серверу', { ...context, status: response.status, requestId, message }]);
  }

  window.fetch = async (input, init) => {
    const request = input instanceof Request ? input : undefined;
    let path;
    try {
      path = new URL(request?.url ?? input, window.location.href).pathname;
    } catch {
      return fetchRequest(input, init);
    }
    if (!path.startsWith('/api/')) return fetchRequest(input, init);
    const method = (init?.method ?? request?.method ?? 'GET').toUpperCase();
    const started = Date.now();
    const before = previousSuccess;
    const isHealth = path === '/api/health';
    try {
      const response = await fetchRequest(input, init);
      if (response.ok) {
        if (!isHealth) previousSuccess = { at: new Date().toISOString(), method, path, status: response.status };
        if (isHealth && healthFailure) {
          write('info', ['Проверка связи с сервером восстановилась', healthFailure]);
          healthFailure = null;
        }
      } else if (!isHealth || reportHealthFailure(String(response.status))) {
        void logFailedResponse(response, { method, path, durationMs: Date.now() - started, previousSuccess: before });
      }
      return response;
    } catch (error) {
      const cancelled = error?.name === 'AbortError' && (init?.signal ?? request?.signal)?.aborted;
      if (!cancelled && (!isHealth || reportHealthFailure(String(error)))) {
        write('error', ['Ответ сервера не получен', { method, path, durationMs: Date.now() - started, previousSuccess: before, error }]);
      }
      throw error;
    }
  };

  window.addEventListener('DOMContentLoaded', () => {
    const readyMs = Math.round(performance.now());
    requestAnimationFrame(() => requestAnimationFrame(() => {
      write('info', ['Загрузка интерфейса', { readyMs, frameMs: Math.round(performance.now()) }]);
    }));
  }, { once: true });

  const levels = { log: 'info', info: 'info', debug: 'debug', warn: 'warn', error: 'error', trace: 'trace', dir: 'debug', table: 'info' };
  for (const [method, level] of Object.entries(levels)) {
    const original = console[method].bind(console);
    console[method] = (...args) => {
      original(...args);
      write(level, args);
    };
  }
  const assert = console.assert.bind(console);
  console.assert = (condition, ...args) => {
    assert(condition, ...args);
    if (!condition) write('error', ['Assertion failed', ...args]);
  };
  window.addEventListener('error', event => {
    if (event instanceof ErrorEvent) write('error', [event.error || event.message, event.filename, event.lineno]);
    else if (event.target instanceof Element) write('error', ['Ошибка загрузки ресурса', event.target.localName, event.target.getAttribute('src') || event.target.getAttribute('href')]);
  }, true);
  window.addEventListener('unhandledrejection', event => write('error', ['Unhandled rejection', event.reason]));
})();
