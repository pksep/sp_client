<template>
  <section class="timeline" data-testid="ReportsTimeline">
    <Teleport v-if="toolbar" :to="toolbar">
      <div class="timeline__heading" data-testid="TimelineToolbar">
        <div class="timeline__legend">
          <YBadges disabled text="Переменные" :type="BadgesTypeEnum.blue" />
          <YBadges disabled text="События" :type="BadgesTypeEnum.orange" />
          <YBadges disabled text="Аварии" :type="BadgesTypeEnum.red" />
        </div>
        <div class="timeline__clock">
          <button
            v-if="cursorMode === 'pinned' && selectedRange"
            class="timeline__session-link"
            type="button"
            title="Вернуться к выделенному периоду"
            data-testid="ReportsTimeline-Period"
            @click="cursorMode = 'range'"
          >{{ periodLabel }}</button>
          <span
            v-else-if="cursorMode !== 'pinned' || selectedSession"
            data-testid="ReportsTimeline-Period"
            >{{ periodLabel }}</span
          >
          <time
            v-if="cursorMode === 'pinned'"
            data-testid="ReportsTimeline-Time"
            :datetime="new Date(cursor).toISOString()"
          >
            На момент {{ dateLabel(cursor) }} · {{ formatTime(cursor) }}
          </time>
        </div>
      </div>
    </Teleport>
    <div class="timeline__chart">
      <label class="timeline__chart-filter">
        <YCheckbox
          v-model="chartChangedOnly"
          data-testid="TimelineChartChangedOnly"
        />
        <span>Показать только изменённые</span>
      </label>
      <TimelineWaterfall
        ref="waterfall"
        :from="periodStart"
        :to="periodEnd"
        :lanes="lanes"
        :cursor="cursor"
        :pinned="cursorPinned"
        :show-cursor="
          cursorMode === 'pinned' || (cursorMode === 'hover' && !selectedRange)
        "
        :selected-range="selectedRange"
        @seek="seek"
        @select-range="focusRange"
        @reset-range="resetRange"
        @escape="escapeSelection"
      />
    </div>
    <div class="timeline__details" :aria-busy="loadingWindow">
      <section class="timeline__section">
        <h2>Рабочие режимы</h2>
        <YTableNew
          class="timeline__table"
          is-show-vertical-scroll
          @unmount-scroll="() => {}"
        >
          <template #head>
            <YHeadTableRowNew>
              <YTableTh scope="col">Пользователь</YTableTh>
              <YTableTh scope="col">Тип сеанса</YTableTh>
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
                  :aria-label="
                    sessionLabel(session) +
                    ' · ' +
                    session.name +
                    ' · ' +
                    sessionTimes(session)
                  "
                  @click="focusSession(session)"
                >
                  {{ sessionLabel(session) }}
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
        <h2>{{ eventsTitle }}</h2>
        <YTableNew
          class="timeline__table"
          is-show-vertical-scroll
          @unmount-scroll="() => {}"
        >
          <template #head>
            <YHeadTableRowNew>
              <YTableTh class="timeline__event-time" scope="col">Время</YTableTh>
              <YTableTh scope="col">Тип</YTableTh>
              <YTableTh scope="col">Событие</YTableTh>
              <YTableTh scope="col">Инициатор</YTableTh>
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
              :type="isSelectedEvent(event.time) ? 'selected' : 'default'"
              :class="{ 'timeline__alarm-event': event.alarm }"
              tabindex="0"
              @click="seek(event.time)"
              @keydown.enter.prevent="seek(event.time)"
              @keydown.space.prevent="seek(event.time)"
            >
              <YTableTd class="timeline__event-time">
                <time
                  :datetime="new Date(event.time).toISOString()"
                  :title="sampleTime(event.time)"
                >
                  {{ dateLabel(event.time) }}<br />{{ formatTime(event.time) }}
                </time>
              </YTableTd>
              <YTableTd>
                <YBadges
                  v-if="event.alarm"
                  disabled
                  text="Авария"
                  :type="BadgesTypeEnum.red"
                />
                <template v-else>{{ event.type }}</template>
              </YTableTd>
              <YTableTd>{{ event.text }}</YTableTd>
              <YTableTd>{{ event.initiator }}</YTableTd>
            </YTableRowNew>
          </template>
        </YTableNew>
      </section>
      <ReportVariableReadings
        ref="readingTable"
        :points="minuteOnly ? undefined : history.points"
        :deferred-points="deferredPoints && !pointReadings"
        :points-until="pointsUntil"
        :period-key="JSON.stringify([tableFrom, tableTo, userId])"
        :user-id="userId"
        :period="cursorMode === 'pinned' ? formatPeriod(tableFrom, tableTo) : periodLabel"
        :detail="detail"
        :from="detailFrom"
        :to="Math.max(detailFrom, Math.min(detailTo, now))"
        :cursor="cursor"
        :key="readingFilterKey"
        :point="pointReadings"
        :loading="readingsLoading"
        :catalogue="catalogue"
        :tracks="readingActivity?.variables"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { showMessage } from '@/utils';
