import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import {
  readLiveMonitor,
  type LiveMessage,
  type LivePanel,
  type LiveSeries
} from '@/api/live-monitor';
import { useMonitorMessages } from '@/stores/monitor-messages';
import { showMessage } from '@/utils';

export function useLiveMonitor(): {
  readonly series: LiveSeries | undefined;
  selectVariable: (id?: number) => void;
  readonly panels: readonly LivePanel[];
  readonly messages: LiveMessage[];
  readonly count: number;
  readonly offset: number;
  readonly now: number;
  readonly failed: boolean;
  readonly canGoBack: boolean;
  showLatest: () => void;
  earlier: () => void;
  newer: () => void;
  retry: () => void;
} {
  let variableId: number | undefined;
  const series = shallowRef<LiveSeries>();
  const panels = shallowRef<LivePanel[]>([]);
  const log = useMonitorMessages();
  const failed = ref(false);
  const now = ref(Date.now());
  let clockOrigin = now.value - performance.now();
  let synchronized = false;
  let clockTimer: ReturnType<typeof setTimeout>;
  const offset = ref(0);
  const size = 50;
  let cursor = log.readCursor();
  let timer: ReturnType<typeof setTimeout>;
  const abort = new AbortController();
  let pending = false;

  function tick(): void {
    clearTimeout(clockTimer);
    if (document.hidden || abort.signal.aborted) return;

    const time = clockOrigin + performance.now();
    const second = Math.floor(time / 1000) * 1000;
    now.value = second;
    clockTimer = setTimeout(tick, Math.ceil(second + 1000 - time));
  }

  function synchronizeClock(serverTime: number, requestedAt: number): void {
    if (!Number.isFinite(serverTime)) return;

    // Время сервера могло быть зафиксировано в любой момент запроса.
    // Запоздалый ответ не должен возвращать точку назад.
    const receivedAt = performance.now();
    const sample = serverTime - clockOrigin;
    if (
      synchronized &&
      sample >= requestedAt - 500 &&
      sample <= receivedAt + 500
    ) {
      return;
    }

    synchronized = true;
    clockOrigin = serverTime - receivedAt;
    tick();
  }

  watch(
    () => log.rows,
    (rows, previous) => {
      if (!offset.value) return;

      const first = previous[offset.value];
      offset.value = first ? Math.max(0, rows.indexOf(first)) : 0;
    }
  );

  async function load(): Promise<void> {
    if (pending || abort.signal.aborted) return;
    clearTimeout(timer);
    if (document.hidden && cursor) return;

    pending = true;
    const requested = variableId;
    const requestedAt = performance.now();
    let delay = 1000;
    try {
      const page = await readLiveMonitor(abort.signal, cursor, requested);
      if (abort.signal.aborted) return;

      if (variableId === requested) series.value = page.series;
      log.accept(page.messages, page.cursor);
      synchronizeClock(page.now, requestedAt);
      panels.value = page.panels;
      cursor = page.cursor;
      if (page.more) delay = 30;
      failed.value = false;
    } catch {
      if (abort.signal.aborted) return;
      if (!failed.value) showMessage('', 'Не удалось обновить мониторинг', 'e');
      failed.value = true;
      series.value = undefined;
      panels.value = [];
      delay = 3000;
    } finally {
      pending = false;
      if (!abort.signal.aborted) {
        timer = setTimeout(
          retry,
          requested !== variableId && !failed.value ? 0 : delay
        );
      }
    }
  }

  function retry(): void {
    void load();
  }

  function refresh(): void {
    tick();
    retry();
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', refresh);
    refresh();
  });

  onUnmounted(() => {
    document.removeEventListener('visibilitychange', refresh);
    clearTimeout(clockTimer);
    clearTimeout(timer);
    abort.abort();
  });

  const visible = computed(() =>
    log.rows.slice(offset.value, offset.value + size)
  );

  return {
    get series() {
      return series.value;
    },
    selectVariable(id?: number): void {
      if (variableId === id) return;

      variableId = id;
      series.value = undefined;
      if (id !== undefined) retry();
    },
    get panels() {
      return panels.value;
    },
    get messages() {
      return visible.value;
    },
    get count() {
      return log.rows.length;
    },
    get offset() {
      return offset.value;
    },
    get failed() {
      return failed.value;
    },
    get now() {
      return now.value;
    },
    get canGoBack() {
      return offset.value + size < log.rows.length;
    },
    showLatest(): void {
      offset.value = 0;
    },
    earlier(): void {
      offset.value += size;
    },
    newer(): void {
      offset.value = Math.max(0, offset.value - size);
    },
    retry
  };
}
