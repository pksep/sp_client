<template>
  <section class="timeline" data-testid="ReportsTimeline">
    <Teleport v-if="toolbar" :to="toolbar">
      <div class="timeline__heading" data-testid="TimelineToolbar">
        <div class="timeline__legend">
          <YBadges disabled text="Переменные" :type="BadgesTypeEnum.blue" />
          <YBadges disabled text="События" :type="BadgesTypeEnum.orange" />
          <YBadges disabled text="Сеансы" :type="BadgesTypeEnum.green" />
        </div>
        <div class="timeline__clock">
          <time
            data-testid="ReportsTimeline-Time"
            :datetime="new Date(cursor).toISOString()"
          >
            <span>{{ dateLabel(cursor) }}</span
            ><span class="timeline__clock-divider"> · </span
            ><span>{{ formatTime(cursor) }}</span>
          </time>
          <YButton
            class="timeline__fullscreen"
            data-testid="TimelineFullscreen"
            :type="ButtonTypeEnum.outline"
            :size="SizesEnum.small"
            :aria-label="fullscreenLabel"
            :title="fullscreenLabel"
            @click="emit('toggleFullscreen')"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                fill="currentColor"
                :d="
                  fullscreen
                    ? 'M6 2h2v5H2V5h4V2zm6 0v3h3v2H9V2h3zM6 14v-3H2V9h6v5H6zm6 0v-2h3V9h-6v5h3z'
                    : 'M2 2h5v2H4v3H2V2zm12 0v5h-2V4H9V2h5zM2 14v-5h2v3h3v2H2zm12 0H9v-2h3V9h2v5z'
                "
              />
            </svg>
          </YButton>
        </div>
      </div>
    </Teleport>
    <TimelineWaterfall
      :from="periodStart"
      :to="periodEnd"
      :lanes="lanes"
      :cursor="cursor"
      :pinned="cursorPinned"
      :selected-range="selectedRange"
      @seek="seek"
      @select-range="focusRange"
      @reset-range="resetRange"
      @escape="escapeSelection"
    />
    <div class="timeline__details" :aria-busy="loadingWindow">
      <section class="timeline__section timeline__readings">
        <div class="timeline__reading-filters">
          <h2>Значения переменных</h2>
          <label class="timeline__system-filter">
            <YCheckbox v-model="showSystem" data-testid="TimelineShowSystem" />
            <span>Показывать системные</span>
          </label>
        </div>
        <YTableNew
          class="timeline__table"
          is-show-vertical-scroll
          @unmount-scroll="() => {}"
        >
          <template #head>
            <YHeadTableRowNew>
              <YTableTh scope="col">Переменная</YTableTh>
              <YTableTh scope="col">Значение</YTableTh>
            </YHeadTableRowNew>
          </template>
          <template #search>
            <YSearch
              v-model="search"
              placeholder="Поиск переменной"
              data-testid="TimelineSearch"
            />
          </template>
          <template #body>
            <YTableRowNew
              v-for="reading in filteredReadings"
              :key="reading.id"
              :type="
                isSelectedSecond(reading.changedAt) ? 'selected' : 'default'
              "
            >
              <YTableTd
                >{{ reading.name }}
                <small v-if="duplicateNames.has(reading.name)"
                  >№{{ reading.id }}</small
                ></YTableTd
              >
              <YTableTd
                >{{ displayValue(reading) }}
                <small v-if="reading.archived">архив графика</small></YTableTd
              >
            </YTableRowNew>
          </template>
        </YTableNew>
      </section>

      <section class="timeline__section">
        <h2>Сеансы</h2>
        <YTableNew
          class="timeline__table"
          is-show-vertical-scroll
          @unmount-scroll="() => {}"
        >
          <template #head>
            <YHeadTableRowNew>
              <YTableTh scope="col">Пользователь</YTableTh>
              <YTableTh scope="col">Сеанс</YTableTh>
              <YTableTh scope="col">Время</YTableTh>
            </YHeadTableRowNew>
          </template>
          <template #search>
            <YSearch
              v-model="sessionSearch"
              placeholder="Поиск сеанса"
              data-testid="TimelineSessionSearch"
            />
          </template>
          <template #body>
            <YTableRowNew v-for="session in filteredSessions" :key="session.id">
              <YTableTd>{{ session.name }}</YTableTd>
              <YTableTd
                ><button
                  class="timeline__session-link"
                  :aria-label="'Показать сеанс №' + session.id"
                  @click="focusSession(session)"
                >
                  {{ sessionLabel(session) }} · №{{ session.id }}
                </button>
              </YTableTd>
              <YTableTd class="timeline__session-time">{{
                sessionTimes(session)
              }}</YTableTd>
            </YTableRowNew>
          </template>
        </YTableNew>
      </section>

      <section class="timeline__section">
        <h2>События выбранной минуты</h2>
        <YTableNew
          class="timeline__table"
          is-show-vertical-scroll
          @unmount-scroll="() => {}"
        >
          <template #head>
            <YHeadTableRowNew>
              <YTableTh scope="col">Время</YTableTh>
              <YTableTh scope="col">Событие</YTableTh>
            </YHeadTableRowNew>
          </template>
          <template #search>
            <YSearch
              v-model="eventSearch"
              placeholder="Поиск события"
              data-testid="TimelineEventSearch"
            />
          </template>
          <template #body>
            <YTableRowNew
              v-for="event in filteredEvents"
              :key="event.key"
              :type="isSelectedSecond(event.time) ? 'selected' : 'default'"
              @click="seek(event.time)"
            >
              <YTableTd
                ><YButton
                  :size="SizesEnum.small"
                  :type="ButtonTypeEnum.outline"
                  @click.stop="seek(event.time)"
                  >{{ formatTime(event.time) }}</YButton
                ></YTableTd
              >
              <YTableTd
                >{{ event.text
                }}<small v-if="event.context" class="timeline__context">{{
                  event.context
                }}</small></YTableTd
              >
            </YTableRowNew>
          </template>
        </YTableNew>
        <p v-if="detail?.extraEvents">
          Ещё {{ detail.extraEvents }} событий этой минуты доступно в журналах
        </p>
      </section>
    </div>
  </section>
