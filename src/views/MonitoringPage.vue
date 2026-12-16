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
        <div class="monitor__time">
          <span>Дата и время</span>
          <strong>
            <label class="monitor__date link">
              {{ messageDate.format(archive.day.from) }}
              <input
                aria-label="Дата истории"
                type="date"
                :value="archive.date"
                @change="changeDate"
              />
            </label>
            {{ history ? archiveTime : messageTime.format(live.now) }}
          </strong>
        </div>
        <div>
          <span>Инициалы</span>
          <strong>{{ employeeLabel(panel?.employee) || '–' }}</strong>
        </div>
        <div>
          <span>Режим</span>
          <strong>{{ modeLabel || '–' }}</strong>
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
        <div v-if="panel?.cycle">
          <span>Статус</span>
          <strong :data-status="panel.cycle.status">
            {{ liveStatus[panel.cycle.status] }}
            <template v-if="panel.cycle.iteration">
              · {{ panel.cycle.iteration }} из
              {{ panel.cycle.infinite ? '∞' : panel.cycle.iterations || 1 }}
            </template>
          </strong>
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
      </header>

      <MonitorTimeRange
        :current="!history"
        :day="archive.day"
        :selection="history ? archive.selection : currentPoint"
        @select="archive.selectRange"
      />
      <div
        class="monitor__columns"
        data-testid="Monitor-Tables"
        :aria-busy="history && archive.busy"
      >
        <section
          class="monitor__panel monitor__messages"
          data-testid="Monitor-Messages"
        >
          <div class="monitor__heading">
            <h2>Сообщения</h2>
            <span v-if="!history && live.count" class="monitor__count">{{
              live.count
            }}</span>
            <div
              v-if="
                history && (archive.messagePage > 1 || archive.moreMessages)
              "
              class="monitor__pages"
            >
              <button
                type="button"
                :disabled="archive.busy || archive.messagePage <= 1"
                @click="archive.changePage('messages', archive.messagePage - 1)"
              >
                Новее
              </button>
              <button
                type="button"
                :disabled="archive.busy || !archive.moreMessages"
                @click="archive.changePage('messages', archive.messagePage + 1)"
              >
                Ранее
              </button>
            </div>
            <div
              v-else-if="!history && (live.offset || live.canGoBack)"
              class="monitor__pages"
            >
              <button
                type="button"
                :disabled="!live.offset"
                @click="live.newer"
              >
                Новее
              </button>
              <button
                type="button"
                :disabled="!live.canGoBack"
                @click="live.earlier"
              >
                Ранее
              </button>
            </div>
          </div>
          <div
            :key="archive.messagePage"
            ref="messageList"
            class="monitor__scroll"
          >
            <table aria-label="Сообщения">
              <thead>
                <tr>
                  <YTableTh scope="col">Дата и время</YTableTh>
                  <YTableTh scope="col">Тип</YTableTh>
                  <YTableTh scope="col">Источник</YTableTh>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in history ? archive.messages : live.messages"
                  :key="row.source + row.id"
                  :aria-current="row === archive.highlightedMessage || undefined"
                >
                  <YTableTd class="monitor__time">
                    <time :datetime="row.createdAt">
                      {{ messageDate.format(new Date(row.createdAt)) }}
                      <br />
                      {{ messageTime.format(new Date(row.createdAt)) }}
                    </time>
                  </YTableTd>
                  <YTableTd>
                    <span :data-status="row.severity">{{
                      row.severity === 'error' ? 'Ошибка' : severityLabels[row.severity]
                    }}</span>
                  </YTableTd>
                  <YTableTd>
                    {{
                      row.source === 'system'
                        ? 'Системное сообщение'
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
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="monitor__panel" data-testid="Monitor-Actions">
          <div class="monitor__heading">
            <h2>Действия</h2>
            <div
              v-if="history && (archive.actionPage > 1 || archive.moreActions)"
              class="monitor__pages"
            >
              <button
                type="button"
                :disabled="archive.busy || archive.actionPage <= 1"
                @click="archive.changePage('actions', archive.actionPage - 1)"
              >
                Новее
              </button>
              <button
                type="button"
                :disabled="archive.busy || !archive.moreActions"
                @click="archive.changePage('actions', archive.actionPage + 1)"
              >
                Ранее
              </button>
            </div>
            <span
              v-if="panel?.cycle && panel.actions.length"
              class="monitor__count"
            >
              {{ panel.cycle.done ?? 0 }} из {{ panel.cycle.total || '∞' }}
            </span>
          </div>
          <div :key="archive.actionPage" class="monitor__scroll">
            <table aria-label="Действия">
              <colgroup>
                <col class="monitor__index" />
                <col />
                <col />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <YTableTh scope="col">№</YTableTh>
                  <YTableTh scope="col">Наименование</YTableTh>
                  <YTableTh scope="col">Статус</YTableTh>
                  <YTableTh scope="col">Примечание</YTableTh>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(row, index) in panel?.actions"
                  :key="row.key"
                  :class="{ monitor__current: row.status === 'running' }"
                >
                  <YTableTd>
                    {{
                      index + 1 + (history ? 50 * (archive.actionPage - 1) : 0)
                    }}
                  </YTableTd>
                  <YTableTd>
                    <time
                      v-if="row.at"
                      class="monitor__condition monitor__timestamp"
                      :datetime="row.at"
                      >{{ messageTime.format(new Date(row.at)) }}</time
                    >
                    {{ row.name }}
                    <div
                      v-if="
                        row.mode &&
                        (row.mode !== panel?.mode ||
                          row.employee !== panel?.employee)
                      "
                      class="monitor__condition"
                    >
                      {{ modes[row.mode] }} · {{ employeeLabel(row.employee) }}
                    </div>
                    <div
                      v-for="(condition, n) in row.conditions"
                      :key="n"
                      class="monitor__condition"
                    >
                      {{ condition }}
                    </div>
                  </YTableTd>
                  <YTableTd>
                    <span :data-status="row.status">{{
                      liveStatus[row.status]
                    }}</span>
                    <div v-if="row.total && row.total > 1">
                      {{ row.done }} из {{ row.total }}
                    </div>
                  </YTableTd>
                  <YTableTd>{{ row.note }}</YTableTd>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section
          v-for="column in columns"
          :key="column.key"
          class="monitor__panel"
          :data-testid="'Monitor-' + column.key"
        >
          <div class="monitor__heading">
            <h2>{{ column.title }}</h2>
          </div>
          <div class="monitor__scroll">
            <table class="monitor__values" :aria-label="column.title">
              <colgroup>
                <col class="monitor__index" />
                <col />
                <col />
                <col />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <YTableTh scope="col">№</YTableTh>
                  <YTableTh scope="col">Наименование</YTableTh>
                  <YTableTh scope="col">Было</YTableTh>
                  <YTableTh scope="col">Стало</YTableTh>
                  <YTableTh scope="col">Примечание</YTableTh>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(row, index) in panel?.[column.key]"
                  :key="row.id"
                  class="monitor__variable"
                  @click="openDetails(row)"
                >
                  <YTableTd>{{ index + 1 }}</YTableTd>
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
                  </YTableTd>
                  <YTableTd class="monitor__number">
                    {{ value(row.previous, row.unit) }}
                  </YTableTd>
                  <YTableTd class="monitor__number">
                    {{ value(row.current, row.unit) }}
                  </YTableTd>
                  <YTableTd>{{ row.note }}</YTableTd>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
    <ReadingDetails
      v-if="selected && (!history || archive.series)"
      :format="formatSelected"
      :initial="points[0]?.previous ?? null"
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
  SizesEnum,
  TableTh as YTableTh,
  TableTd as YTableTd
} from '@pksep/yui';
import { liveStatus, type LiveReading } from '@/api/live-monitor';
import { severityLabels } from '@/api/system-messages';
import BasePage from '@/components/BasePage/BasePage.vue';
import {
  describeJournalError,
  surnameWithInitials
} from '@/utils/journal-presentation';
import MonitorTimeRange from './Monitoring/MonitorTimeRange.vue';
import { useMonitorHistory } from './Monitoring/useMonitorHistory';
import { useLiveMonitor } from './Monitoring/useLiveMonitor';

const modes = { auto: 'Автоматический', manual: 'Ручной' };

const columns = [
  { key: 'outputs', title: 'Значения переменных · Выходы' },
  { key: 'inputs', title: 'Значения переменных · Входы' }
] as const;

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
  if (reading === null) return '–';

  return numbers.format(reading) + (unit === 'tons' ? ' т' : '');
}

