import {
  computed,
  onMounted,
  onUnmounted,
  ref,
  shallowRef,
  triggerRef
} from 'vue';
import {
  readLiveMonitor,
  type LiveMessage,
  type LivePanel,
  type LiveSeries
} from '@/api/live-monitor';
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
  earlier: () => void;
  newer: () => void;
  retry: () => void;
} {
  let variableId: number | undefined;
  const series = shallowRef<LiveSeries>();
  const panels = shallowRef<LivePanel[]>([]);
  const messages = shallowRef<LiveMessage[]>([]);
  const ids = new Set<string>();
  const failed = ref(false);
  const now = ref(Date.now());
  const offset = ref(0);
  const size = 50;
  let cursor: string | undefined;
  let timer: ReturnType<typeof setTimeout>;
  const abort = new AbortController();
  let pending = false;

  function append(batch: LiveMessage[]): void {
    const incoming = batch.filter(message => {
      const key = message.source + ':' + message.id;
      if (ids.has(key)) return false;
      ids.add(key);

      return true;
    });

    if (!incoming.length) return;
    if (offset.value) offset.value += incoming.length;
    messages.value.unshift(...incoming);
    triggerRef(messages);
  }

  async function load(): Promise<void> {
    if (pending || abort.signal.aborted) return;
    clearTimeout(timer);
    if (document.hidden && cursor) return;

    pending = true;
    const requested = variableId;
    let delay = 1000;
    try {
      const page = await readLiveMonitor(abort.signal, cursor, requested);
      if (abort.signal.aborted) return;

      if (variableId === requested) series.value = page.series;
      append(page.messages);
      now.value = page.now;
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

  onMounted(() => {
    document.addEventListener('visibilitychange', retry);
    retry();
  });

  onUnmounted(() => {
    document.removeEventListener('visibilitychange', retry);
    clearTimeout(timer);
    abort.abort();
  });

  const visible = computed(() =>
    messages.value.slice(offset.value, offset.value + size)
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
      return messages.value.length;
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
      return offset.value + size < messages.value.length;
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