</template>

<script setup lang="ts">
import { showMessage } from '@/utils';
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import TimelineWaterfall from './TimelineWaterfall.vue';
import {
  Checkbox as YCheckbox,
  Badges as YBadges,
  BadgesTypeEnum,
  Button as YButton,
  ButtonTypeEnum,
  SizesEnum,
  Search as YSearch,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  HeadTableRowNew as YHeadTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  type IRangeForDatePicker
} from '@pksep/yui';
import {
  activityLanes,
  mergeTimelineActivity
} from '@/utils/report-timeline-chart';
import type { ReportMode } from '@/api/journals';
import {
  fetchTimelineActivity,
  fetchTimelineWindow,
  type TimelineActivity,
  type TimelineSession,
  type TimelineVariable,
  type TimelineWindow
} from '@/api/reports-timeline';
import {
  reportUserName,
  getEventDescription,
  getEventResult,
  getEventType,
  getNewValue
} from '@/utils/journal-presentation';
import { replayTimeline, type DisplayReading } from '@/utils/timeline-readings';

const props = defineProps<{
  range: IRangeForDatePicker;
  toolbar: HTMLElement | null;
  mode: ReportMode;
  userId: string;
  fullscreen: boolean;
}>();

const emit = defineEmits<{ toggleFullscreen: [] }>();

const fullscreenLabel = computed(() =>
  props.fullscreen ? 'Выйти из полноэкранного режима' : 'На весь экран'
);

type CursorSelection = 'hover' | 'pinned';

interface TimelineEvent {
  key: string;
  time: number;
  text: string;
  context?: string;
}

const MINUTE = 60_000;
const clock = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit'
});
const numbers = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 6 });

function midnight(time: Date | number, days = 0): number {
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);

  return date.getTime();
}