import {
  downloadReport,
  printReport,
  type ReportDocument
} from '@/utils/report-export';
import type { IProductionJournalRecord } from '@/api/journals';
import { sampleTime } from '@/utils/report-series';
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import TimelineWaterfall from './TimelineWaterfall.vue';
import {
  Badges as YBadges,
  BadgesTypeEnum,
  Checkbox as YCheckbox,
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
import useVariablesApi from '@/api/variables';
import ReportVariableReadings from './ReportVariableReadings.vue';
import { useTimelineHistory } from './useTimelineHistory';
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
  getEventLabel,
  getEventType,
  getNewValue
} from '@/utils/journal-presentation';

const props = defineProps<{
  range: IRangeForDatePicker;
  toolbar: HTMLElement | null;
  initialTime?: number;
  initialSession?: TimelineSession;
  userId: string;
}>();

type CursorSelection = 'hover' | 'pinned';

interface TimelineEvent {
  key: string;
  time: number;
  text: string;
  initiator: string;
  alarm?: boolean;
  type: string;
}

const MINUTE = 60_000;
const clock = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit'
});

function midnight(time: Date | number, days = 0): number {
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);

  return date.getTime();
}

const selectedRange = shallowRef<{ from: number; to: number } | null>(null);
const selectedSession = shallowRef<TimelineSession | null>(null);

let chooseLastReading = false;
const firstRecordedDay = ref<number>();
const now = ref(Date.now());
const today = computed(() => midnight(now.value));
const cursor = ref(now.value);
const cursorMode = ref<CursorSelection | 'range' | 'live'>('live');
const cursorPinned = computed(
  () => cursorMode.value === 'pinned' || cursorMode.value === 'range'
);

const eventSearch = ref('');
const sessionSearch = ref('');
const overview = shallowRef<TimelineActivity | null>(null);
const variablesApi = useVariablesApi();
const catalogue = shallowRef<TimelineVariable[]>([]);
const catalogueReady = ref(false);
let catalogueWarning = false;
let catalogueRequest: AbortController | undefined;
let catalogueLoad = Promise.resolve();

function loadCatalogue(): Promise<void> {
  if (!catalogueReady.value && !catalogueRequest) catalogueLoad = fetchCatalogue();

  return catalogueLoad;
}

async function fetchCatalogue(): Promise<void> {
  const request = new AbortController();
  catalogueRequest = request;
  try {
    const definitions = await variablesApi.fetchVariables(request.signal);
    if (request.signal.aborted) return;

    catalogue.value = definitions.map(variable => ({
      id: variable.id,
      name: variable.name,
      unit:
        variable.fieldType === 'Boolean'
          ? 'flag'
          : variable.unit === 'tons'
            ? 'tons'
            : 'number',
      isSystem: variable.readOnly
    }));
    catalogueReady.value = true;
  } catch {
    if (!request.signal.aborted && !catalogueWarning) {
      catalogueWarning = true;
      showMessage('', 'Не удалось загрузить список переменных', 'e');
    }
  } finally {
    catalogueRequest = undefined;
  }
}

