<template>
  <section class="timeline" data-testid="ReportsTimeline">
    <YCard class="timeline__card timeline__overview">
      <header class="timeline__heading">
        <YCalendar
          :key="calendarKey"
          class="timeline__calendar"
          data-testid="TimelineCalendar"
          :set-date="calendarDate"
          :end-date="calendarLimit"
          @change="pickDate"
        />
        <div class="timeline__legend">
          <YBadges disabled text="Изменения" :type="BadgesTypeEnum.violet" />
          <YBadges disabled text="Действия" :type="BadgesTypeEnum.orange" />
          <YBadges disabled text="Сеансы" :type="BadgesTypeEnum.green" />
        </div>
        <time
          data-testid="ReportsTimeline-Time"
          :datetime="new Date(cursor).toISOString()"
        >
          {{ formatTime(cursor) }}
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
      </header>
      <VChart
        ref="dayChart"
        class="timeline__chart"
        role="img"
        aria-label="Суточный график"
        autoresize
        data-testid="TimelineDayChart"
        :option="dayOption"
        @zr:mousemove="seekOnChart"
        @zr:click="seekOnChart"
      />
      <YRange
        aria-label="Время в течение дня"
        :aria-valuetext="formatTime(cursor)"
        :min="0"
        :max="Math.round((endOfDay - startOfDay) / 1000) - 1"
        :step="1"
        :model-value="Math.floor((cursor - startOfDay) / 1000)"
        @unmount-change="seek(startOfDay + $event * 1000)"
      />
    </YCard>

    <div class="timeline__details" :aria-busy="loadingWindow">
      <YCard class="timeline__card timeline__readings">
        <h2>Значения переменных</h2>
        <YTableNew
          class="timeline__table"
          is-show-vertical-scroll
          @unmount-scroll="() => {}"
        >
          <template #head>
            <YHeadTableRowNew>
              <YTableTh>Переменная</YTableTh>
              <YTableTh>Значение</YTableTh>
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
      </YCard>

      <YCard class="timeline__card">
        <h2>События выбранной минуты</h2>
        <YTableNew
          class="timeline__table"
          is-show-vertical-scroll
          @unmount-scroll="() => {}"
        >
          <template #head>
            <YHeadTableRowNew>
              <YTableTh>Время</YTableTh>
              <YTableTh>Событие</YTableTh>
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
                }}<small class="timeline__context">{{
                  event.context
                }}</small></YTableTd
              >
            </YTableRowNew>
          </template>
        </YTableNew>
        <p v-if="detail?.extraEvents">
          Ещё {{ detail.extraEvents }} событий этой минуты доступно в журналах
        </p>
      </YCard>

      <YCard class="timeline__card">
        <h2>Сеансы на выбранный момент</h2>
        <YTableNew
          class="timeline__table"
          is-show-vertical-scroll
          @unmount-scroll="() => {}"
        >
          <template #head>
            <YHeadTableRowNew>
              <YTableTh>Пользователь</YTableTh>
              <YTableTh>Сеанс</YTableTh>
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
                >{{ sessionLabel(session) }} · №{{ session.id }}
                <small class="timeline__context"
                  >с {{ formatTime(Date.parse(session.startedAt)) }}</small
                >
              </YTableTd>
            </YTableRowNew>
          </template>
        </YTableNew>
      </YCard>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import {
  Badges as YBadges,
  BadgesTypeEnum,
  Button as YButton,
  ButtonTypeEnum,
  SizesEnum,
  Calendar as YCalendar,
  Range as YRange,
  Search as YSearch,
  Card as YCard,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  HeadTableRowNew as YHeadTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  type IRangeForDatePicker
} from '@pksep/yui';
import {
  reportChartOption,
  overviewSeries
} from '@/utils/report-timeline-chart';
import type { ReportMode } from '@/api/journals';
import {
  fetchTimelineOverview,
  fetchTimelineWindow,
  type TimelineOverview,
  type TimelineSession,
  type TimelineWindow
} from '@/api/reports-timeline';
import {
  getEventDescription,
  getEventResult,
  getEventType,
  getNewValue
} from '@/utils/journal-presentation';
import { replayTimeline, type DisplayReading } from '@/utils/timeline-readings';

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent]);