const selectedRange = shallowRef<{ from: number; to: number } | null>(null);
const selectedSession = shallowRef<TimelineSession | null>(null);
const definitions = shallowRef<TimelineVariable[]>([]);
let chooseLastReading = false;
const firstRecordedDay = ref<number>();
const now = ref(Date.now());
const today = computed(() => midnight(now.value));
const cursor = ref(now.value);
const cursorMode = ref<CursorSelection | 'range' | 'live'>('live');
const cursorPinned = computed(
  () => cursorMode.value === 'pinned' || cursorMode.value === 'range'
);
const showSystem = ref(true);
const search = ref('');
const eventSearch = ref('');
const sessionSearch = ref('');
const overview = shallowRef<TimelineActivity | null>(null);
const detail = shallowRef<TimelineWindow | null>(null);
const loadingWindow = ref(false);
const overviewError = ref(false);
const windowError = ref(false);

const cache = new Map<string, TimelineWindow>();
let overviewRequest: AbortController | undefined;
let windowRequest: AbortController | undefined;
let seekTimer: ReturnType<typeof setTimeout> | undefined;
let refreshTimer: ReturnType<typeof setInterval> | undefined;

const requestedStart = computed(() =>
  props.range.start
    ? midnight(props.range.start)
    : props.range.end
      ? undefined
      : today.value
);
const rangeEnd = computed(() =>
  midnight(
    props.range.end ??
      Math.max(today.value, requestedStart.value ?? today.value),
    1
  )
);
const rangeStart = computed(
  () =>
    requestedStart.value ??
    firstRecordedDay.value ??
    midnight(rangeEnd.value - 1)
);
const periodStart = computed(() =>
  Math.max(
    rangeStart.value,
    selectedSession.value
      ? Date.parse(selectedSession.value.startedAt)
      : rangeStart.value
  )
);
const periodEnd = computed(() =>
  Math.min(
    rangeEnd.value,
    selectedSession.value?.endedAt
      ? Math.max(
          periodStart.value + 1,
          Date.parse(selectedSession.value.endedAt) + 1
        )
      : rangeEnd.value
  )
);
const activityFrom = computed(() =>
  selectedSession.value ? periodStart.value : requestedStart.value
);
const detailFrom = computed(
  () => selectedRange.value?.from ?? periodStart.value
);
const detailTo = computed(() => selectedRange.value?.to ?? periodEnd.value);
const includesNow = computed(
  () => periodStart.value <= now.value && now.value < periodEnd.value
);
let historyCache: { key: string; data: TimelineActivity } | undefined;

const windowStart = computed(() => Math.floor(cursor.value / MINUTE) * MINUTE);
const windowEnd = computed(() => windowStart.value + MINUTE);
const windowKey = computed(
  () => `${windowStart.value}/${props.mode}/${props.userId}`
);
const sessions = computed(() =>
  (overview.value?.sessions ?? []).map(session => ({
    ...session,
    name:
      reportUserName({ initial: session.initial, login: session.name }) ||
      `#${session.userId}`
  }))
);

const readings = computed(() => {
  const available = new Map<number, DisplayReading>();
  for (const variable of [
    ...definitions.value,
    ...(overview.value?.variables ?? [])
  ]) {
    available.set(variable.id, {
      id: variable.id,
      name: variable.name,
      unit: variable.unit,
      isSystem: variable.isSystem ?? available.get(variable.id)?.isSystem,
      value: null,
      changedAt: null
    });
  }
  if (detail.value) {
    for (const reading of replayTimeline(detail.value, cursor.value))
      available.set(reading.id, {
        ...reading,
        isSystem: reading.isSystem ?? available.get(reading.id)?.isSystem
      });
  }

  return [...available.values()];
});
const duplicateNames = computed(() => {
  const names = new Set<string>();
  const duplicates = new Set<string>();
  for (const reading of readings.value) {
    if (names.has(reading.name)) duplicates.add(reading.name);
    names.add(reading.name);
  }

  return duplicates;
});
const filteredReadings = computed(() => {
  const term = search.value.trim().toLocaleLowerCase('ru');

  return readings.value
    .filter(
      reading =>
        (showSystem.value || !reading.isSystem) &&
        reading.name.toLocaleLowerCase('ru').includes(term)
    )
    .sort(
      (a, b) =>
        a.name.localeCompare(b.name, 'ru', { numeric: true }) || a.id - b.id
    );
});

