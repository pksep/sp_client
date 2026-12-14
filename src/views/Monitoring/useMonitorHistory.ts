import {
  computed,
  onBeforeUnmount,
  ref,
  shallowRef,
  watch,
  type Ref
} from 'vue';
import type { LiveMessage, LivePanel, LiveReading } from '@/api/live-monitor';
import type {
  TimelineActivity,
  TimelinePoint,
  TimelineTrack
} from '@/api/reports-timeline';
import { activityLanes } from '@/utils/report-timeline-chart';
import {
  groupReadingPoints,
  resolveReadingPoints,
  type DisplayReadingPoint
} from '@/utils/report-series';
import serverApi from '@/utils/api/server-api';
import { showMessage } from '@/utils';

export interface MonitorRange {
  from: number;
  to: number;
}

interface Page<T> {
  rows: T[];
  more: boolean;
}

type HistoryAction = Omit<LivePanel['actions'][number], 'conditions'> & {
  at: string;
  employee: string;
  mode: 'auto' | 'manual';
};

interface HistoryData {
  activity: TimelineActivity;
  outputs: number[];
  messages: Page<LiveMessage>;
  actions: Page<HistoryAction>;
}

function localDate(): string {
  const today = new Date();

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
  if (!response.ok) throw new Error('Не удалось загрузить историю мониторинга');

  return response.json();
}

function reading(track: TimelineTrack): LiveReading {
  return {
    id: track.id,
    name: track.name,
    unit: track.unit,
    note: '',
    previous: track.firstValue ?? null,
    current: track.lastValue ?? null
  };
}

type HistoryState = {
  date: Ref<string>;
  day: Readonly<Ref<MonitorRange>>;
  selection: Ref<MonitorRange | null>;
  range: Readonly<Ref<MonitorRange>>;
  lanes: Readonly<Ref<ReturnType<typeof activityLanes>>>;
  panel: Readonly<Ref<LivePanel | undefined>>;
  messages: Readonly<Ref<LiveMessage[]>>;
  messagePage: Ref<number>;
  actionPage: Ref<number>;
  moreMessages: Readonly<Ref<boolean>>;
  moreActions: Readonly<Ref<boolean>>;
  failed: Ref<boolean>;
  busy: Ref<boolean>;
  series: Ref<DisplayReadingPoint[] | undefined>;
  retry: () => void;
  selectVariable: (row?: LiveReading) => void;
  changePage: (part: 'messages' | 'actions', page: number) => void;
};

export function useMonitorHistory(open: Ref<boolean>): HistoryState {
  const date = ref(localDate());
  const selection = ref<MonitorRange | null>(null);
  const day = computed(() => {
    const start = new Date(date.value + 'T00:00:00');
    const from = +start;
    const to = start.setDate(start.getDate() + 1);

    return { from, to };
  });
  const range = computed(() => selection.value ?? day.value);
  const data = shallowRef<HistoryData>();
  const overview = shallowRef<HistoryData>();
  const series = shallowRef<DisplayReadingPoint[]>();
  const messagePage = ref(1);
  const actionPage = ref(1);
  const failed = ref(false);
  const busy = ref(false);
  let request: AbortController | undefined;
  let pointsRequest: AbortController | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const lanes = computed(() =>
    activityLanes(
      overview.value?.activity ?? null,
      day.value.from,
      Math.min(Date.now(), day.value.to)
    )
  );

  const panel = computed((): LivePanel | undefined => {
    const period = data.value;
    if (!period) return undefined;

    const { sessions, variables } = period.activity;
    const outputs = new Set(period.outputs);
    const employees = [...new Set(sessions.map(session => session.name))];
    const modes = new Set(sessions.map(session => session.mode));
    const mode = sessions[0]?.mode;

    return {
      id: 0,
      employee: employees.join(', '),
      mode:
        modes.size === 1 && (mode === 'auto' || mode === 'manual')
          ? mode
          : null,
      cycle: null,
      actions: period.actions.rows.map(row => ({ ...row, conditions: [] })),
      inputs: variables.filter(track => !outputs.has(track.id)).map(reading),
      outputs: variables.filter(track => outputs.has(track.id)).map(reading)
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
      for (let page = 1; !signal.aborted; page++) {
        const batch = await read<Page<TimelinePoint>>(
          bounds,
          signal,
          'points',
          page,
          row.id
        );
        if (signal.aborted) return;
        points.push(...batch.rows);
        if (!batch.more) break;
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

  async function load(): Promise<void> {
    const current = new AbortController();
    request = current;
    const bounds = range.value;
    busy.value = true;
    try {
      if (selection.value && !overview.value) {
        const dayData = await read<HistoryData>(day.value, current.signal);
        if (current.signal.aborted) return;
        overview.value = dayData;
      }

      const response = await read<HistoryData>(bounds, current.signal);
      if (current.signal.aborted) return;
      if (!selection.value) overview.value = response;
      data.value = response;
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
    part: 'messages' | 'actions',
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

      data.value = { ...data.value, [part]: result };
      if (part === 'actions') actionPage.value = page;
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
    selectVariable();
    busy.value = false;
  }

  function refresh(): void {
    cancel();
    messagePage.value = 1;
    actionPage.value = 1;
    data.value = undefined;
    failed.value = false;
    if (!open.value) {
      overview.value = undefined;
      return;
    }
    if (!selection.value && overview.value) {
      data.value = overview.value;
      return;
    }

    busy.value = true;
    timer = setTimeout(() => void load(), selection.value ? 120 : 0);
  }

  watch([open, date], () => {
    selection.value = null;
    overview.value = undefined;
  });
  watch([open, date, selection], refresh);
  onBeforeUnmount(cancel);

  return {
    date,
    day,
    range,
    selection,
    lanes,
    panel,
    messagePage,
    actionPage,
    busy,
    failed,
    series,
    messages: computed(() => data.value?.messages.rows ?? []),
    moreMessages: computed(() => data.value?.messages.more ?? false),
    moreActions: computed(() => data.value?.actions.more ?? false),
    retry: refresh,
    selectVariable,
    changePage
  };
}