const ReadingDetails = defineAsyncComponent(
  () => import('./Storage/ReadingDetails.vue')
);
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

const modeLabel = computed(() => {
  if (history.value) return archive.modes.map(mode => modes[mode]).join(', ');

  return panel.value?.mode ? modes[panel.value.mode] : '';
});

const archiveTime = computed(() => {
  const { from, to } = archive.range;
  const start = messageTime.format(from);
  if (to - from === 1000) return start;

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

function changeDate(event: Event): void {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;

  if (input.value && input.validity.valid) archive.selectDate(input.value);
  else input.value = archive.date;
}

const points = computed<DisplayReadingPoint[]>(() => {
  if (history.value) return archive.series ?? [];

  const id = selected.value?.id;
  if (id === undefined) return [];

  return live.series?.id === id ? live.series.points : [];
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
    ![...current.inputs, ...current.outputs].some(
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
  font-size: 14px;
}
.monitor__summary > div:not(.monitor__sessions) {
  display: grid;
  gap: 3px;
  overflow-wrap: anywhere;
}
.monitor__summary span {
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
.monitor__sessions button,
.monitor__pages button {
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
.monitor__columns {
  display: grid;
  --messages-width: 320px;
  grid-template-columns: minmax(var(--messages-width), 1fr) repeat(
      3,
      minmax(min-content, 1fr)
    );
  grid-template-rows: minmax(0, 1fr);
  min-height: 0;
  min-width: 0;
  overflow-x: auto;
  flex: 1;
  gap: 12px;
}
.monitor__columns:has(.monitor__messages tbody:empty) {
  --messages-width: 225px;
}
.monitor__panel:not(.monitor__messages) .monitor__scroll {
  min-width: min-content;
}
.monitor__heading {
  min-height: 32px;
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
.monitor__scroll {
  flex: 1;
  overflow: auto;
  scrollbar-width: thin;
  border: 1px solid var(--border-table);
  border-radius: 8px;
  background: var(--surface-main-modal);
}
.monitor table {
  border: none;
  border-collapse: separate;
  border-spacing: 0;
  width: 100%;
  color: var(--text-primary);
  font-family: 'Inter Variable', sans-serif;
}
.monitor__index {
  width: 34px;
}
.monitor th,
.monitor td {
  border: none;
  padding: 9px 7px;
  overflow-wrap: anywhere;
  line-height: 1.2;
  border-bottom: 1px solid var(--border-table);
}
.monitor th + th,
.monitor td + td {
  border-left: 1px solid var(--border-table);
}
.monitor th {
  position: sticky;
  top: 0;
  z-index: 1;
  white-space: nowrap;
}
.monitor td {
  vertical-align: top;
}
.monitor__panel:not(.monitor__messages) th:last-child {
  width: 1%;
}
.monitor__panel:not(.monitor__messages) [data-status] {
  white-space: nowrap;
}
.monitor__messages table,
.monitor__messages thead,
.monitor__messages tbody {
  display: block;
}
.monitor__messages thead {
  position: sticky;
  top: 0;
  z-index: 1;
}
.monitor__messages tr {
  display: grid;
  grid-template-columns: minmax(100px, 31.5%) 1fr minmax(84px, 26.5%);
}
.monitor__messages tbody tr {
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
.monitor__messages tbody td {
  border: none;
  padding-bottom: 4px;
}
.monitor__messages tbody .monitor__subject,
.monitor__messages tbody .monitor__description {
  grid-column: 1 / -1;
  padding-top: 2px;
}
.monitor__subject {
  font-weight: 600;
}
.monitor__messages tbody .monitor__description {
  padding-bottom: 10px;
}
.monitor__current {
  background: var(--primary-hover-light-color);
}
.monitor__time {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.monitor__number {
  text-align: center;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.monitor__date {
  position: relative;
  margin-right: 4px;
}
.monitor__date:focus-within {
  outline: 2px solid var(--link-color);
  outline-offset: 2px;
}
.monitor__date input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}
.monitor__date input::-webkit-calendar-picker-indicator {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}
.monitor__timestamp {
  display: block;
  font-variant-numeric: tabular-nums;
}
.monitor__condition {
  margin-top: 4px;
}
.monitor [data-status='idle'],
.monitor [data-status='stopped'] {
  color: var(--text-secondary);
}
.monitor [data-status='paused'],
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
@media (max-width: 1820px) {
  .monitor__columns {
    gap: 8px;
  }
  .monitor th,
  .monitor td {
    padding: 7px 4px;
  }
  .monitor th {
    padding-inline: 3px;
  }
  .monitor__index {
    width: 22px;
  }
  .monitor__pages {
    gap: 4px;
  }
  .monitor__pages button {
    padding-inline: 6px;
  }
}
@media (max-width: 1550px) {
  .monitor th {
    padding-inline: 2px;
  }
  .monitor td {
    padding-inline: 3px;
  }
}
@media (max-width: 1460px) {
  .monitor__columns {
    margin-inline: -16px;
    gap: 5px;
  }
  .monitor th {
    padding-inline: 1px;
  }
  .monitor td {
    padding-inline: 2px;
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
