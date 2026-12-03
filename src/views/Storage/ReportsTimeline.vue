<template>
  <section ref="panel" class="timeline" data-testid="ReportsTimeline">
    <header class="timeline__toolbar">
      <YButton
        :type="ButtonTypeEnum.outline"
        :size="SizesEnum.small"
        aria-label="Предыдущий день"
        @click="moveDay(-1)"
        >Предыдущий день</YButton
      >
      <YCalendar
        :key="calendarKey"
        data-testid="TimelineCalendar"
        :set-date="calendarDate"
        :end-date="calendarLimit"
        @change="pickDate"
      />
      <YButton
        :type="ButtonTypeEnum.outline"
        :size="SizesEnum.small"
        aria-label="Следующий день"
        :disabled="day >= today"
        @click="moveDay(1)"
        >Следующий день</YButton
      >
      <YButton
        :type="ButtonTypeEnum.outline"
        :size="SizesEnum.small"
        @click="jumpToNow"
        >Сейчас</YButton
      >
      <time
        data-testid="ReportsTimeline-Time"
        :datetime="new Date(cursor).toISOString()"
        >{{ formatTime(cursor) }}</time
      >
      <YButton
        v-if="fullscreenAvailable"
        :type="ButtonTypeEnum.outline"
        :size="SizesEnum.small"
        @click="toggleFullscreen"
      >
        {{ fullscreen ? 'Выйти из полноэкранного режима' : 'На весь экран' }}
      </YButton>
    </header>

    <div
      v-if="overviewError || windowError"
      class="timeline__toolbar"
      role="alert"
    >
      {{ overviewError || windowError }}
      <YButton
        :type="ButtonTypeEnum.outline"
        :size="SizesEnum.small"
        @click="retry"
        >Повторить</YButton
      >
    </div>

    <div class="timeline__plots">
      <YCard class="timeline__card">
        <header class="timeline__heading">
          <h2>Активность за сутки</h2>
          <div class="timeline__legend">
            <YBadges disabled text="Изменения" :type="BadgesTypeEnum.violet" />
            <YBadges disabled text="Действия" :type="BadgesTypeEnum.orange" />
            <YBadges disabled text="Сеансы" :type="BadgesTypeEnum.green" />
          </div>
        </header>
        <VChart
          ref="dayChart"
          class="timeline__chart"
          autoresize
          data-testid="TimelineDayChart"
          :option="dayOption"
          @zr:mousemove="seekOnChart(dayChart, $event, startOfDay, endOfDay)"
          @zr:click="seekOnChart(dayChart, $event, startOfDay, endOfDay)"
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

      <YCard class="timeline__card">
        <header class="timeline__heading">
          <h2>Показания за минуту</h2>
          <YBaseFilter
            v-model="selectedVariable"
            class="timeline__filter"
            data-testid="TimelineVariableFilter"
            title="Переменная"
            default-option="Выберите переменную"
            is-search
            :options="variableOptions"
          />
        </header>
        <VChart
          ref="minuteChart"
          class="timeline__chart"
          autoresize
          data-testid="TimelineMinuteChart"
          :option="minuteOption"
          @zr:mousemove="
            seekOnChart(minuteChart, $event, windowStart, windowEnd)
          "
          @zr:click="seekOnChart(minuteChart, $event, windowStart, windowEnd)"
        />
        <YRange
          aria-label="Время в выбранной минуте"
          :aria-valuetext="formatTime(cursor)"
          :min="0"
          :max="59"
          :step="1"
          :model-value="Math.floor((cursor - windowStart) / 1000)"
          @unmount-change="seek(windowStart + $event * 1000)"
        />
      </YCard>
    </div>

    <div class="timeline__details" :aria-busy="loadingWindow">
      <YCard class="timeline__card timeline__readings">
        <h2>Значения переменных</h2>
        <YSearch
          v-model="search"
          placeholder="Поиск переменной"
          data-testid="TimelineSearch"
        />
        <p v-if="detail && readings.length && !hasReadings">
          На это время показания отсутствуют
        </p>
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
            <YTableRowNew v-if="!filteredReadings.length"
              ><YTableTd colspan="2">
                {{
                  loadingWindow
                    ? 'Загрузка значений…'
                    : search
                      ? 'Переменные не найдены'
                      : 'Переменных нет'
                }}
              </YTableTd></YTableRowNew
            >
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
          <template #body>
            <YTableRowNew
              v-for="event in events"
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
            <YTableRowNew v-if="!events.length && !windowError"
              ><YTableTd colspan="2">
                {{
                  loadingWindow
                    ? 'Загрузка событий…'
                    : 'В эту минуту событий нет'
                }}
              </YTableTd></YTableRowNew
            >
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
          <template #body>
            <YTableRowNew v-for="session in activeSessions" :key="session.id">
              <YTableTd>{{ session.name }}</YTableTd>
              <YTableTd
                >{{ sessionLabel(session) }} · №{{ session.id }}
                <small class="timeline__context"
                  >с {{ formatTime(Date.parse(session.startedAt)) }}</small
                >
              </YTableTd>
            </YTableRowNew>
            <YTableRowNew v-if="!activeSessions.length && !overviewError"
              ><YTableTd colspan="2"
                >Активных сеансов нет</YTableTd
              ></YTableRowNew
            >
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
import type { LineSeriesOption } from 'echarts';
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
  BaseFilter as YBaseFilter,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  HeadTableRowNew as YHeadTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  type IRangeForDatePicker
} from '@pksep/yui';
import {
  reportChartOption,
  overviewSeries,
  readingSeries,
  markerSeries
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

const props = defineProps<{ mode: ReportMode; userId: string }>();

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

const panel = ref<HTMLElement | null>(null);
type ReportChart = InstanceType<typeof VChart>;

const dayChart = ref<ReportChart | null>(null);
const minuteChart = ref<ReportChart | null>(null);
const selectedVariable = ref('');
const calendarKey = ref(0);
const now = ref(Date.now());
const today = computed(() => dateInput(new Date(now.value)));
const day = ref(today.value);
const cursor = ref(now.value);
const following = ref(true);
const search = ref('');
const fullscreen = ref(false);
const fullscreenAvailable = document.fullscreenEnabled;
const overview = shallowRef<TimelineOverview | null>(null);
const detail = shallowRef<TimelineWindow | null>(null);
const overviewError = ref('');
const windowError = ref('');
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
const hasReadings = computed(() =>
  readings.value.some(reading => reading.value !== null)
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

const variableOptions = computed(() => {
  const data = detail.value;
  if (!data) return [];

  const names = new Map(
    data.variables.map(variable => [variable.id, variable.name])
  );
  for (const frame of data.frames) {
    for (const change of frame.changes) {
      if (!('removed' in change)) names.set(change.id, change.name);
    }
  }
  for (const sample of data.legacySamples) {
    if (!names.has(sample.variableId))
      names.set(sample.variableId, sample.variableName);
  }

  return [...names]
    .sort(([a], [b]) => a - b)
    .map(([id, name]) => ({ key: String(id), value: name + ' · №' + id }));
});

watch(
  variableOptions,
  options => {
    if (
      options.length &&
      !options.some(option => option.key === selectedVariable.value)
    ) {
      selectedVariable.value = options[0].key;
    }
  },
  { immediate: true }
);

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

const minuteSeries = computed((): LineSeriesOption[] => {
  const data = detail.value;
  if (!data) return [];

  const selected = variableOptions.value.find(
    option => option.key === selectedVariable.value
  );
  const series: LineSeriesOption[] = [];
  if (selected) {
    series.push(
      readingSeries(
        data,
        Number(selected.key),
        selected.value,
        windowStart.value,
        Math.min(now.value, windowEnd.value - 1)
      )
    );
  }
  const changes = data.frames
    .filter(frame => frame.changeCount > 0)
    .map(frame => Date.parse(frame.recordedAt))
    .filter(time => time >= windowStart.value);

  series.push(markerSeries('Изменение переменных', changes, 0.08, '#0f766e'));
  series.push(
    markerSeries(
      'Событие',
      events.value.map(event => event.time),
      0.18,
      '#b45309'
    )
  );

  return series;
});
const minuteOption = computed(() =>
  reportChartOption(
    windowStart.value,
    windowEnd.value,
    cursor.value,
    formatTime,
    minuteSeries.value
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
  if (reading.value === null) return 'Нет показаний';
  if (reading.unit === 'flag') return reading.value ? 'Вкл.' : 'Выкл.';

  return numbers.format(reading.value) + (reading.unit === 'tons' ? ' т' : '');
}

function seek(time: number): void {
  following.value = false;
  cursor.value = Math.max(startOfDay.value, Math.min(endOfDay.value - 1, time));
}

function seekOnChart(
  chart: ReportChart | null,
  event: { offsetX: number; offsetY: number },
  from: number,
  to: number
): void {
  const point = [event.offsetX, event.offsetY];
  if (!chart?.containPixel({ gridIndex: 0 }, point)) return;

  const time = chart.convertFromPixel({ xAxisIndex: 0 }, event.offsetX);
  if (typeof time === 'number' && Number.isFinite(time)) {
    seek(Math.max(from, Math.min(to - 1, Math.round(time))));
  }
}

function moveDay(offset: number): void {
  const date = new Date(startOfDay.value);
  date.setDate(date.getDate() + offset);
  day.value = dateInput(date);
}

function jumpToNow(): void {
  now.value = Date.now();
  following.value = true;
  day.value = today.value;
  cursor.value = now.value;
  retry();
}

async function toggleFullscreen(): Promise<void> {
  try {
    if (fullscreen.value) await document.exitFullscreen();
    else await panel.value?.requestFullscreen();
  } catch {
    fullscreen.value = false;
  }
}

function onFullscreenChange(): void {
  fullscreen.value = document.fullscreenElement === panel.value;
}

async function loadOverview(reset: boolean): Promise<void> {
  overviewRequest?.abort();
  if (reset) overview.value = null;
  const request = new AbortController();
  overviewRequest = request;
  overviewError.value = '';

  try {
    overview.value = await fetchTimelineOverview(
      {
        from: startOfDay.value,
        to: endOfDay.value,
        mode: props.mode,
        userId: props.userId
      },
      request.signal
    );
  } catch {
    if (!request.signal.aborted)
      overviewError.value = 'Не удалось загрузить активность за день';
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
  windowError.value = '';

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
  } catch {
    if (!request.signal.aborted && windowKey.value === key) {
      windowError.value = 'Не удалось загрузить показания и события минуты';
    }
  } finally {
    if (!request.signal.aborted && windowKey.value === key)
      loadingWindow.value = false;
  }
}

function retry(): void {
  clearTimeout(seekTimer);
  void loadOverview(false);
  void loadWindow(true);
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
    windowError.value = '';
    loadingWindow.value = !detail.value;
    if (!detail.value)
      seekTimer = setTimeout((): void => {
        void loadWindow();
      }, 85);
  },
  { immediate: true }
);

onMounted((): void => {
  document.addEventListener('fullscreenchange', onFullscreenChange);
  refreshTimer = setInterval((): void => {
    now.value = Date.now();
    if (following.value) {
      day.value = today.value;
      cursor.value = now.value;
    }
    if (day.value === today.value) void loadOverview(false);
    if (windowEnd.value >= now.value - 5_000 && !loadingWindow.value)
      void loadWindow(true);
  }, 5000);
});

onUnmounted((): void => {
  document.removeEventListener('fullscreenchange', onFullscreenChange);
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
.timeline:fullscreen {
  padding: 16px;
  background: var(--white, #fff);
}
.timeline__toolbar,
.timeline__heading,
.timeline__legend {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.timeline__toolbar time {
  margin-inline-start: auto;
  font-size: 18px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.timeline__heading {
  justify-content: space-between;
  min-height: 48px;
}
.timeline__legend {
  gap: 6px;
}
.timeline__filter {
  width: fit-content;
  max-width: 100%;
}
.timeline__plots,
.timeline__details {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.timeline__plots {
  flex: none;
}
.timeline__details {
  flex: 1;
  min-height: 250px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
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
  height: clamp(140px, 20vh, 250px);
  margin-top: auto;
}
.timeline__table {
  flex: 1;
  min-height: 0;
}
.timeline__table :deep(th),
.timeline__table :deep(td) {
  padding: 6px 8px;
  text-align: left;
  overflow-wrap: anywhere;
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
  .timeline__plots,
  .timeline__details {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
