<template>
  <BasePage class="monitor viewport-table-page" data-testid="MonitoringPage">
    <template #title>
      <span>Мониторинг</span>
      <YButton
        v-if="history"
        data-testid="Monitor-Now"
        :size="SizesEnum.small"
        @click="followNow"
      >
        Сейчас
      </YButton>
    </template>

    <div
      class="monitor__live"
      :data-testid="history ? 'Monitor-Archive' : 'LiveMonitor'"
    >
      <header class="monitor__summary">
        <div class="monitor__calendar" :data-date="archive.date">
          <span>Дата и время</span>
          <div class="monitor__controls">
            <YCalendar
              is-range
              class="monitor__date"
              data-testid="Monitor-Calendar"
              :range="dates"
              @change="changeDates"
            />
            <strong class="monitor__time" data-testid="Monitor-Time">
              {{ history ? archiveTime : messageTime.format(live.now) }}
            </strong>
          </div>
        </div>
        <div>
          <span>Инициалы</span>
          <strong>{{ employee }}</strong>
        </div>
        <div>
          <span>Режим</span>
          <strong>{{ modeLabel }}</strong>
        </div>
        <div
          v-if="panel?.mode === 'auto' || (history && archive.cycles)"
          class="monitor__cycle"
        >
          <span>Цикл</span>
          <strong>{{
            (history ? archive.cycles : panel?.cycle?.name) || '–'
          }}</strong>
        </div>
        <YButton
          v-if="history ? archive.failed : live.failed"
          :size="SizesEnum.small"
          @click="history ? archive.retry() : live.retry()"
          >Повторить</YButton
        >
        <div
          v-else-if="!history && live.panels.length > 1"
          class="monitor__sessions"
        >
          <button
            v-for="session in live.panels"
            :key="session.id"
            type="button"
            :aria-pressed="session.id === panel?.id"
            @click="sessionId = session.id"
          >
            {{ session.mode && modes[session.mode] }} ·
            {{ employeeLabel(session.employee) }}
          </button>
        </div>
        <div class="monitor__seek" role="group" aria-label="Перемотка">
          <YButton
            v-for="button in shifts"
            :key="button.seconds"
            :type="ButtonTypeEnum.outline"
            :size="SizesEnum.small"
            :title="button.title"
            :aria-label="button.title"
            @click="archive.shift(button.seconds)"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <g
                :transform="
                  button.seconds > 0 ? 'rotate(180 10 10)' : undefined
                "
              >
                <path
                  :d="
                    button.minute
                      ? 'M9 5l-5 5 5 5 M16 5l-5 5 5 5'
                      : 'M13 5l-5 5 5 5'
                  "
                />
              </g>
            </svg>
          </YButton>
        </div>
      </header>

      <MonitorTimeRange
        :current="!history"
        :day="archive.day"
        :selection="history ? archive.selection : currentPoint"
        @select="archive.selectRange"
        @shift="archive.shift"
      />
      <div
        class="monitor__columns"
        data-testid="Monitor-Tables"
        :aria-busy="history && (archive.busy || archive.loadingVariables)"
      >
        <section
          class="monitor__panel monitor__messages"
          data-testid="Monitor-Messages"
        >
          <div class="monitor__heading">
            <h2>Сообщения</h2>
            <span v-if="ready" class="monitor__count">{{
              history ? archive.messageCount : live.count
            }}</span>
            <div
              v-if="
                history && (archive.messagePage > 1 || archive.moreMessages)
              "
              class="monitor__pages"
            >
              <YButton
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                :disabled="archive.busy || archive.messagePage <= 1"
                @click="archive.changePage('messages', archive.messagePage - 1)"
              >
                Новее
              </YButton>
              <YButton
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                :disabled="archive.busy || !archive.moreMessages"
                @click="archive.changePage('messages', archive.messagePage + 1)"
              >
                Ранее
              </YButton>
            </div>
            <div
              v-else-if="!history && (live.offset || live.canGoBack)"
              class="monitor__pages"
            >
              <YButton
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                :disabled="!live.offset"
                @click="live.newer"
              >
                Новее
              </YButton>
              <YButton
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                :disabled="!live.canGoBack"
                @click="live.earlier"
              >
                Ранее
              </YButton>
            </div>
          </div>
          <div ref="messageList" class="monitor__wrapper">
            <YTableNew
              :key="periodKey + (history ? archive.messagePage : live.offset)"
              class="monitor__scroll"
              aria-label="Сообщения"
              is-show-vertical-scroll
            >
              <template #head>
                <YHeadTableRowNew>
                  <YTableTh scope="col" class="monitor__when">Время</YTableTh>
                  <YTableTh scope="col">Тип</YTableTh>
                  <YTableTh scope="col">Источник</YTableTh>
                </YHeadTableRowNew>
              </template>
              <template #body>
                <YTableRowNew
                  v-for="row in history ? archive.messages : live.messages"
                  :key="row.source + row.id"
                  :aria-current="
                    row === archive.highlightedMessage || undefined
                  "
                >
                  <YTableTd class="monitor__when">
                    <time :datetime="row.createdAt">
                      {{ messageDate.format(new Date(row.createdAt)) }}
                      <br />
                      {{ messageTime.format(new Date(row.createdAt)) }}
                    </time>
                  </YTableTd>
                  <YTableTd>
                    <span :data-status="row.severity">{{
                      row.severity === 'error'
                        ? 'Ошибка'
                        : severityLabels[row.severity]
                    }}</span>
                  </YTableTd>
                  <YTableTd>
                    {{
                      row.source === 'system'
                        ? 'Система'
                        : row.source === 'client'
                          ? 'Приложение'
                          : modes[row.source] + ' режим'
                    }}
                  </YTableTd>
                  <YTableTd aria-label="Заголовок" class="monitor__subject">
                    {{ row.title }}
                  </YTableTd>
                  <YTableTd aria-label="Описание" class="monitor__description">
                    {{
                      row.source === 'system' || row.source === 'client'
                        ? row.description
                        : describeJournalError(row.description, row.title)
                    }}
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>
          </div>
        </section>

        <section
          v-for="list in lists"
          :key="list.kind"
          class="monitor__panel monitor__journal"
          lang="ru"
          :data-testid="
            list.kind === 'events' ? 'Monitor-Events' : 'Monitor-Actions'
          "
        >
          <div class="monitor__heading">
            <h2>{{ list.title }}</h2>
            <span v-if="ready" class="monitor__count">{{ list.count }}</span>
            <div v-if="list.page > 1 || list.more" class="monitor__pages">
              <YButton
                v-for="delta in [-1, 1]"
                :key="delta"
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                :disabled="
                  (history && archive.busy) ||
                  (delta < 0 ? list.page === 1 : !list.more)
                "
                @click="
                  history
                    ? archive.changePage(list.kind, list.page + delta)
                    : live[list.kind].change(delta)
                "
                >{{ delta < 0 ? 'Новее' : 'Ранее' }}</YButton
              >
            </div>
          </div>
          <YTableNew
            :key="periodKey + list.page"
            class="monitor__scroll"
            :aria-label="list.title"
            is-show-vertical-scroll
          >
            <template #head>
              <YHeadTableRowNew>
                <YTableTh scope="col" class="monitor__when">Время</YTableTh>
                <YTableTh scope="col" class="monitor__initials"
                  >Инициалы</YTableTh
                >
                <YTableTh scope="col">{{
                  list.kind === 'events' ? 'Событие' : 'Действие'
                }}</YTableTh>
              </YHeadTableRowNew>
            </template>
            <template #body>
              <YTableRowNew v-for="row in list.rows" :key="row.key">
                <YTableTd class="monitor__when">
                  <time v-if="row.at" :datetime="row.at">
                    {{ messageDate.format(new Date(row.at)) }}<br />
                    {{ messageTime.format(new Date(row.at)) }}
                  </time>
                </YTableTd>
                <YTableTd class="monitor__initials">{{
                  employeeLabel(row.employee)
                }}</YTableTd>
                <YTableTd>
                  <div
                    v-if="row.mode"
                    class="monitor__actor"
                    :title="modes[row.mode]"
                  >
                    {{ row.mode === 'auto' ? 'Авто' : modes[row.mode] }}
                  </div>
                  {{ row.name }}
                  <div v-if="row.status === 'error'" data-status="error">
                    {{ row.note || 'Ошибка выполнения' }}
                  </div>
                  <div v-for="condition in row.conditions" :key="condition">
                    {{ condition }}
                  </div>
                </YTableTd>
              </YTableRowNew>
            </template>
          </YTableNew>
        </section>

        <section
          class="monitor__panel monitor__variables"
          data-testid="Monitor-Variables"
        >
          <div class="monitor__heading">
            <h2>Переменные</h2>
            <YLoader
              v-if="
                history &&
                (archive.loadingVariables || (archive.busy && !ready))
              "
              class="monitor__loader"
              role="status"
              aria-label="Загрузка значений переменных"
            />
            <span
              v-else-if="ready && (!history || !archive.failed)"
              class="monitor__count"
              >{{ readings.length }}</span
            >
          </div>
          <YTableNew
            :key="periodKey"
            class="monitor__scroll"
            :class="{ 'monitor__with-date': history }"
            aria-label="Переменные"
            is-show-vertical-scroll
          >
            <template #head>
              <YHeadTableRowNew>
                <YTableTh scope="col" class="monitor__index">№</YTableTh>
                <YTableTh scope="col" class="monitor__name">Название</YTableTh>
                <YTableTh
                  v-if="history"
                  scope="col"
                  class="monitor__when"
                  title="Последнее изменение"
                  >Дата и время</YTableTh
                >
                <YTableTh scope="col">Было</YTableTh>
                <YTableTh scope="col">Стало</YTableTh>
                <YTableTh scope="col" class="monitor__note"
                  >Примечание</YTableTh
                >
              </YHeadTableRowNew>
            </template>
            <template #body>
              <YTableRowNew
                v-for="(row, index) in readings"
                :key="row.id"
                class="monitor__variable"
                @click="openDetails(row)"
              >
                <YTableTd class="monitor__index">{{ index + 1 }}</YTableTd>
                <YTableTd>
                  <button
                    aria-haspopup="dialog"
                    class="monitor__variable-name link"
                    type="button"
                    :aria-label="'Показания «' + row.name + '»'"
                    @click.stop="openDetails(row)"
                  >
                    {{ row.name }}
                  </button>
                  <div v-if="history && row.note" class="monitor__inline-note">
                    {{ row.note }}
                  </div>
                </YTableTd>
                <YTableTd v-if="history" class="monitor__when">
                  <time
                    v-if="row.changedAt"
                    :datetime="new Date(row.changedAt).toISOString()"
                  >
                    {{ messageDate.format(row.changedAt) }}<br />
                    {{ messageTime.format(row.changedAt) }}
                  </time>
                  <span v-else-if="row.current != null">Без изменений</span>
                </YTableTd>
                <YTableTd class="monitor__number">
                  {{ value(row.previous ?? row.current, row.unit) }}
                </YTableTd>
                <YTableTd class="monitor__number">
                  {{ value(row.current ?? row.previous, row.unit) }}
                </YTableTd>
                <YTableTd class="monitor__note">{{ row.note }}</YTableTd>
              </YTableRowNew>
            </template>
          </YTableNew>
        </section>
      </div>
    </div>
    <ReadingDetails
      v-if="selected && (!history || archive.series)"
      :format="formatSelected"
      :initial="points[0]?.previous ?? null"
      :summary="selectedValues"
      :name="selected.name"
      :period="period"
      :points="points"
      :source="points"
      :unit="selected.unit"
      @close="closeDetails"
    />
  </BasePage>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch, reactive } from 'vue';