const events = computed(() => {
  const rows: TimelineEvent[] = [];
  for (const event of detail.value?.events ?? []) {
    const user =
      reportUserName(event.user) ||
      (event.userId ? `#${event.userId}` : 'Система');
    const scope = event.sessionId ? ` · сеанс №${event.sessionId}` : '';
    const value =
      getEventType(event) === 'variable_change'
        ? ` · ${getNewValue(event)}`
        : '';
    const result = event.success ? '' : ` · ${getEventResult(event).label}`;
    rows.push({
      key: `journal-${event.id}`,
      time: Date.parse(event.createdAt),
      text:
        getEventDescription(event, { events: detail.value?.events }) + value,
      context: user + scope + result
    });
  }
  for (const event of detail.value?.actions ?? []) {
    rows.push({
      key: `action-${event.id}`,
      time: Date.parse(event.createdAt),
      text: event.action.map(item => item.text).join(' '),
      context: reportUserName(event.responsible) || 'Система'
    });
  }
  for (const session of sessions.value) {
    const markers = [
      {
        time: Date.parse(session.startedAt),
        text:
          session.mode === 'login' ? 'Вход в систему' : 'Открыт рабочий сеанс'
      },
      {
        time: Date.parse(session.endedAt ?? ''),
        text:
          session.mode === 'login'
            ? 'Завершён сеанс входа'
            : 'Завершён рабочий сеанс'
      }
    ];
    for (const marker of markers) {
      if (marker.time >= windowStart.value && marker.time < windowEnd.value) {
        rows.push({
          key: `session-${session.id}-${marker.text}`,
          ...marker,
          context:
            session.mode === 'login'
              ? undefined
              : `${session.name} · ${sessionLabel(session)} · №${session.id}`
        });
      }
    }
  }

  return rows
    .filter(row => row.time >= detailFrom.value && row.time < detailTo.value)
    .sort((a, b) => a.time - b.time);
});

const filteredEvents = computed(() => {
  const term = eventSearch.value.trim().toLocaleLowerCase('ru');

  return events.value.filter(event =>
    [event.text, event.context, formatTime(event.time)]
      .join(' ')
      .toLocaleLowerCase('ru')
      .includes(term)
  );
});

const filteredSessions = computed(() => {
  const term = sessionSearch.value.trim().toLocaleLowerCase('ru');
  const minute = cursorMode.value === 'pinned';
  const from = minute
    ? Math.max(detailFrom.value, windowStart.value)
    : detailFrom.value;
  const to = Math.min(
    minute ? windowEnd.value : detailTo.value,
    detailTo.value,
    now.value + 1
  );

  return [...sessions.value].reverse().filter(session => {
    const start = Date.parse(session.startedAt);
    const end = session.endedAt ? Date.parse(session.endedAt) : now.value + 1;
    if (from >= to || start >= to || (start < from && end <= from))
      return false;

    return [
      session.name,
      sessionLabel(session),
      '№' + session.id,
      sessionTimes(session)
    ]
      .join(' ')
      .toLocaleLowerCase('ru')
      .includes(term);
  });
});

const lanes = computed(() =>
  activityLanes(
    overview.value,
    periodStart.value,
    Math.min(now.value, periodEnd.value)
  )
);
const dates = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
});

function dateLabel(time: number): string {
  return dates.format(time);
}

function sessionTimes(session: TimelineSession): string {
  const end = session.endedAt
    ? formatTime(Date.parse(session.endedAt))
    : 'Активен';

  return formatTime(Date.parse(session.startedAt)) + ' / ' + end;
}

function focusSession(session: TimelineSession | null): void {
  selectedRange.value = null;
  selectedSession.value = session;
  chooseLastReading = !includesNow.value || Boolean(session?.endedAt);
  cursorMode.value = chooseLastReading ? 'range' : 'live';
  cursor.value = Math.max(
    periodStart.value,
    Math.min(now.value, periodEnd.value - 1)
  );
}

function focusRange(from: number, to: number): void {
  selectedRange.value = { from, to };
  seek(from + Math.floor((to - from) / 2), 'range');
}

function resetRange(): void {
  if (selectedRange.value) selectedRange.value = null;
  else if (selectedSession.value) focusSession(null);
  cursorMode.value = 'hover';
}