const props = defineProps<{
  mode: ReportMode;
  userId: string;
  fullscreen: boolean;
}>();

const emit = defineEmits<{ toggleFullscreen: [] }>();

const fullscreenLabel = computed(() =>
  props.fullscreen ? 'Выйти из полноэкранного режима' : 'На весь экран'
);

interface TimelineEvent {
  key: string;
  time: number;
  text: string;
  context: string;
}

const MINUTE = 60_000;
const clock = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit'
});
const numbers = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 6 });

function dateInput(date: Date): string {
  const pad = (value: number): string => String(value).padStart(2, '0');

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const dayChart = ref<InstanceType<typeof VChart> | null>(null);
const calendarKey = ref(0);
const now = ref(Date.now());
const today = computed(() => dateInput(new Date(now.value)));
const day = ref(today.value);
const cursor = ref(now.value);
const following = ref(true);
const search = ref('');
const eventSearch = ref('');
const sessionSearch = ref('');
const overview = shallowRef<TimelineOverview | null>(null);
const detail = shallowRef<TimelineWindow | null>(null);
const loadingWindow = ref(false);

const cache = new Map<string, TimelineWindow>();
let overviewRequest: AbortController | undefined;
let windowRequest: AbortController | undefined;
let seekTimer: ReturnType<typeof setTimeout> | undefined;
let refreshTimer: ReturnType<typeof setInterval> | undefined;

const startOfDay = computed(() => Date.parse(day.value + 'T00:00:00'));
const endOfDay = computed(() => {
  const date = new Date(startOfDay.value);
  date.setDate(date.getDate() + 1);

  return date.getTime();
});
const windowStart = computed(() => Math.floor(cursor.value / MINUTE) * MINUTE);
const windowEnd = computed(() => windowStart.value + MINUTE);
const windowKey = computed(
  () => `${windowStart.value}/${props.mode}/${props.userId}`
);
const calendarDate = computed(() => new Date(startOfDay.value));
const calendarLimit = computed(() => new Date(today.value + 'T23:59:59'));

const sessions = computed(() => overview.value?.sessions ?? []);
const activeSessions = computed(() =>
  sessions.value.filter(
    session =>
      Date.parse(session.startedAt) <= cursor.value &&
      (session.endedAt
        ? Date.parse(session.endedAt) > cursor.value
        : cursor.value <= now.value)
  )
);
const readings = computed(() =>
  detail.value ? replayTimeline(detail.value, cursor.value) : []
);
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
    .filter(reading => reading.name.toLocaleLowerCase('ru').includes(term))
    .sort((a, b) => a.name.localeCompare(b.name, 'ru', { numeric: true }));
});

const events = computed(() => {
  const rows: TimelineEvent[] = [];
  for (const event of detail.value?.events ?? []) {
    const user =
      event.user?.login ||
      event.user?.initial ||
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
      context:
        event.responsible?.login || event.responsible?.initial || 'Система'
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
          context: `${session.name} · ${sessionLabel(session)} · №${session.id}`
        });
      }
    }
  }

  return rows.sort((a, b) => a.time - b.time);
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

  return activeSessions.value.filter(session =>
    [
      session.name,
      sessionLabel(session),
      '№' + session.id,
      formatTime(Date.parse(session.startedAt))
    ]
      .join(' ')
      .toLocaleLowerCase('ru')
      .includes(term)
  );
});

const daySeries = computed(() =>
  overviewSeries(
    overview.value,
    startOfDay.value,
    Math.min(now.value, endOfDay.value)
  )
);
const dayOption = computed(() =>
  reportChartOption(
    startOfDay.value,
    endOfDay.value,
    cursor.value,
    (at: number): string =>
      at === endOfDay.value ? '24:00' : formatTime(at).slice(0, 5),
    daySeries.value
  )
);

