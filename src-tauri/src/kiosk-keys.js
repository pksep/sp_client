// Обработчик доступен с начала загрузки окна, в том числе при потере связи с сервером.
if (window === window.top) {
  window.addEventListener(
    'keydown',
    event => {
      if (event.key !== 'F11' && event.key !== 'F12') return;

      event.preventDefault();
      event.stopImmediatePropagation();
      if (
        event.isTrusted &&
        !event.repeat &&
        event.key === 'F12' &&
        event.ctrlKey &&
        event.shiftKey &&
        !event.altKey &&
        !event.metaKey
      ) {
        void window.__TAURI__.core.invoke('exit_kiosk');
      }
    },
    true
  );
}