import { sampleTime, type DisplayReadingPoint } from '@/utils/report-series';
import {
  Button as YButton,
  Loader as YLoader,
  ButtonTypeEnum,
  Calendar as YCalendar,
  type IRangeForDatePicker,
  TableNew as YTableNew,
  HeadTableRowNew as YHeadTableRowNew,
  TableRowNew as YTableRowNew,
  SizesEnum,
  TableTh as YTableTh,
  TableTd as YTableTd
} from '@pksep/yui';
import type { LiveAction, LiveReading, UserEvent } from '@/api/live-monitor';
import { severityLabels } from '@/api/system-messages';
import BasePage from '@/components/BasePage/BasePage.vue';
import {
  describeJournalError,
  surnameWithInitials
} from '@/utils/journal-presentation';
import MonitorTimeRange from './Monitoring/MonitorTimeRange.vue';
import { useMonitorHistory } from './Monitoring/useMonitorHistory';
import { useAuthStore } from '@/stores/auth';
import { useLiveMonitor } from './Monitoring/useLiveMonitor';

const modes = { auto: 'Автоматический', manual: 'Ручной' };

const shifts = [
  { seconds: -60, minute: true, title: 'На 1 минуту назад' },
  { seconds: -1, minute: false, title: 'На 1 секунду назад' },
  { seconds: 1, minute: false, title: 'На 1 секунду вперёд' },
  { seconds: 60, minute: true, title: 'На 1 минуту вперёд' }
];

