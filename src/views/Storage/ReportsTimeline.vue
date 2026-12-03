<template>
  <section ref="panel" class="timeline" data-testid="ReportsTimeline">
    <header class="timeline__toolbar">
      <div class="timeline__date">
        <button type="button" aria-label="Предыдущий день" @click="moveDay(-1)">
          ‹
        </button>
        <input
          v-model="day"
          type="date"
          aria-label="Дата графика"
          :max="today"
        />
        <button
          type="button"
          aria-label="Следующий день"
          :disabled="day >= today"
          @click="moveDay(1)"
        >
          ›
        </button>
        <button type="button" @click="jumpToNow">Сейчас</button>
      </div>
      <time
        class="timeline__clock"
        data-testid="ReportsTimeline-Time"
        :datetime="new Date(cursor).toISOString()"
      >
        {{ formatTime(cursor) }}
      </time>
      <button
        v-if="fullscreenAvailable"
        type="button"
        @click="toggleFullscreen"
      >
        {{ fullscreen ? 'Выйти из полноэкранного режима' : 'На весь экран' }}
      </button>
    </header>

    <div
      v-if="overviewError || windowError"
      class="timeline__error"
      role="alert"
    >
      {{ overviewError || windowError }}
      <button type="button" @click="retry">Повторить</button>
    </div>

    <div class="timeline__overview">
      <div class="timeline__axis">
        <span v-for="tick in ticks" :key="tick">{{ tick }}</span>
      </div>
      <div
        class="timeline__lanes"
        @pointerdown="startScrubbing"
        @pointermove="scrub"
        @lostpointercapture="releaseScrubbing"
      >
        <div class="timeline__lane">
          <span>Переменные</span>
          <div ref="dayTrack" class="timeline__track">
            <div
              v-for="bucket in variableBuckets"
              :key="bucket.bucket"
              class="timeline__bar timeline__bar_variables"
              :style="
                bucketStyle(bucket.bucket, bucket.variables, maxVariables)
              "
            />
            <div class="timeline__cursor" :style="{ left: position(cursor) }" />
          </div>
        </div>
        <div class="timeline__lane">
          <span>Действия</span>
          <div class="timeline__track">
            <div
              v-for="bucket in actionBuckets"
              :key="bucket.bucket"
              class="timeline__bar timeline__bar_actions"
              :style="bucketStyle(bucket.bucket, bucket.actions, maxActions)"
            />
            <div class="timeline__cursor" :style="{ left: position(cursor) }" />
          </div>
        </div>
        <div class="timeline__lane">
          <span>Сеансы</span>
          <div class="timeline__track">
            <span
              v-for="session in sessions"
              :key="session.id"
              class="timeline__session"
              :class="'timeline__session_' + session.mode"
              :style="sessionStyle(session)"
              :title="`${session.name} · ${sessionLabel(session)}`"
            />
            <div class="timeline__cursor" :style="{ left: position(cursor) }" />
          </div>
        </div>
      </div>
      <div class="timeline__lane">
        <span>Время</span>
        <input
          type="range"
          class="timeline__range"
          aria-label="Время в течение дня"
          :aria-valuetext="formatTime(cursor)"
          :min="startOfDay"
          :max="endOfDay - 1"
          :value="cursor"
          @input="seekFromInput"
        />
      </div>
    </div>

    <div class="timeline__minute">
      <span>{{ formatTime(windowStart) }}</span>
      <div class="timeline__minute-track">
        <div class="timeline__minute-markers" aria-hidden="true">
          <span
            v-for="marker in minuteMarkers"
            :key="marker.second"
            :class="{ timeline__mark_action: marker.action }"
            :style="{ left: `${(100 * marker.second) / 60}%` }"
          />
        </div>
        <input
          type="range"
          class="timeline__range"
          aria-label="Время в выбранной минуте"
          :aria-valuetext="formatTime(cursor)"
          :min="windowStart"
          :max="windowEnd - 1"
          :value="cursor"
          @input="seekFromInput"
        />
      </div>
      <span>{{ formatTime(windowEnd) }}</span>
    </div>

    <div class="timeline__details" :aria-busy="loadingWindow">
      <section class="timeline__pane" aria-labelledby="timeline-variables">
        <div class="timeline__pane-header">
          <h2 id="timeline-variables">Значения переменных</h2>
          <input
            v-model="search"
            type="search"
            aria-label="Поиск переменной"
            placeholder="Поиск переменной"
          />
        </div>
        <div class="timeline__scroll">
          <p v-if="loadingWindow && !detail" class="timeline__empty">
            Загрузка значений…
          </p>
          <template v-else>
            <p v-if="readings.length && !hasReadings" class="timeline__empty">
              На это время показания отсутствуют
            </p>
            <table v-if="filteredReadings.length" class="timeline__values">
              <thead>
                <tr>
                  <th scope="col">Переменная</th>
                  <th scope="col">Значение</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="reading in filteredReadings"
                  :key="reading.id"
                  :class="{
                    timeline__value_changed: isSelectedSecond(reading.changedAt)
                  }"
                >
                  <td>
                    {{ reading.name }}
                    <small v-if="duplicateNames.has(reading.name)"
                      >№{{ reading.id }}</small
                    >
                  </td>
                  <td :class="{ timeline__muted: reading.value === null }">
                    {{ displayValue(reading) }}
                    <small v-if="reading.archived">архив графика</small>
                  </td>
                </tr>
              </tbody>
            </table>
            <p v-else-if="!windowError" class="timeline__empty">
              {{ search ? 'Переменные не найдены' : 'Переменных нет' }}
            </p>
          </template>
        </div>
      </section>

      <section
        class="timeline__pane timeline__pane_events"
        aria-labelledby="timeline-events"
      >
        <div class="timeline__pane-header">
          <h2 id="timeline-events">События выбранной минуты</h2>
        </div>
        <div class="timeline__scroll">
          <ul v-if="events.length" class="timeline__events">
            <li v-for="event in events" :key="event.key">
              <button
                type="button"
                class="timeline__event"
                :class="{
                  timeline__event_selected: isSelectedSecond(event.time)
                }"
                @click="seek(event.time)"
              >
                <time>{{ formatTime(event.time) }}</time>
                <span>
                  <strong>{{ event.text }}</strong>
                  <small>{{ event.context }}</small>
                </span>
              </button>
            </li>
          </ul>
          <p v-else-if="!windowError" class="timeline__empty">
            {{
              loadingWindow ? 'Загрузка событий…' : 'В эту минуту событий нет'
            }}
          </p>
          <p v-if="detail?.extraEvents" class="timeline__empty">
            Ещё {{ detail.extraEvents }} событий этой минуты доступно в журналах
          </p>

          <h3 class="timeline__subheading">Сеансы на выбранный момент</h3>
          <ul v-if="activeSessions.length" class="timeline__active">
            <li v-for="session in activeSessions" :key="session.id">
              <strong>{{ session.name }}</strong>
              <span
                >{{ sessionLabel(session) }} · №{{ session.id }} · с
                {{ formatTime(Date.parse(session.startedAt)) }}</span
              >
            </li>
          </ul>
          <p v-else-if="!overviewError" class="timeline__empty">
            Активных сеансов нет
          </p>
        </div>
      </section>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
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
const dayTrack = ref<HTMLElement | null>(null);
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
let scrubbingPointer: number | null = null;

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
const ticks = computed(() =>
  Array.from({ length: 5 }, (_, index) => {
    if (index === 4) return '24:00';
    const at =
      startOfDay.value + ((endOfDay.value - startOfDay.value) * index) / 4;

    return formatTime(at).slice(0, 5);
  })
);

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
const variableBuckets = computed(
  () => overview.value?.buckets.filter(bucket => bucket.variables) ?? []
);
const actionBuckets = computed(
  () => overview.value?.buckets.filter(bucket => bucket.actions) ?? []
);
const maxVariables = computed(() =>
  Math.max(1, ...variableBuckets.value.map(bucket => bucket.variables))
);
const maxActions = computed(() =>
  Math.max(1, ...actionBuckets.value.map(bucket => bucket.actions))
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

const minuteMarkers = computed(() => {
  const seconds = new Map<number, boolean>();
  for (const frame of detail.value?.frames ?? []) {
    const second = Math.floor(
      (Date.parse(frame.recordedAt) - windowStart.value) / 1000
    );
    if (frame.changeCount && second >= 0) seconds.set(second, false);
  }
  for (const event of events.value) {
    seconds.set(Math.floor((event.time - windowStart.value) / 1000), true);
  }

  return Array.from(seconds, ([second, action]) => ({ second, action }));
});

function formatTime(time: number): string {
  return Number.isFinite(time) ? clock.format(time) : '';
}

function position(time: number): string {
  const ratio = (time - startOfDay.value) / (endOfDay.value - startOfDay.value);

  return `${Math.max(0, Math.min(1, ratio)) * 100}%`;
}

function bucketStyle(
  index: number,
  count: number,
  max: number
): Record<string, string> {
  const duration = overview.value?.bucketMs ?? 600_000;

  return {
    left: position(startOfDay.value + index * duration),
    width: `${(100 * duration) / (endOfDay.value - startOfDay.value)}%`,
    height: `${16 + 84 * Math.sqrt(count / max)}%`
  };
}

function sessionStyle(session: TimelineSession): Record<string, string> {
  const endedAt = session.endedAt ? Date.parse(session.endedAt) : now.value;

  return {
    left: position(Date.parse(session.startedAt)),
    right: `calc(100% - ${position(endedAt)})`
  };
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

function seekFromInput(event: Event): void {
  if (event.currentTarget instanceof HTMLInputElement)
    seek(event.currentTarget.valueAsNumber);
}

function startScrubbing(event: PointerEvent): void {
  if (
    event.button !== 0 ||
    !(event.target instanceof Element) ||
    !event.target.closest('.timeline__track') ||
    !(event.currentTarget instanceof HTMLElement)
  )
    return;

  event.currentTarget.setPointerCapture(event.pointerId);
  scrubbingPointer = event.pointerId;
  scrub(event);
}

function scrub(event: PointerEvent): void {
  if (event.pointerId !== scrubbingPointer || !dayTrack.value) return;

  const track = dayTrack.value.getBoundingClientRect();
  if (track.width === 0) return;
  const fraction = (event.clientX - track.left) / track.width;

  seek(
    Math.round(
      startOfDay.value + fraction * (endOfDay.value - startOfDay.value)
    )
  );
}

function releaseScrubbing(): void {
  scrubbingPointer = null;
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
.timeline {
  --timeline-border: #dce3ed;
  --timeline-muted: #54647b;
  --timeline-accent: #3657bd;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid var(--timeline-border);
  border-radius: 10px;
  background: #fff;
  color: #17243c;
}

.timeline:fullscreen {
  box-sizing: border-box;
  padding: 20px;
  border: 0;
  border-radius: 0;
}

.timeline__toolbar,
.timeline__date,
.timeline__pane-header,
.timeline__minute,
.timeline__error {
  display: flex;
  align-items: center;
  gap: 8px;
}

.timeline__toolbar,
.timeline__pane-header {
  flex-wrap: wrap;
  justify-content: space-between;
}

.timeline__toolbar button,
.timeline__date input,
.timeline__pane-header input,
.timeline__error button {
  min-height: 34px;
  padding: 4px 10px;
  border: 1px solid var(--timeline-border);
  border-radius: 6px;
  background: #fff;
  color: inherit;
  font: inherit;
  font-size: 13px;
}

.timeline button:not(:disabled) {
  cursor: pointer;
}
.timeline button:disabled {
  opacity: 0.5;
}
.timeline button:focus-visible,
.timeline input:focus-visible {
  outline: 2px solid var(--timeline-accent);
  outline-offset: 2px;
}
.timeline__clock {
  font-size: 26px;
  font-weight: 650;
}
.timeline__clock,
.timeline__axis,
.timeline__minute,
.timeline__values td:last-child,
.timeline__event time {
  font-variant-numeric: tabular-nums;
}

.timeline__overview {
  --track-label: 105px;
  padding: 10px 12px 4px;
  border: 1px solid var(--timeline-border);
  border-radius: 8px;
  background: #f8faff;
}

.timeline__axis {
  display: flex;
  justify-content: space-between;
  margin: 0 0 4px var(--track-label);
  color: var(--timeline-muted);
  font-size: 12px;
}

.timeline__lane {
  display: grid;
  grid-template-columns: var(--track-label) minmax(0, 1fr);
  align-items: center;
  min-height: 30px;
  font-size: 13px;
}

.timeline__track {
  position: relative;
  height: 24px;
  touch-action: none;
  cursor: ew-resize;
  background: repeating-linear-gradient(
      90deg,
      var(--timeline-border) 0 1px,
      transparent 1px 25%
    ),
    #eef3fb;
}

.timeline__bar {
  position: absolute;
  bottom: 0;
  min-width: 1px;
  opacity: 0.85;
}
.timeline__bar_variables {
  background: #256a99;
}
.timeline__bar_actions {
  background: #946130;
}
.timeline__session {
  position: absolute;
  height: 5px;
  min-width: 2px;
  border-radius: 2px;
  background: #6562a7;
}
.timeline__session_login {
  top: 2px;
}
.timeline__session_manual {
  top: 9px;
  background: #388371;
}
.timeline__session_auto {
  top: 16px;
  background: #416ebe;
}
.timeline__cursor {
  position: absolute;
  inset-block: 0;
  width: 2px;
  background: #182c6f;
  pointer-events: none;
}

.timeline__range {
  width: 100%;
  margin: 0;
  accent-color: var(--timeline-accent);
  cursor: ew-resize;
}

.timeline__minute {
  color: var(--timeline-muted);
  font-size: 12px;
}

.timeline__minute-track {
  position: relative;
  flex: 1;
  min-width: 0;
}

.timeline__minute-markers {
  position: relative;
  height: 5px;
  margin-inline: 7px;
}

.timeline__minute-markers span {
  position: absolute;
  width: 3px;
  height: 5px;
  border-radius: 2px;
  background: #256a99;
}

.timeline__minute-markers .timeline__mark_action {
  background: #946130;
}

.timeline__details {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 12px;
  flex: 1;
  min-height: 0;
}

.timeline__pane {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border: 1px solid var(--timeline-border);
  border-radius: 8px;
  overflow: hidden;
}

.timeline__pane-header {
  min-height: 52px;
  padding: 6px 12px;
  border-bottom: 1px solid var(--timeline-border);
}
.timeline__pane h2,
.timeline__subheading {
  margin: 0;
  font-size: 14px;
  font-weight: 650;
}
.timeline__pane-header input {
  max-width: 100%;
}
.timeline__scroll {
  min-height: 0;
  overflow: auto;
}
.timeline__values {
  width: 100%;
  border-spacing: 0;
  text-align: left;
  font-size: 13px;
}
.timeline__values th,
.timeline__values td {
  padding: 8px 12px;
  border-bottom: 1px solid #edf0f5;
  overflow-wrap: anywhere;
}
.timeline__values th {
  position: sticky;
  top: 0;
  background: #f8faff;
}
.timeline__values th:last-child {
  width: 38%;
}
.timeline__value_changed {
  background: #e4f4ed;
}
.timeline__empty,
.timeline__muted {
  color: var(--timeline-muted);
}
.timeline__empty {
  margin: 0;
  padding: 12px;
  font-size: 13px;
}
.timeline__values small {
  display: block;
  color: var(--timeline-muted);
}
.timeline__events,
.timeline__active {
  margin: 0;
  padding: 0;
  list-style: none;
}
.timeline__event {
  display: grid;
  grid-template-columns: 68px minmax(0, 1fr);
  align-items: start;
  gap: 8px;
  width: 100%;
  height: auto;
  min-height: 48px;
  padding: 8px 12px;
  border: 0;
  border-bottom: 1px solid #edf0f5;
  background: #fff;
  color: inherit;
  text-align: left;
  font: inherit;
  font-size: 13px;
  line-height: 1.35;
}
.timeline__event_selected,
.timeline__event:hover {
  background: #edf2ff;
}
.timeline__event small,
.timeline__active span {
  display: block;
  margin-top: 3px;
  color: var(--timeline-muted);
}
.timeline__subheading {
  padding: 10px 12px;
  background: #f8faff;
  border-block: 1px solid #edf0f5;
}
.timeline__active li {
  padding: 8px 12px;
  border-bottom: 1px solid #edf0f5;
  font-size: 13px;
}
.timeline__error {
  color: #8f2929;
  font-size: 13px;
}

@media (max-width: 720px), (max-height: 650px) {
  .timeline {
    min-height: 625px;
  }
  .timeline:fullscreen {
    overflow: auto;
  }
  .timeline__details {
    min-height: 310px;
  }
}

@media (max-width: 580px) {
  .timeline {
    padding: 10px;
  }
  .timeline__overview {
    --track-label: 88px;
  }
  .timeline__details {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: 270px 290px;
  }
}
</style>