function escapeSelection(): void {
  if (cursorMode.value === 'pinned')
    cursorMode.value = selectedRange.value ? 'range' : 'hover';
  else resetRange();
}

function formatTime(time: number): string {
  return Number.isFinite(time) ? clock.format(time) : '';
}

function sessionLabel(session: TimelineSession): string {
  if (session.mode === 'login') return 'Сеанс входа';

  return session.mode === 'auto' ? 'Автоматический режим' : 'Ручной режим';
}

function isSelectedSecond(at: number | null): boolean {
  return (
    at !== null && Math.floor(at / 1000) === Math.floor(cursor.value / 1000)
  );
}

function displayValue(reading: DisplayReading): string {
  if (!detail.value) return loadingWindow.value ? '…' : '';
  if (reading.value === null) return '';

  return numbers.format(reading.value) + (reading.unit === 'tons' ? ' т' : '');
}

function seek(
  time: number,
  mode: CursorSelection | 'range' = 'pinned',
  onMarker = false
): void {
  chooseLastReading = false;
  if (mode === 'pinned' && (time < detailFrom.value || time >= detailTo.value))
    selectedRange.value = null;

  cursorMode.value =
    mode === 'pinned' && onMarker && cursorMode.value === 'pinned'
      ? selectedRange.value
        ? 'range'
        : 'hover'
      : mode;
  cursor.value = Math.max(
    periodStart.value,
    Math.min(periodEnd.value - 1, time)
  );
}

async function loadOverview(reset: boolean): Promise<void> {
  overviewRequest?.abort();
  if (reset) {
    overviewError.value = false;
    overview.value = null;
  }
  const request = new AbortController();
  overviewRequest = request;

  try {
    const from = activityFrom.value;
    const to = periodEnd.value;
    const boundary = today.value;
    const filters = { mode: props.mode, userId: props.userId };
    const signal = request.signal;
    let data: TimelineActivity;
    if (
      (from === undefined || from < boundary) &&
      to > boundary &&
      includesNow.value
    ) {
      const key = [from, boundary, props.mode, props.userId].join('/');
      const past =
        historyCache?.key === key
          ? historyCache.data
          : await fetchTimelineActivity(
              { ...filters, from, to: boundary },
              signal
            );
      if (signal.aborted) return;
      historyCache = { key, data: past };
      const live = await fetchTimelineActivity(
        { ...filters, from: boundary, to },
        signal
      );
      data = mergeTimelineActivity(past, live);
    } else {
      data = await fetchTimelineActivity({ ...filters, from, to }, signal);
    }
    if (signal.aborted) return;
    if (from === undefined && data.from)
      firstRecordedDay.value = midnight(Date.parse(data.from));
    overviewError.value = false;
    overview.value = data;
    const chosen = selectedSession.value;
    if (chosen && !chosen.endedAt) {
      const closed = data.sessions.find(
        session => session.id === chosen.id && session.endedAt
      );
      if (closed) {
        focusSession(closed);
        return;
      }
    }
    if (chooseLastReading) {
      const last = data.variables.reduce(
        (latest, item) => Math.max(latest, item.lastAt),
        periodStart.value
      );
      cursor.value = Math.min(last, periodEnd.value - 1);
      chooseLastReading = false;
    }
  } catch {
    if (!request.signal.aborted && !overviewError.value) {
      overviewError.value = true;
      showMessage('', 'Не удалось загрузить график за период', 'e');
    }
  } finally {
    if (overviewRequest === request) overviewRequest = undefined;
  }
}

async function loadWindow(force = false): Promise<void> {
  const key = windowKey.value;
  const from = windowStart.value;
  const to = windowEnd.value;
  const stored = cache.get(key);
  windowRequest?.abort();
  if (stored && !force) {
    detail.value = stored;
    windowError.value = false;
    loadingWindow.value = false;
    return;
  }

  const request = new AbortController();
  windowRequest = request;
  loadingWindow.value = true;

  try {
    const data = await fetchTimelineWindow(
      { from, to, mode: props.mode, userId: props.userId },
      request.signal
    );
    if (request.signal.aborted || windowKey.value !== key) return;

    detail.value = data;
    windowError.value = false;
    definitions.value = data.variables;
    if (to < Date.now() - 5_000) {
      if (cache.size >= 32) {
        const oldest = cache.keys().next().value;
        if (oldest !== undefined) cache.delete(oldest);
      }
      cache.set(key, data);
    }
  } catch {
    if (!request.signal.aborted && !windowError.value) {
      windowError.value = true;
      showMessage('', 'Не удалось загрузить показания и события', 'e');
    }
  } finally {
    if (!request.signal.aborted && windowKey.value === key)
      loadingWindow.value = false;
  }
}