const messageDate = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short' });
const messageTime = new Intl.DateTimeFormat('ru-RU', { timeStyle: 'medium' });
const numbers = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 6 });

function employeeLabel(name?: string): string {
  return (name ?? '')
    .split(',')
    .map(surnameWithInitials)
    .filter(Boolean)
    .join(', ');
}

function value(reading: number | null, unit: string): string {
  if (reading == null) return 'Нет данных';

  return numbers.format(reading) + (unit === 'tons' ? ' т' : '');
}

const ReadingDetails = defineAsyncComponent(
  () => import('./Storage/ReadingDetails.vue')
);
const auth = useAuthStore();
const live = useLiveMonitor();
const timeline = useMonitorHistory(() => live.now);
const history = timeline.pinned;
const archive = reactive(timeline);
const currentPoint = computed(() => {
  const from = Math.floor(live.now / 1000) * 1000;

  return { from, to: from + 1000 };
});
const sessionId = ref<number>();
const messageList = ref<HTMLElement>();
const selected = ref<LiveReading>();
const panel = computed(() =>
  history.value
    ? archive.panel
    : live.panels.find(session => session.id === sessionId.value) ??
      live.panels[0]
);

const ready = computed(() => !history.value || !!archive.panel);
const periodKey = computed(() =>
  history.value ? archive.range.from + '/' + archive.range.to + '/' : 'live/'
);
const employee = computed(() => {
  const active = employeeLabel(panel.value?.employee);
  if (active) return active;
  if (history.value) return ready.value ? 'Нет сеанса' : '';

  return employeeLabel(auth.getAuth?.initial) || auth.getAuth?.login || '';
});

