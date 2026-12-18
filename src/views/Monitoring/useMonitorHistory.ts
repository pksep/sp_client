import {
  computed,
  onBeforeUnmount,
  ref,
  shallowRef,
  watch,
  type Ref
} from 'vue';
import type {
  LiveMessage,
  LivePanel,
  LiveReading,
  UserEvent
} from '@/api/live-monitor';
import type {
  TimelineActivity,
  TimelinePoint,
  TimelineTrack
} from '@/api/reports-timeline';
import {
  groupReadingPoints,
  resolveReadingPoints,
  type DisplayReadingPoint
} from '@/utils/report-series';
import serverApi from '@/utils/api/server-api';
import {
  newestFirst,
  useMonitorMessages,
  type MonitorMessageTarget
} from '@/stores/monitor-messages';
import { showMessage } from '@/utils';

export interface MonitorRange {
  from: number;
  to: number;
}

interface Page<T> {
  rows: T[];
  more: boolean;
  total?: number;
}

type HistoryAction = Omit<LivePanel['actions'][number], 'conditions'> & {
  at: string;
  employee: string;
  mode: 'auto' | 'manual';
};

interface HistoryData {
  variablesPending?: boolean;
  activity: TimelineActivity;
  events?: Page<UserEvent>;
  messages: Page<LiveMessage>;
  actions: Page<HistoryAction>;
}