const readingFilterKey = ref(0);
const selectedActivity = shallowRef<TimelineActivity | null>(null);
const detail = shallowRef<TimelineWindow | null>(null);
const loadingWindow = ref(false);
const overviewError = ref(false);
const windowError = ref(false);

const cache = new Map<string, TimelineWindow>();
let overviewRequest: AbortController | undefined;
let windowRequest: AbortController | undefined;
let overviewLoad = Promise.resolve();
let windowLoad = Promise.resolve();
let seekTimer: ReturnType<typeof setTimeout> | undefined;
let refreshTimer: ReturnType<typeof setInterval> | undefined;

let initialSelection = true;
const requestedStart = computed(() =>
  props.range.start
    ? midnight(props.range.start)
    : props.range.end
      ? undefined
      : props.initialSession
        ? midnight(Date.parse(props.initialSession.startedAt))
        : props.initialTime !== undefined
          ? midnight(props.initialTime)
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
const windowKey = computed(() => `${windowStart.value}/${props.userId}`);
const tableFrom = computed(() => cursorMode.value === 'pinned'
  ? Math.max(detailFrom.value, windowStart.value)
  : detailFrom.value);
const tableTo = computed(() => cursorMode.value === 'pinned'
  ? Math.min(detailTo.value, windowEnd.value)
  : detailTo.value);
const sessions = computed(() =>
  ((selectedActivity.value ?? overview.value)?.sessions ?? [])
    .filter(session => session.mode !== 'login')
    .map(session => ({
      ...session,
      name:
        reportUserName({ initial: session.initial, login: session.name }) ||
        `#${session.userId}`
    }))
);

const {
  history,
  refreshHistory,
  loadedUntil,
  pointsUntil,
  deferredPoints,
  minuteOnly,
  ready: historyReady
} = useTimelineHistory(tableFrom, tableTo, () => props.userId, () => cursorMode.value !== 'pinned');

let selectionRequest: AbortController | undefined;
let selectionLoad = Promise.resolve();
const selectionError = ref(false);
const readingActivity = computed(() => selectedRange.value ? selectedActivity.value : overview.value);
const pointReadings = computed(() => minuteOnly.value || cursorMode.value === 'pinned');
const readingsLoading = computed((): boolean => {
  if (pointReadings.value) return !detail.value && loadingWindow.value;

  const failed = selectedRange.value ? selectionError.value : overviewError.value;
  return !readingActivity.value && !failed;
});

function loadSelectedActivity(refresh = false): Promise<void> {
  const range = selectedRange.value;
  if (range && !selectionRequest && (refresh || !selectedActivity.value || selectionError.value)) {
    selectionLoad = fetchSelectedActivity(range);
  }

  return selectionLoad;
}

async function fetchSelectedActivity(range: { from: number; to: number }): Promise<void> {
  const request = new AbortController();
  selectionRequest = request;
  try {
    const data = await fetchTimelineActivity(
      { ...range, mode: 'all', userId: props.userId },
      request.signal
    );
    if (!request.signal.aborted) {
      selectedActivity.value = data;
      selectionError.value = false;
    }
  } catch {
    if (!request.signal.aborted && !selectionError.value) {
      selectionError.value = true;
      showMessage('', 'Не удалось загрузить показания за период', 'e');
    }
  } finally {
    if (selectionRequest === request) selectionRequest = undefined;
  }
}

watch([selectedRange, () => props.userId], (): void => {
  selectionRequest?.abort();
  selectionRequest = undefined;
  selectedActivity.value = null;
  selectionError.value = false;
  void loadSelectedActivity();
});

const eventsTitle = computed(() => minuteOnly.value
  ? 'События за минуту · ' + sampleTime(windowStart.value) + (detail.value?.extraEvents ? ' (не все записи)' : '')
  : 'События');

const events = computed(() => {
  const rows: TimelineEvent[] = [];
  const { messages, events: records, actions, changes } = minuteOnly.value
    ? {
        messages: (detail.value?.alarms ?? []).map(alarm => ({ ...alarm, severity: 'emergency' })),
        events: detail.value?.events ?? [],
        actions: detail.value?.actions ?? [],
        changes: []
      }
    : history.value;
  const cycleStarts = new Map<unknown, IProductionJournalRecord>();
  for (const record of records) {
    const cycleId = record.details?.cycleId;
    if (cycleId && !cycleStarts.has(cycleId) && getEventType(record) === 'cycle_start')
      cycleStarts.set(cycleId, record);
  }

  const initiators = new Map(
    records.map(event => [
      event.journal + '-' + event.id,
      reportUserName(event.user) ||
        (event.userId ? '#' + event.userId : 'Система')
    ])
  );
  const messageKeys = new Set(messages.map(a => a.source + '-' + a.id));
  for (const message of messages) {
    rows.push({
      key: message.source + '-' + message.id,
      time: Date.parse(message.createdAt),
      text: [message.title, message.description?.trim()].filter(Boolean).join(' · '),
      type:
        message.severity === 'emergency'
          ? 'Авария'
          : message.severity === 'warning'
            ? 'Предупреждение'
            : 'Сообщение',
      initiator:
        message.source === 'system'
          ? 'Система'
          : initiators.get(message.source + '-' + message.id) ?? 'Не указан',
      alarm: message.severity === 'emergency'
    });
  }
  for (const event of records) {
    const key = event.journal + '-' + event.id;
    if (messageKeys.has(key)) continue;
    const type = getEventType(event);
    if (!pointReadings.value && type === 'variable_change' && event.success &&
        !event.details?.raw && !event.details?.testMode && event.details?.plcWriteVerified !== false) continue;
    const value =
      type === 'variable_change'
        ? ` · ${getNewValue(event)}`
        : '';
    rows.push({
      key: `journal-${event.id}`,
      time: Date.parse(event.createdAt),
      text: getEventDescription(event, { cycleStarts }) + value,
      alarm: event.isEmergency,
      type: getEventLabel(event),
      initiator: initiators.get(key) ?? 'Не указан'
    });
  }
  for (const event of actions) {
    rows.push({
      key: `action-${event.id}`,
      time: Date.parse(event.createdAt),
      type: 'Действие пользователя',
      text: event.action.map(item => item.text).join(' '),
      initiator:
        reportUserName(event.responsible) ||
        (event.responsibleId ? '#' + event.responsibleId : 'Система')
    });
  }
  for (const [index, change] of (pointReadings.value ? changes : []).entries()) {
    rows.push({
      key: 'reading-' + index,
      type: 'Изменение переменной',
      initiator: 'Система',
      time: Date.parse(change.at),
      text: change.name + ' · ' + change.previous + ' → ' + change.value
    });
  }

  return rows.sort((a, b) => a.time - b.time);
});

const filteredEvents = computed(() => {
  const term = eventSearch.value.trim().toLocaleLowerCase('ru');
  const from = tableFrom.value;
  const to = tableTo.value;

  return events.value.filter(event =>
    event.time >= from && event.time < to &&
    [event.type, event.text, event.initiator, sampleTime(event.time)]
      .join(' ')
      .toLocaleLowerCase('ru')
      .includes(term)
  );
});

const filteredSessions = computed(() => {
  const term = sessionSearch.value.trim().toLocaleLowerCase('ru');
  const from = tableFrom.value;
  const to = Math.min(tableTo.value, now.value + 1);

  return [...sessions.value].reverse().filter(session => {
    const start = Date.parse(session.startedAt);
    const end = session.endedAt ? Date.parse(session.endedAt) : now.value + 1;
    if (from >= to || start >= to || (start < from && end <= from))
      return false;

    return [session.name, sessionLabel(session), sessionTimes(session)]
      .join(' ')
      .toLocaleLowerCase('ru')
      .includes(term);
  });
});

const chartChangedOnly = ref(false);

// Сводка за интервал учитывает и импульсы с одинаковым начальным и конечным значением.
const visibleChartVariables = computed<ReadonlySet<number> | undefined>(() => {
  if (!chartChangedOnly.value) return undefined;

  const tracks = readingActivity.value?.variables ?? [];

  const changed = tracks.filter(
    track => track.marks.length > 0 || (track.changes ?? 0) > 0
  );

  return new Set(changed.map(track => track.id));
});

const lanes = computed(() =>
  activityLanes(
    overview.value,
    periodStart.value,
    Math.min(now.value, periodEnd.value),
    catalogue.value,
    visibleChartVariables.value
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

const periodLabel = computed((): string => {
  const sessionEnd = !selectedRange.value && selectedSession.value?.endedAt;
  const to = sessionEnd
    ? Math.min(detailTo.value, Date.parse(sessionEnd))
    : detailTo.value;

  return formatPeriod(detailFrom.value, to);
});

function formatPeriod(from: number, to: number): string {
  if (from === midnight(from) && to === midnight(to)) {
    const lastDay = dateLabel(to - 1);
    return dateLabel(from) === lastDay
      ? 'За ' + lastDay
      : 'Период с ' + dateLabel(from) + ' по ' + lastDay;
  }

  const firstDay = dateLabel(from);
  const sameDay = firstDay === dateLabel(to);
  return (
    'Период с ' +
    firstDay +
    ' ' +
    formatTime(from) +
    ' до ' +
    (sameDay ? '' : dateLabel(to) + ' ') +
    formatTime(to)
  );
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
  focusSession(null);
  cursorMode.value = includesNow.value ? 'live' : 'hover';
  eventSearch.value = '';
  sessionSearch.value = '';
  readingFilterKey.value++;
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

  return session.mode === 'auto' ? 'Автоматический' : 'Ручной';
}

function isSelectedEvent(at: number): boolean {
  return cursorMode.value === 'pinned' && at === cursor.value;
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

function loadOverview(reset: boolean): Promise<void> {
  if (reset || !overviewRequest) overviewLoad = fetchOverview(reset);

  return overviewLoad;
}

async function fetchOverview(reset: boolean): Promise<void> {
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
    // Keep a complete, closed prefix. Re-read the current hour and a grace period for late commits.
    const boundary = deferredPoints.value && overview.value
      ? Math.floor((Date.now() - 60_000) / 3_600_000) * 3_600_000
      : today.value;
    const filters = { mode: 'all' as const, userId: props.userId };
    const signal = request.signal;
    let data: TimelineActivity;
    if (
      (from === undefined || from < boundary) &&
      to > boundary &&
      includesNow.value
    ) {
      const key = [from, boundary, props.userId].join('/');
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
        if (cursorMode.value === 'pinned' && cursor.value >= Date.parse(closed.startedAt) &&
          cursor.value <= Date.parse(closed.endedAt!)) {
          selectedSession.value = closed;
        } else {
          focusSession(closed);
        }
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

function loadWindow(force = false): Promise<void> {
  if (!windowRequest || windowRequest.signal.aborted) windowLoad = fetchWindow(force);

  return windowLoad;
}

async function fetchWindow(force: boolean): Promise<void> {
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
      { from, to, mode: 'all' as const, userId: props.userId },
      request.signal
    );
    if (request.signal.aborted || windowKey.value !== key) return;

    detail.value = data;
    windowError.value = false;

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
    if (windowRequest === request) {
      windowRequest = undefined;
      if (!request.signal.aborted && windowKey.value === key) loadingWindow.value = false;
    }
  }
}

watch(
  [requestedStart, rangeEnd, () => props.userId],
  (): void => {
    firstRecordedDay.value = undefined;
    historyCache = undefined;
    focusSession(initialSelection ? props.initialSession ?? null : null);
    if (initialSelection && props.initialTime !== undefined)
      seek(props.initialTime);
    initialSelection = false;
  },
  { immediate: true }
);
watch(
  [activityFrom, periodEnd, () => props.userId],
  (): void => {
    void loadOverview(true);
  },
  { immediate: true }
);

watch(
  [windowKey, () => minuteOnly.value || cursorMode.value === 'pinned'],
  (): void => {
    clearTimeout(seekTimer);
    windowRequest?.abort();
    if (!minuteOnly.value && cursorMode.value !== 'pinned') {
      detail.value = null;
      loadingWindow.value = false;
      return;
    }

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
  void loadCatalogue();
  refreshTimer = setInterval((): void => {
    if (document.hidden) return;
    now.value = Date.now();
    void refreshHistory();
    void loadCatalogue();
    const range = selectedRange.value;
    if (
      range &&
      (selectionError.value ||
        (range.from <= now.value && range.to >= now.value - 5000))
    )
      void loadSelectedActivity(true);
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
      (minuteOnly.value || cursorMode.value === 'pinned') &&
      (!detail.value ||
        windowError.value ||
        windowEnd.value >= now.value - 5_000) &&
      !loadingWindow.value
    )
      void loadWindow(true);
  }, 5000);
});

let disposed = false;

onUnmounted((): void => {
  disposed = true;
  clearInterval(refreshTimer);
  catalogueRequest?.abort();
  selectionRequest?.abort();
  clearTimeout(seekTimer);
  overviewRequest?.abort();
  windowRequest?.abort();
});
const waterfall = ref<InstanceType<typeof TimelineWaterfall> | null>(null);
const readingTable = ref<InstanceType<typeof ReportVariableReadings> | null>(
  null
);
const exportRange = computed(() => cursorMode.value === 'range' ? selectedRange.value : null);
const exportReady = computed((): boolean => {
  if (!readingTable.value || !catalogueReady.value) return false;
  if (exportRange.value) {
    return Boolean(selectedActivity.value && !selectionError.value && historyReady.value && !minuteOnly.value);
  }
  if (!overview.value || overviewError.value || (selectedRange.value && !selectedActivity.value)) return false;
  if (minuteOnly.value) return Boolean(detail.value && !windowError.value && !detail.value.extraEvents);

  return historyReady.value && (cursorMode.value !== 'pinned' ||
    Boolean(detail.value && !windowError.value && loadedUntil.value > cursor.value));
});

async function exportTimeline(
  type: 'excel' | 'print',
  userLabel: string,
  signal: AbortSignal
): Promise<void> {
  const range = exportRange.value;
  const selected = selectedRange.value;
  const sessionId = selectedSession.value?.id;
  const pinnedTime = (): number | null => cursorMode.value === 'pinned' ? cursor.value : null;
  const at = pinnedTime();
  const cancelled = (): boolean => disposed || signal.aborted || selected !== selectedRange.value ||
    sessionId !== selectedSession.value?.id || at !== pinnedTime();
  const minuteReport = minuteOnly.value || at !== null;

  if (!exportReady.value || range) {
    await Promise.all([
      loadCatalogue(),
      !range && (!overview.value || overviewError.value) ? loadOverview(false) : undefined,
      selected ? loadSelectedActivity() : undefined
    ]);
    if (cancelled()) return;

    if (!minuteOnly.value && (!historyReady.value || range || (at !== null && loadedUntil.value <= at))) {
      await refreshHistory();
      if (cancelled()) return;
    }
    if (minuteOnly.value && (range || !minuteReport))
      throw new Error('Сервер не поддерживает выгрузку истории за интервал.');
    if (!range && (minuteOnly.value || at !== null) && (!detail.value || windowError.value)) {
      clearTimeout(seekTimer);
      await loadWindow();
      if (cancelled()) return;
    }
  }

  await nextTick();
  if (cancelled()) return;
  if (!exportReady.value || !readingTable.value)
    throw new Error('Не удалось загрузить весь отчёт. Повторите выгрузку.');
  const from = tableFrom.value;
  const to = tableTo.value;
  const activity = selectedActivity.value ?? overview.value;
  const runs = (activity?.runs ?? []).filter(
    run =>
      Date.parse(run.startedAt) < to &&
      (!run.endedAt || Date.parse(run.endedAt) > from || Date.parse(run.startedAt) >= from)
  );

  const report: ReportDocument = {
    title: 'Отчёты · График',
    description: [
      periodLabel.value,
      userLabel,
      ...(minuteOnly.value ? ['События и показания доступны только за минуту: ' + sampleTime(windowStart.value)] : []),
      ...(cursorMode.value === 'pinned'
        ? ['На момент ' + sampleTime(cursor.value)]
        : [])
    ],
    chartImages: type === 'print'
      ? waterfall.value?.printImages(range ?? undefined, range
        ? activityLanes(
            activity,
            from,
            Math.min(to, now.value),
            catalogue.value,
            visibleChartVariables.value
          )
        : undefined)
      : undefined,
    sections: [
      {
        name: 'Рабочие режимы',
        columns: [
          'Пользователь',
          'Тип сеанса',
          'Начало сеанса',
          'Конец сеанса'
        ],
        rows: filteredSessions.value.map(s => [
          s.name,
          sessionLabel(s),
          sampleTime(Date.parse(s.startedAt)),
          s.endedAt ? sampleTime(Date.parse(s.endedAt)) : 'Активен'
        ])
      },
      {
        name: 'Циклы',
        columns: ['Название цикла', 'Начало', 'Конец'],
        rows: runs.map(run => [
          run.cycleName,
          sampleTime(Date.parse(run.startedAt)),
          run.endedAt ? sampleTime(Date.parse(run.endedAt)) : ''
        ])
      },
      {
        name: eventsTitle.value,
        columns: ['Дата и время', 'Тип', 'Событие', 'Инициатор'],
        rows: filteredEvents.value.map(event => [
          sampleTime(event.time),
          event.type,
          event.text,
          event.initiator
        ])
      },
      await readingTable.value.completeSection()
    ]
  };

  if (cancelled() || signal.aborted) return;
  if (type === 'print') await printReport(report);
  else await downloadReport(report, 'отчёт-график-' + dateLabel(from));
}

defineExpose({ exportTimeline });
</script>

<style scoped>
.timeline__alarm-event {
  color: #a52032;
}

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
.timeline__heading,
.timeline__legend,
.timeline__clock {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  text-align: end;
}
.timeline__heading {
  gap: 2px 8px;
}
.timeline__legend {
  gap: 6px;
}
.timeline__clock {
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
  gap: 2px;
  width: 19rem;
  max-width: 100%;
  min-height: calc(2.5em + 2px);
  line-height: 1.25;
  font-size: 14px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.timeline__chart {
  display: grid;
  flex: none;
  gap: 6px;
  min-width: 0;
}
.timeline__chart-filter {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: 6px;
  font-size: 14px;
  cursor: pointer;
}
.timeline__details {
  display: grid;
  flex: 1 0 230px;
  min-height: 0;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr) minmax(0, 1.4fr);
  grid-auto-rows: auto minmax(160px, 1fr);
  gap: 12px;
}
.timeline__details > .timeline__section {
  display: grid;
  grid-row: span 2;
  grid-template-rows: subgrid;
  row-gap: 8px;
}
.timeline__details > .timeline__section > h2 {
  align-self: center;
}
.timeline__session-time,
.timeline__event-time {
  font-variant-numeric: tabular-nums;
}
.timeline__event-time time {
  white-space: nowrap;
}
.timeline__details :deep(th.timeline__event-time) {
  width: 7.25rem;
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
.timeline__details :deep(.timeline__table th),
.timeline__details :deep(.timeline__table td) {
  padding: 6px 8px;
  overflow-wrap: anywhere;
}
.timeline__details :deep(.head-table-row:not(.table-new-yui-kit__search) > th) {
  box-sizing: border-box;
  height: 52px;
  line-height: 18px;
  text-align: center;
  vertical-align: middle;
}
@media (max-width: 900px) {
  .timeline__details {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: auto minmax(190px, 1fr);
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
    grid-auto-rows: auto 240px;
  }
}
</style>