const readings = computed((): LiveReading[] => {
  const selectedPanel = panel.value;
  if (history.value) return selectedPanel?.variables ?? [];
  if (live.variables) return live.variables;

  // Совместимость с сервером, который ещё отдаёт входы и выходы отдельно.
  const rows = [
    ...(selectedPanel?.inputs ?? []),
    ...(selectedPanel?.outputs ?? [])
  ];

  return [...new Map(rows.map(item => [item.id, item])).values()].sort(
    (a, b) => (b.changedAt ?? 0) - (a.changedAt ?? 0)
  );
});

type JournalRow = Partial<LiveAction> & Pick<UserEvent, 'key' | 'name'>;

const lists = computed(() => {
  const actions: readonly JournalRow[] = history.value
    ? panel.value?.actions ?? []
    : live.actions.count
      ? live.actions.visible
      : panel.value?.actions.filter(row => row.status !== 'idle') ?? [];
  const events: readonly JournalRow[] = history.value
    ? archive.events
    : live.events.visible;

  return [
    {
      kind: 'events',
      title: 'События',
      rows: events,
      count: history.value ? archive.eventCount : live.events.count,
      page: history.value ? archive.eventPage : live.events.page,
      more: history.value ? archive.moreEvents : live.events.more
    },
    {
      kind: 'actions',
      title: 'Действия',
      rows: actions,
      count: history.value
        ? archive.actionCount
        : live.actions.count || actions.length,
      page: history.value ? archive.actionPage : live.actions.page,
      more: history.value ? archive.moreActions : live.actions.more
    }
  ] as const;
});

