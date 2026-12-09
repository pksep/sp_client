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