function pickDate(value: Date | IRangeForDatePicker | null): void {
  if (value instanceof Date && dateInput(value) <= today.value) {
    day.value = dateInput(value);
  } else {
    calendarKey.value++;
  }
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
  if (reading.value === null) return '';
  if (reading.unit === 'flag') return reading.value ? 'Вкл.' : 'Выкл.';

  return numbers.format(reading.value) + (reading.unit === 'tons' ? ' т' : '');
}

function seek(time: number): void {
  following.value = false;
  cursor.value = Math.max(startOfDay.value, Math.min(endOfDay.value - 1, time));
}

function seekOnChart(event: { offsetX: number; offsetY: number }): void {
  const chart = dayChart.value;
  if (!chart?.containPixel({ gridIndex: 0 }, [event.offsetX, event.offsetY]))
    return;

  const time = chart.convertFromPixel({ xAxisIndex: 0 }, event.offsetX);
  if (typeof time === 'number' && Number.isFinite(time)) seek(Math.round(time));
}

async function loadOverview(reset: boolean): Promise<void> {
  overviewRequest?.abort();
  if (reset) overview.value = null;
  const request = new AbortController();
  overviewRequest = request;

  try {
    const data = await fetchTimelineOverview(
      {
        from: startOfDay.value,
        to: endOfDay.value,
        mode: props.mode,
        userId: props.userId
      },
      request.signal
    );
    if (!request.signal.aborted) overview.value = data;
  } catch (error) {
    if (!request.signal.aborted)
      console.warn('Ошибка запроса суточного отчёта', error);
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
    if (to < Date.now() - 5_000) {
      if (cache.size >= 32) {
        const oldest = cache.keys().next().value;
        if (oldest !== undefined) cache.delete(oldest);
      }
      cache.set(key, data);
    }
  } catch (error) {
    if (!request.signal.aborted)
      console.warn('Ошибка запроса событий и показаний', error);
  } finally {
    if (!request.signal.aborted && windowKey.value === key)
      loadingWindow.value = false;
  }
}

watch(day, (value, previous): void => {
  if (!value || value > today.value) {
    day.value = previous;
    return;
  }

  following.value = value === today.value;
  cursor.value = following.value ? now.value : startOfDay.value;
});

watch(
  [day, () => props.mode, () => props.userId],
  (): void => {
    if (Number.isFinite(startOfDay.value)) void loadOverview(true);
  },
  { immediate: true }
);

watch(
  windowKey,
  (): void => {
    clearTimeout(seekTimer);
    windowRequest?.abort();
    detail.value = cache.get(windowKey.value) ?? null;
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
    if (following.value) {
      day.value = today.value;
      cursor.value = now.value;
    }
    if (!overviewRequest && (day.value === today.value || !overview.value))
      void loadOverview(false);
    if (
      (!detail.value || windowEnd.value >= now.value - 5_000) &&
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
.timeline__card {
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
.timeline__legend {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.timeline__heading time {
  margin-inline-start: auto;
  font-size: 18px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.timeline__calendar :deep(.date-picker-yui-kit__header-btn) {
  box-sizing: border-box;
  height: var(--reports-calendar-height);
  padding: var(--header-padding, 10px);
}
.timeline__fullscreen {
  width: 40px;
  padding: 0;
}
.timeline__legend {
  gap: 6px;
}
.timeline__overview {
  flex: 3 0 210px;
}
.timeline__details {
  display: grid;
  flex: 2 0 230px;
  min-height: 0;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.timeline__card {
  align-items: stretch;
  padding: 12px;
}
.timeline__card h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color);
}
.timeline__card p {
  margin: 0;
  color: var(--text-neutral-color);
}
.timeline__chart {
  width: 100%;
  flex: 1;
  min-height: 120px;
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
  .timeline__overview {
    flex: none;
  }
  .timeline__chart {
    flex: none;
    height: 24dvh;
  }
  .timeline__details {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