const dates = computed((): IRangeForDatePicker => {
  const range = archive.selection ?? archive.day;

  return { start: new Date(range.from), end: new Date(range.to - 1) };
});

const modeLabel = computed(() => {
  if (history.value) {
    if (!ready.value) return '';

    return (
      archive.modes.map(mode => modes[mode]).join(', ') || 'Без управления'
    );
  }

  return panel.value?.mode ? modes[panel.value.mode] : 'Мониторинг';
});

const archiveTime = computed(() => {
  const { from, to } = archive.range;
  const multi = archive.day.to - archive.day.from > 25 * 3600000;
  const start =
    (multi ? messageDate.format(from) + ' ' : '') + messageTime.format(from);
  if (to - from === 1000) return start;

  if (multi && !archive.selection) return '00:00:00 – 24:00:00';

  if (multi)
    return (
      start + ' – ' + messageDate.format(to) + ' ' + messageTime.format(to)
    );

  return (
    start +
    ' – ' +
    (to === archive.day.to ? '24:00:00' : messageTime.format(to))
  );
});

function followNow(): void {
  live.showLatest();
  archive.followNow();
}

function changeDates(range: IRangeForDatePicker | null): void {
  if (!range?.start) return followNow();

  archive.selectDates(range.start, range.end ?? range.start);
}

const points = computed<DisplayReadingPoint[]>(() => {
  if (history.value) return archive.series ?? [];

  const id = selected.value?.id;
  if (id === undefined) return [];

  return live.series?.id === id ? live.series.points : [];
});

const selectedValues = computed(() => {
  const row = readings.value.find(item => item.id === selected.value?.id);
  if (!row) return undefined;

  return {
    previous: value(row.previous ?? row.current, row.unit),
    current: value(row.current ?? row.previous, row.unit)
  };
});

const period = computed(() => {
  if (history.value) return archiveTime.value;

  const first = points.value[0];
  const last = points.value.at(-1);
  return first && last && first.at !== last.at
    ? sampleTime(first.at) + ' – ' + sampleTime(last.at)
    : sampleTime(first?.at ?? live.now);
});

function formatSelected(reading: number): string {
  return value(reading, selected.value?.unit ?? 'number');
}

function openDetails(row: LiveReading): void {
  selected.value = row;
  if (history.value) archive.selectVariable(row);
  else live.selectVariable(row.id);
}

function closeDetails(): void {
  selected.value = undefined;
  live.selectVariable();
  archive.selectVariable();
}

watch(history, closeDetails);

watch(
  timeline.highlightedMessage,
  message => {
    if (!message) return;

    const row = messageList.value?.querySelector('tr[aria-current="true"]');
    if (!row) return;

    row.scrollIntoView({ block: 'center', inline: 'nearest' });
    timeline.confirmMessageShown(message);
  },
  { flush: 'post' }
);

watch(panel, (current, previous) => {
  const row = selected.value;
  if (!row) return;

  if (
    current?.id !== previous?.id ||
    !current ||
    !readings.value.some(
      item =>
        item.id === row.id && item.name === row.name && item.unit === row.unit
    )
  ) {
    closeDetails();
  }
});
</script>