function localDate(now: number): string {
  const today = new Date(now);

  return new Date(+today - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

async function read<T>(
  range: MonitorRange,
  signal: AbortSignal,
  part = 'period',
  page = 1,
  variableId?: number
): Promise<T> {
  const params = new URLSearchParams({
    from: new Date(range.from).toISOString(),
    to: new Date(range.to).toISOString(),
    part,
    page: String(page)
  });
  if (variableId != null) params.set('variableId', String(variableId));

  const response = await serverApi.get('/system-messages/history?' + params, {
    request: { signal }
  });
  if (part === 'journals' && response.status === 400) {
    // До обновления сервера доступен только общий ответ.
    return read<T>(range, signal);
  }
  if (!response.ok) throw new Error('Не удалось загрузить историю мониторинга');

  return response.json();
}

function latestChange(track: TimelineTrack): number {
  return track.marks?.at(-1)?.[1] ?? 0;
}

function reading(track: TimelineTrack): LiveReading {
  return {
    id: track.id,
    name: track.name,
    unit: track.unit,
    note: track.note ?? '',
    changedAt: latestChange(track),
    previous: track.firstValue ?? track.lastValue ?? null,
    current: track.lastValue ?? track.firstValue ?? null
  };
}

type HistoryState = {
  date: Readonly<Ref<string>>;
  day: Readonly<Ref<MonitorRange>>;
  pinned: Readonly<Ref<boolean>>;
  selection: Readonly<Ref<MonitorRange | null>>;
  selectDates: (from: Date, to: Date) => void;
  shift: (seconds: number) => void;
  selectRange: (value: MonitorRange | null) => void;
  followNow: () => void;
  range: Readonly<Ref<MonitorRange>>;
  modes: Readonly<Ref<Array<'manual' | 'auto'>>>;
  cycles: Readonly<Ref<string>>;
  panel: Readonly<Ref<LivePanel | undefined>>;
  messages: Readonly<Ref<LiveMessage[]>>;
  highlightedMessage: Readonly<Ref<LiveMessage | undefined>>;
  confirmMessageShown: (message: LiveMessage) => void;
  messagePage: Ref<number>;
  actionPage: Ref<number>;
  eventPage: Ref<number>;
  events: Readonly<Ref<UserEvent[]>>;
  messageCount: Readonly<Ref<number>>;
  eventCount: Readonly<Ref<number>>;
  actionCount: Readonly<Ref<number>>;
  moreEvents: Readonly<Ref<boolean>>;
  moreMessages: Readonly<Ref<boolean>>;
  moreActions: Readonly<Ref<boolean>>;
  failed: Ref<boolean>;
  busy: Ref<boolean>;
  loadingVariables: Ref<boolean>;
  series: Ref<DisplayReadingPoint[] | undefined>;
  retry: () => void;
  selectVariable: (row?: LiveReading) => void;
  changePage: (part: 'messages' | 'actions' | 'events', page: number) => void;
};

export function useMonitorHistory(now: () => number): HistoryState {
  const log = useMonitorMessages();
  const messageCeilings = new Map<number, number>();
  const pinnedDate = ref<string>();
  const endDate = ref<string>();
  const pinned = computed(() => pinnedDate.value !== undefined);
  const date = computed(() => pinnedDate.value ?? localDate(now()));
  const selection = ref<MonitorRange | null>(null);
  const messageTarget = shallowRef<MonitorMessageTarget>();

  function selectDates(from: Date, to: Date): void {
    messageTarget.value = undefined;
    pinnedDate.value = localDate(Math.min(+from, +to));
    endDate.value = localDate(Math.max(+from, +to));
    selection.value = null;
  }

  function shift(seconds: number): void {
    const start = Math.floor(now() / 1000) * 1000;
    const current = pinned.value
      ? range.value
      : { from: start, to: start + 1000 };
    const delta = seconds * 1000;
    const from = current.from + delta;
    const to = current.to + delta;
    if (from < day.value.from || to > day.value.to) {
      selectDates(new Date(from), new Date(to - 1));
    }
    selectRange({ from, to });
  }

  function selectRange(value: MonitorRange | null): void {
    messageTarget.value = undefined;
    pinnedDate.value = date.value;
    selection.value = value;
  }

  function followNow(): void {
    messageTarget.value = undefined;
    pinnedDate.value = undefined;
    endDate.value = undefined;
    selection.value = null;
  }

  const day = computed(() => {
    const start = new Date(date.value + 'T00:00:00');
    const from = +start;
    const end = new Date((endDate.value ?? date.value) + 'T00:00:00');
    const to = end.setDate(end.getDate() + 1);

    return { from, to };
  });
  const range = computed(() => selection.value ?? day.value);
  const data = shallowRef<HistoryData>();
  const overview = shallowRef<HistoryData>();
  const series = shallowRef<DisplayReadingPoint[]>();
  const messagePage = ref(1);
  const actionPage = ref(1);
  const eventPage = ref(1);
  const failed = ref(false);
  const busy = ref(false);
  const loadingVariables = ref(false);
  let variablesRequest: AbortController | undefined;
  let request: AbortController | undefined;
  let pointsRequest: AbortController | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const modes = computed(() => [
    ...new Set(
      (data.value?.activity.sessions ?? [])
        .map(session => session.mode)
        .filter(
          (mode): mode is 'manual' | 'auto' =>
            mode === 'manual' || mode === 'auto'
        )
    )
  ]);
  const cycles = computed(() =>
    [...new Set(data.value?.activity.runs?.map(run => run.cycleName))].join(
      ', '
    )
  );

  const panel = computed((): LivePanel | undefined => {
    const period = data.value;
    if (!period) return undefined;

    const { sessions } = period.activity;
    const variables = [...period.activity.variables].sort(
      (a, b) => latestChange(b) - latestChange(a)
    );

    const working = sessions.filter(session => session.mode !== 'login');
    const employees = [
      ...new Set(
        (working.length ? working : sessions)
          .map(session => session.name)
          .filter(Boolean)
      )
    ];

    return {
      id: 0,
      employee: employees.join(', '),
      mode: modes.value.length === 1 ? modes.value[0] : null,
      cycle: null,
      actions: [...period.actions.rows]
        .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
        .map(row => ({ ...row, conditions: [] })),
      variables: variables.map(reading),
      inputs: [],
      outputs: []
    };
  });

  function selectVariable(row?: LiveReading): void {
    pointsRequest?.abort();
    series.value = undefined;
    if (!row) return;

    pointsRequest = new AbortController();
    void loadSeries(row, range.value, pointsRequest.signal);
  }

  async function loadSeries(
    row: LiveReading,
    bounds: MonitorRange,
    signal: AbortSignal
  ): Promise<void> {
    try {
      const points: TimelinePoint[] = [];
      const dayMs = 24 * 3600000;
      for (
        let from = bounds.from;
        from < bounds.to && !signal.aborted;
        from += dayMs
      ) {
        const slice = { from, to: Math.min(from + dayMs, bounds.to) };
        for (let page = 1; !signal.aborted; page++) {
          const batch = await read<Page<TimelinePoint>>(
            slice,
            signal,
            'points',
            page,
            row.id
          );
          if (signal.aborted) return;

          points.push(...batch.rows);
          if (!batch.more) break;
        }
      }
      if (signal.aborted) return;

      const source = groupReadingPoints(points).get(row.id) ?? [];
      const initial =
        row.previous ?? source[0]?.previous ?? source[0]?.value ?? row.current;
      if (initial == null) {
        series.value = [];
        return;
      }

      const rows = resolveReadingPoints(source, initial);
      if (!rows.length) {
        rows.push({
          at: bounds.from,
          previous: initial,
          value: initial,
          connected: true
        });
        rows.push({
          at: bounds.to - 1,
          previous: initial,
          value: initial,
          connected: true
        });
      }
      series.value = rows;
    } catch {
      if (!signal.aborted)
        showMessage('', 'Не удалось загрузить показания переменной', 'e');
    }
  }

  function isTarget(row: LiveMessage): boolean {
    return row.source === 'system' && row.id === messageTarget.value?.id;
  }

  function confirmMessageShown(message: LiveMessage): void {
    const target = messageTarget.value;
    if (!target?.onShown || !isTarget(message)) return;

    const confirm = target.onShown;
    target.onShown = undefined;
    confirm();
  }

  async function locateMessage(
    first: Page<LiveMessage>,
    bounds: MonitorRange,
    signal: AbortSignal
  ): Promise<Page<LiveMessage>> {
    let batch = first;
    let page = 1;
    let lastKey: string | undefined;

    while (!signal.aborted) {
      if (batch.rows.some(isTarget)) {
        messagePage.value = page;
        return batch;
      }

      const last = batch.rows.at(-1);
      if (!last || !batch.more) break;

      // При совпадении времени нескольких записей ищем по источнику и номеру.
      const key = last.source + ':' + last.id;
      if (key === lastKey) throw new Error('Страница сообщений повторилась');

      lastKey = key;
      page += 1;
      messageCeilings.set(page, Date.parse(last.createdAt));
      batch = await read<Page<LiveMessage>>(bounds, signal, 'messages', page);
    }

    if (!signal.aborted) {
      showMessage('', 'Сообщение не найдено в истории мониторинга', 'w');
    }

    return first;
  }

  async function loadVariables(
    bounds: MonitorRange,
    overviewPage: HistoryData
  ): Promise<void> {
    const current = new AbortController();
    variablesRequest = current;
    loadingVariables.value = true;
    try {
      const activity = await read<TimelineActivity>(
        bounds,
        current.signal,
        'variables'
      );
      if (current.signal.aborted || !data.value) return;

      const updated = {
        ...data.value.activity,
        variables: activity.variables,
        runs: activity.runs
      };
      data.value = { ...data.value, activity: updated };
      if (!selection.value && bounds.to <= now())
        overview.value = { ...overviewPage, activity: updated };
    } catch {
      if (!current.signal.aborted) {
        failed.value = true;
        showMessage('', 'Не удалось загрузить историю переменных', 'e');
      }
    } finally {
      if (!current.signal.aborted) loadingVariables.value = false;
    }
  }

  async function load(): Promise<void> {
    const current = new AbortController();
    request = current;
    const bounds = range.value;
    busy.value = true;
    try {
      const split = bounds.to - bounds.from > 25 * 3600000;
      const response = await read<HistoryData>(
        bounds,
        current.signal,
        split ? 'journals' : 'period'
      );
      if (current.signal.aborted) return;
      if (messageTarget.value) {
        response.messages = await locateMessage(
          response.messages,
          bounds,
          current.signal
        );
        if (current.signal.aborted) return;
      }

      data.value = response;
      if (response.variablesPending) {
        void loadVariables(bounds, response);
      } else if (!selection.value && bounds.to <= now()) {
        overview.value = response;
      }
    } catch {
      if (!current.signal.aborted) {
        failed.value = true;
        showMessage('', 'Не удалось загрузить историю мониторинга', 'e');
      }
    } finally {
      if (!current.signal.aborted) busy.value = false;
    }
  }

  async function changePage(
    part: 'messages' | 'actions' | 'events',
    page: number
  ): Promise<void> {
    if (busy.value || !data.value || page < 1) return;

    const current = new AbortController();
    request = current;
    busy.value = true;
    try {
      const result = await read<Page<LiveMessage> | Page<HistoryAction>>(
        range.value,
        current.signal,
        part,
        page
      );
      if (current.signal.aborted) return;

      if (part === 'messages' && page > messagePage.value) {
        const last = data.value.messages.rows.at(-1);
        if (last) messageCeilings.set(page, Date.parse(last.createdAt));
      }
      data.value = { ...data.value, [part]: result };
      if (part === 'actions') actionPage.value = page;
      else if (part === 'events') eventPage.value = page;
      else messagePage.value = page;
    } catch {
      if (!current.signal.aborted)
        showMessage('', 'Не удалось загрузить страницу истории', 'e');
    } finally {
      if (!current.signal.aborted) busy.value = false;
    }
  }

  function cancel(): void {
    clearTimeout(timer);
    request?.abort();
    variablesRequest?.abort();
    loadingVariables.value = false;
    selectVariable();
    busy.value = false;
  }

  function refresh(): void {
    cancel();
    messageCeilings.clear();
    messagePage.value = 1;
    actionPage.value = 1;
    eventPage.value = 1;
    data.value = undefined;
    failed.value = false;
    if (!pinned.value) return;
    if (!selection.value && overview.value) {
      data.value = overview.value;
      return;
    }

    busy.value = true;
    timer = setTimeout(() => void load(), selection.value ? 120 : 0);
  }

  watch([pinnedDate, endDate], () => {
    overview.value = undefined;
  });
  watch([pinnedDate, endDate, selection], refresh);
  watch(
    () => log.pendingMessage,
    target => {
      if (!target) return;

      log.pendingMessage = undefined;
      const from = Math.floor(target.at / 1000) * 1000;

      messageTarget.value = target;
      pinnedDate.value = localDate(from);
      endDate.value = undefined;
      selection.value = { from, to: from + 1000 };
    },
    { immediate: true }
  );
  onBeforeUnmount(cancel);

  const localMessages = computed(() =>
    log.rows.filter(row => {
      if (row.source !== 'client') return false;
      const at = Date.parse(row.createdAt);

      return at >= range.value.from && at < range.value.to;
    })
  );

  return {
    date,
    day,
    pinned,
    selectDates,
    shift,
    selectRange,
    followNow,
    range,
    selection,
    modes,
    cycles,
    panel,
    messagePage,
    actionPage,
    eventPage,
    events: computed(() => data.value?.events?.rows ?? []),
    messageCount: computed(() => {
      const messages = data.value?.messages;

      return (
        (messages?.total ?? messages?.rows.length ?? 0) +
        localMessages.value.length
      );
    }),
    actionCount: computed(
      () => data.value?.actions.total ?? data.value?.actions.rows.length ?? 0
    ),
    eventCount: computed(
      () => data.value?.events?.total ?? data.value?.events?.rows.length ?? 0
    ),
    moreEvents: computed(() => data.value?.events?.more ?? false),
    busy,
    loadingVariables,
    failed,
    series,
    highlightedMessage: computed(() =>
      data.value?.messages.rows.find(isTarget)
    ),
    confirmMessageShown,
    messages: computed(() => {
      const current = data.value?.messages;
      if (!current) return [];

      const rows = [...current.rows].sort(newestFirst);
      const last = rows.at(-1);
      const lower =
        current.more && last ? Date.parse(last.createdAt) : range.value.from;
      const upper = messageCeilings.get(messagePage.value) ?? range.value.to;

      // Локальные ошибки относятся только к этому окну и не смещают страницы сервера.
      const local = localMessages.value.filter(row => {
        const at = Date.parse(row.createdAt);

        return at >= lower && at < upper;
      });

      return [...local, ...rows].sort(newestFirst);
    }),
    moreMessages: computed(() => data.value?.messages.more ?? false),
    moreActions: computed(() => data.value?.actions.more ?? false),
    retry: refresh,
    selectVariable,
    changePage
  };
}