watch(
  [requestedStart, rangeEnd, () => props.mode, () => props.userId],
  (): void => {
    firstRecordedDay.value = undefined;
    historyCache = undefined;
    focusSession(null);
  },
  { immediate: true }
);
watch(
  [activityFrom, periodEnd, () => props.mode, () => props.userId],
  (): void => {
    void loadOverview(true);
  },
  { immediate: true }
);

watch(
  windowKey,
  (): void => {
    clearTimeout(seekTimer);
    windowRequest?.abort();
    detail.value = cache.get(windowKey.value) ?? null;
    if (detail.value) windowError.value = false;
    loadingWindow.value = !detail.value;
    if (!detail.value)
      seekTimer = setTimeout((): void => {
        void loadWindow();
      }, 85);
  },
  { immediate: true }
);

onMounted((): void => {
  refreshTimer = setInterval((): void => {
    now.value = Date.now();
    if (cursorMode.value === 'live') {
      cursor.value = Math.min(now.value, periodEnd.value - 1);
    }
    if (
      !overviewRequest &&
      ((includesNow.value && !selectedSession.value?.endedAt) ||
        !overview.value ||
        overviewError.value)
    )
      void loadOverview(false);
    if (
      (!detail.value ||
        windowError.value ||
        windowEnd.value >= now.value - 5_000) &&
      !loadingWindow.value
    )
      void loadWindow(true);
  }, 5000);
});

onUnmounted((): void => {
  clearInterval(refreshTimer);
  clearTimeout(seekTimer);
  overviewRequest?.abort();
  windowRequest?.abort();
});
</script>

<style scoped>
.timeline,
.timeline__section {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  gap: 10px;
}
.timeline {
  flex: 1;
  overflow: auto;
}
.timeline__heading {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 4px 12px;
}
.timeline__clock,
.timeline__legend {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 6px;
}
.timeline__clock {
  flex-wrap: nowrap;
  min-height: 44px;
}
.timeline__clock time {
  white-space: nowrap;
  font-size: 16px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.timeline__fullscreen {
  width: 40px;
  padding: 0;
}
@media (max-width: 1699px) {
  .timeline__legend {
    max-width: 164px;
    row-gap: 2px;
  }
  .timeline__clock time {
    display: flex;
    flex-direction: column;
    text-align: right;
    line-height: 1.2;
  }
  .timeline__clock-divider {
    display: none;
  }
}
.timeline__details {
  display: grid;
  flex: 1 0 230px;
  min-height: 0;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 12px;
}
.timeline__session-time {
  font-variant-numeric: tabular-nums;
}
.timeline__reading-filters {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 4px 12px;
}
.timeline__system-filter {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  cursor: pointer;
}
.timeline__section h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color);
}
.timeline__section p {
  margin: 0;
  color: var(--text-neutral-color);
}
.timeline__session-link {
  padding: 0;
  border: 0;
  background: none;
  color: var(--text-brand);
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.timeline__table {
  flex: 1;
  min-height: 0;
}
.timeline__table :deep(th),
.timeline__table :deep(td) {
  padding: 6px 8px;
  overflow-wrap: anywhere;
}
.timeline__table :deep(th) {
  text-align: center;
  vertical-align: middle;
}
.timeline__context {
  display: block;
  color: var(--text-neutral-color);
}
@media (max-width: 900px) {
  .timeline__details {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: minmax(240px, 1fr);
  }
}
@media (max-width: 640px) {
  .timeline__details {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-height: 560px) {
  .timeline {
    flex: none;
    overflow: visible;
  }
  .timeline__details {
    flex: none;
    grid-auto-rows: 240px;
  }
}
</style>