<style scoped>
.monitor__variable {
  cursor: pointer;
}
.monitor__variable:hover,
.monitor__variable:focus-within {
  background: var(--primary-hover-light-color);
}
.monitor .monitor__variable-name {
  display: block;
  height: auto;
  min-height: 25px;
  white-space: normal;
  width: 100%;
  border: none;
  padding: 0;
  background: transparent;
  font: inherit;
  text-align: left;
  overflow-wrap: anywhere;
}
.monitor :deep(.base-page__title),
.monitor__heading,
.monitor__summary,
.monitor__sessions,
.monitor__pages {
  display: flex;
  align-items: center;
  gap: 10px;
}
.monitor :deep(.base-page__title) {
  justify-content: space-between;
  min-height: 56px;
  padding: 8px 0;
  flex: none;
}
.monitor__live,
.monitor__panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}
.monitor__live {
  flex: 1;
  gap: 14px;
  padding-bottom: 12px;
}
.monitor__summary {
  flex-wrap: wrap;
  gap: 8px 32px;
}
.monitor__summary > div:not(.monitor__sessions, .monitor__seek) {
  display: grid;
  gap: 3px;
  overflow-wrap: anywhere;
}
.monitor__summary > div > span {
  color: var(--text-secondary);
}
.monitor__summary strong {
  font-weight: 600;
}
.monitor__cycle {
  flex: 1;
  min-width: 150px;
}
.monitor__sessions {
  flex-wrap: wrap;
}
.monitor__pages {
  margin-left: auto;
}
.monitor__sessions button {
  font: inherit;
  background: var(--surface-input-primary);
  color: var(--text-primary);
  border: 1px solid var(--border-table);
  padding: 5px 10px;
  border-radius: 6px;
  cursor: pointer;
}
.monitor__sessions [aria-pressed='true'] {
  background: var(--primary-hover-light-color);
}
.monitor__pages button:disabled {
  opacity: 0.5;
  cursor: default;
}
.monitor__controls,
.monitor__seek {
  display: flex;
  align-items: center;
  gap: 10px;
}
.monitor__seek {
  margin-left: auto;
  gap: 5px;
}
.monitor__seek button {
  display: grid;
  place-items: center;
  min-width: 40px;
  width: 40px;
  padding: 0;
}
.monitor__seek svg {
  display: block;
  margin-inline: auto;
}
.monitor__controls {
  flex-wrap: wrap;
}
.monitor__calendar :deep(.date-picker-close-yui-kit) {
  min-height: auto;
  padding: 0;
}
.monitor__columns {
  display: grid;
  grid-template-columns:
    minmax(319px, 1.11fr) minmax(250px, 1fr) minmax(260px, 1.07fr)
    minmax(379px, 1.52fr);
  grid-template-rows: minmax(0, 1fr);
  min-height: 0;
  min-width: 0;
  overflow-x: auto;
  flex: 1;
  gap: 12px;
}
.monitor__loader {
  width: 22px;
  height: 22px;
}
.monitor__heading {
  min-height: 40px;
  margin-bottom: 5px;
}
.monitor h2 {
  margin: 0;
  color: var(--text-primary);
  font-size: 16px;
  font-weight: 600;
  line-height: 100%;
}
.monitor__count {
  color: var(--text-primary);
  font-weight: 600;
  white-space: nowrap;
}
.monitor__wrapper,
.monitor__scroll {
  flex: 1;
  min-width: 0;
  min-height: 0;
  width: 100%;
  height: 100%;
}
.monitor__wrapper {
  display: grid;
  grid-template-rows: minmax(0, 1fr);
}
.monitor__scroll :deep(.scroll-wrapper__horizont-wrapper) {
  min-width: 0;
}
.monitor__scroll :deep(table) {
  font-family: 'Inter Variable', sans-serif;
  width: 100%;
  table-layout: auto;
}
.monitor__scroll :deep(th),
.monitor__scroll :deep(td) {
  padding: 8px 7px;
  overflow-wrap: anywhere;
  vertical-align: middle;
  white-space: normal;
}
.monitor__scroll :deep(th) {
  white-space: nowrap;
}
.monitor__scroll :deep(.monitor__when),
.monitor__scroll :deep(.monitor__index) {
  text-align: center;
  font-variant-numeric: tabular-nums;
}
.monitor__scroll :deep(.monitor__when) {
  width: 1%;
}
.monitor__when time {
  display: block;
  white-space: nowrap;
}
.monitor__actor,
.monitor__inline-note,
.monitor__when span {
  color: var(--text-secondary);
}
.monitor__actor {
  margin-bottom: 3px;
}
.monitor__journal :deep(td) {
  hyphens: auto;
}
.monitor__initials {
  width: 28%;
}
.monitor__scroll :deep(.monitor__index) {
  min-width: 40px;
  width: 40px;
  white-space: nowrap;
}
.monitor__name {
  width: 30%;
}
.monitor__inline-note {
  display: none;
}
@media (max-width: 1680px) {
  .monitor__with-date :deep(.monitor__note) {
    display: none;
  }
  .monitor__inline-note {
    display: block;
    margin-top: 4px;
  }
  .monitor .monitor__with-date :deep(th),
  .monitor .monitor__with-date :deep(td) {
    padding-inline: 2px;
  }
  .monitor__with-date .monitor__name {
    width: auto;
  }
}
@media (min-width: 1320px) {
  .monitor__columns {
    grid-template-columns:
      minmax(319px, 1.09fr) minmax(250px, 1fr) minmax(260px, 1.07fr)
      minmax(455px, 1.61fr);
  }
}
.monitor__messages :deep(table),
.monitor__messages :deep(thead),
.monitor__messages :deep(tbody) {
  display: block;
}
.monitor__messages :deep(thead) {
  position: sticky;
  top: 0;
  z-index: 1;
}
.monitor__messages :deep(tr) {
  display: grid;
  grid-template-columns: minmax(89px, 29%) minmax(132px, 1fr) minmax(82px, 27%);
}
.monitor__messages :deep(.monitor__when) {
  width: auto;
}
.monitor__messages :deep(tbody tr) {
  border-bottom: 1px solid var(--border-table);
}
.monitor__messages tr[aria-current='true'] {
  background: var(--primary-pressed-light-color);
  outline: 2px solid var(--primary-color);
  outline-offset: -2px;
}
.monitor__messages tr[aria-current='true'] td {
  background: transparent;
}
.monitor__messages :deep(tbody td) {
  border: none;
  padding-bottom: 4px;
}
.monitor__messages .monitor__subject,
.monitor__messages .monitor__description {
  grid-column: 1 / -1;
  padding-top: 2px;
}
.monitor__subject {
  font-weight: 600;
}
.monitor__messages .monitor__description {
  padding-bottom: 10px;
}
.monitor__time {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.monitor__scroll :deep(.monitor__number) {
  text-align: center;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.monitor [data-status='warning'] {
  color: #985300;
}
.monitor [data-status='completed'],
.monitor [data-status='success'] {
  color: #197044;
}
.monitor [data-status='running'],
.monitor [data-status='info'] {
  color: var(--text-primary);
}
.monitor [data-status='error'],
.monitor [data-status='emergency'] {
  color: #b31b2c;
}
@media (max-width: 1560px) {
  .monitor__columns {
    gap: 7px;
  }
  .monitor__scroll :deep(th),
  .monitor__scroll :deep(td) {
    padding-inline: 4px;
  }
  .monitor__journal .monitor__scroll :deep(th),
  .monitor__journal .monitor__scroll :deep(td) {
    padding-inline: 2px;
  }
  .monitor__heading,
  .monitor__pages {
    gap: 4px;
  }
  .monitor__pages button {
    padding-inline: 4px;
    min-width: auto;
  }
  .monitor__summary {
    column-gap: 18px;
  }
}
@media (max-width: 1319px) {
  .monitor .monitor__with-date :deep(.monitor__index) {
    width: 34px;
    min-width: 34px;
  }
  .monitor .monitor__with-date :deep(th.monitor__when) {
    white-space: normal;
    min-width: 84px;
  }
  .monitor .monitor__with-date :deep(.monitor__number) {
    padding-inline: 1px;
    white-space: normal;
    width: 24%;
  }
}
@media (max-width: 960px) {
  .monitor__seek {
    margin-left: 0;
  }
}
@media (max-height: 570px) {
  .monitor__live {
    overflow-y: auto;
  }
  .monitor__columns {
    min-height: 270px;
  }
}
</style>
