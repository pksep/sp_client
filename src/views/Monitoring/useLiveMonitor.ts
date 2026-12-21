import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import {
  readLiveMonitor,
  type LiveMessage,
  type LiveAction,
  type LiveReading,
  type UserEvent,
  type LivePanel,
  type LiveSeries
} from '@/api/live-monitor';
import { useMonitorMessages } from '@/stores/monitor-messages';
import { showMessage } from '@/utils';
import { readMonitorPart, type Journal, type Page } from './useMonitorHistory';

function recentRows<T extends { key: string; at?: string }>(): {
  accept: (rows: T[]) => void;
  visible: readonly T[];
  all: readonly T[];
  count: number;
  reveal: () => boolean;
  reset: () => void;
} {
  const rows = shallowRef<T[]>([]);
  const limit = ref(50);
  const seen = new Set<string>();
  const visible = computed(() => rows.value.slice(0, limit.value));

  return {
    accept(batch): void {
      const incoming = batch.filter(row => {
        if (seen.has(row.key)) return false;

        seen.add(row.key);
        return true;
      });
      if (!incoming.length) return;

      if (limit.value > 50) limit.value += incoming.length;
      rows.value = [...incoming, ...rows.value].sort(
        (a, b) => Date.parse(b.at ?? '') - Date.parse(a.at ?? '')
      );
    },
    get all() {
      return rows.value;
    },
    get visible() {
      return visible.value;
    },
    get count() {
      return rows.value.length;
    },
    reveal(): boolean {
      if (limit.value >= rows.value.length) return false;
      limit.value += 50;

      return true;
    },
    reset(): void {
      limit.value = 50;
    }
  };
}

export function useLiveMonitor(): {
  readonly variables: LiveReading[] | undefined;
  readonly events: ReturnType<typeof recentRows<UserEvent>>;
  readonly actions: ReturnType<typeof recentRows<LiveAction>>;
  readonly series: LiveSeries | undefined;
  selectVariable: (id?: number) => void;
  readonly panels: readonly LivePanel[];
  readonly messages: LiveMessage[];
  readonly count: number;
  readonly now: number;
  readonly initialEnd: number | undefined;
  readonly failed: boolean;
  showLatest: () => void;
  loadMore: (part: Journal) => Promise<void>;
  retry: () => void;
} {
  let variableId: number | undefined;
  const actions = recentRows<LiveAction>();
  const events = recentRows<UserEvent>();
  const variables = shallowRef<LiveReading[]>();
  const series = shallowRef<LiveSeries>();
  const panels = shallowRef<LivePanel[]>([]);
  const log = useMonitorMessages();
  const failed = ref(false);
  const now = ref(Date.now());
  const initialEnd = ref<number>();
  let clockOrigin = now.value - performance.now();
  let synchronized = false;
  let clockTimer: ReturnType<typeof setTimeout>;
  const limit = ref(50);
  const paging = new Map<
    Journal,
    { to: number; page: number; more: boolean; pending: boolean }
  >();
  let cursor = log.readCursor();
  let eventsVersion: string | undefined;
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
      if (limit.value > 50)
        limit.value += Math.max(0, rows.length - previous.length);
    }
  );

  async function loadMore(part: Journal): Promise<void> {
    const feed = part === 'events' ? events : actions;
    if (part === 'messages') {
      if (limit.value < log.rows.length) {
        limit.value += 50;
        return;
      }
    } else if (feed.reveal()) return;

    const state = paging.get(part);
    if (!state || state.pending || !state.more) return;
    state.pending = true;
    try {
      const bounds = { from: 0, to: state.to };
      const loadPage = <T>(): Promise<Page<T>> =>
        readMonitorPart<Page<T>>(bounds, abort.signal, part, state.page + 1);
      let more: boolean;

      if (part === 'messages') {
        const page = await loadPage<LiveMessage>();
        if (abort.signal.aborted) return;
        log.append(page.rows);
        limit.value = Math.max(limit.value, log.rows.length);
        more = page.more;
      } else if (part === 'actions') {
        const page = await loadPage<LiveAction>();
        if (abort.signal.aborted) return;
        actions.accept(page.rows);
        actions.reveal();
        more = page.more;
      } else {
        const page = await loadPage<UserEvent>();
        if (abort.signal.aborted) return;
        events.accept(page.rows);
        events.reveal();
        more = page.more;
      }
      state.page++;
      state.more = more;
    } catch {
      if (!abort.signal.aborted)
        showMessage('', 'Не удалось загрузить страницу истории', 'e');
    } finally {
      state.pending = false;
    }
  }

  async function load(): Promise<void> {
    if (pending || abort.signal.aborted) return;
    clearTimeout(timer);
    if (document.hidden && cursor) return;

    pending = true;
    const requested = variableId;
    const requestedAt = performance.now();
    let delay = 1000;
    try {
      const page = await readLiveMonitor(
        abort.signal,
        cursor,
        requested,
        eventsVersion
      );
      if (abort.signal.aborted) return;

      if (variableId === requested) series.value = page.series;
      if (!paging.size) {
        initialEnd.value = page.now + 1;
        // Зафиксировать верхнюю границу первого ответа. Новые строки не сдвигают страницы архива.
        for (const part of ['messages', 'actions', 'events'] as const) {
          paging.set(part, {
            to: page.now + 1,
            page: 1,
            more: (page[part]?.length ?? 0) >= 50,
            pending: false
          });
        }
      }
      log.accept(page.messages, page.cursor);
      synchronizeClock(page.now, requestedAt);
      panels.value = page.panels;
      variables.value = page.variables;
      eventsVersion = page.eventsVersion;
      events.accept(page.events ?? []);
      actions.accept(page.actions ?? []);
      cursor = page.cursor;
      if (page.more) delay = 30;
      failed.value = false;
    } catch {
      if (abort.signal.aborted) return;
      if (!failed.value) showMessage('', 'Не удалось обновить мониторинг', 'e');
      failed.value = true;
      series.value = undefined;
      panels.value = [];
      variables.value = undefined;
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

  const visible = computed(() => log.rows.slice(0, limit.value));

  return {
    events,
    actions,
    get variables() {
      return variables.value;
    },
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
    get failed() {
      return failed.value;
    },
    get initialEnd() {
      return initialEnd.value;
    },
    get now() {
      return now.value;
    },
    showLatest(): void {
      limit.value = 50;
      events.reset();
      actions.reset();
    },
    loadMore,
    retry
  };
}
