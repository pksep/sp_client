<template>
  <BasePage class="monitor viewport-table-page" data-testid="MonitoringPage">
    <template #title>
      <span>Мониторинг</span>
      <YButton :size="SizesEnum.small" @click="history = !history">
        {{ history ? 'К мониторингу' : 'История' }}
      </YButton>
    </template>

    <div
      class="monitor__live"
      :data-testid="history ? 'Monitor-Archive' : 'LiveMonitor'"
    >
      <header class="monitor__summary">
        <div class="monitor__time">
          <span>Дата и время</span>
          <strong v-if="history">
            <label class="monitor__date">
              {{ messageDate.format(archive.day.from) }}
              <input
                type="date"
                aria-label="Дата истории"
                :value="archive.date"
                @change="changeDate"
              />
            </label>
            {{ archiveTime }}
          </strong>
          <strong v-else>{{
            live.failed ? '–' : dateTime.format(live.now)
          }}</strong>
        </div>
        <div>
          <span>ФИО</span>
          <strong>{{ panel?.employee || '–' }}</strong>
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
            {{ session.mode && modes[session.mode] }} · {{ session.employee }}
          </button>
        </div>
      </header>

      <MonitorTimeRange
        v-if="history"
        :selection="archive.selection"
        :day="archive.day"
        @select="archive.selection = $event"
      />
      <div
        class="monitor__columns"
        :aria-busy="history && archive.busy"
        data-testid="Monitor-Tables"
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
                Ранее
              </button>
              <button
                type="button"
                :disabled="archive.busy || !archive.moreMessages"
                @click="archive.changePage('messages', archive.messagePage + 1)"
              >
                Позже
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
          <div :key="archive.messagePage" class="monitor__scroll">
            <table aria-label="Сообщения">
              <thead>
                <tr>
                  <th>Дата и время</th>
                  <th>Тип</th>
                  <th>Источник</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in history ? archive.messages : live.messages"
                  :key="row.source + row.id"
                >
                  <td class="monitor__time">
                    <time :datetime="row.createdAt">
                      {{ messageDate.format(new Date(row.createdAt)) }}
                      <br />
                      {{ messageTime.format(new Date(row.createdAt)) }}
                    </time>
                  </td>
                  <td>
                    <span :data-status="row.severity">{{
                      severityLabels[row.severity]
                    }}</span>
                  </td>
                  <td>
                    {{
                      row.source === 'system'
                        ? 'Системное сообщение'
                        : modes[row.source] + ' режим'
                    }}
                  </td>
                  <td class="monitor__subject" aria-label="Заголовок">
                    {{ row.title }}
                  </td>
                  <td class="monitor__description" aria-label="Описание">
                    {{
                      row.source === 'system'
                        ? row.description
                        : describeJournalError(row.description, row.title)
                    }}
                  </td>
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
                Ранее
              </button>
              <button
                type="button"
                :disabled="archive.busy || !archive.moreActions"
                @click="archive.changePage('actions', archive.actionPage + 1)"
              >
                Позже
              </button>
            </div>
            <span
              v-if="panel?.cycle && panel.actions.length"
              class="monitor__count"
            >
              {{ panel.cycle.done ?? 0 }} из {{ panel.cycle.total || '∞' }}
            </span>
          </div>
          <div ref="actions" :key="archive.actionPage" class="monitor__scroll">
            <table aria-label="Действия">
              <colgroup>
                <col class="monitor__index" />
                <col />
                <col style="width: 28.5%" />
                <col style="width: 29%" />
              </colgroup>
              <thead>
                <tr>
                  <th>№</th>
                  <th>Наименование</th>
                  <th>Статус</th>
                  <th>Примечание</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(row, index) in panel?.actions"
                  :key="row.key"
                  :class="{ monitor__current: row.status === 'running' }"
                >
                  <td>
                    {{
                      index + 1 + (history ? 50 * (archive.actionPage - 1) : 0)
                    }}
                  </td>
                  <td>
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
                      {{ modes[row.mode] }} · {{ row.employee }}
                    </div>
                    <div
                      v-for="(condition, n) in row.conditions"
                      :key="n"
                      class="monitor__condition"
                    >
                      {{ condition }}
                    </div>
                  </td>
                  <td>
                    <span :data-status="row.status">{{
                      liveStatus[row.status]
                    }}</span>
                    <div v-if="row.total && row.total > 1">
                      {{ row.done }} из {{ row.total }}
                    </div>
                  </td>
                  <td>{{ row.note }}</td>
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
                <col style="width: 15%" />
                <col style="width: 15%" />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <th>№</th>
                  <th>Наименование</th>
                  <th>Было</th>
                  <th>Стало</th>
                  <th>Примечание</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(row, index) in panel?.[column.key]"
                  :key="row.id"
                  class="monitor__variable"
                  @click="openDetails(row)"
                >
                  <td>{{ index + 1 }}</td>
                  <td>
                    <button
                      class="monitor__variable-name"
                      type="button"
                      aria-haspopup="dialog"
                      :aria-label="'Показания «' + row.name + '»'"
                      @click.stop="openDetails(row)"
                    >
                      {{ row.name }}
                    </button>
                  </td>
                  <td class="monitor__number">
                    {{ value(row.previous, row.unit) }}
                  </td>
                  <td class="monitor__number">
                    <strong>{{ value(row.current, row.unit) }}</strong>
                  </td>
                  <td>{{ row.note }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
    <ReadingDetails
      v-if="selected && (!history || archive.series)"
      :name="selected.name"
      :unit="selected.unit"
      :period="period"
      :points="points"
      :source="points"
      :initial="points[0]?.previous ?? null"
      :format="formatSelected"
      @close="closeDetails"
    />
  </BasePage>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch, reactive } from 'vue';
import { sampleTime, type DisplayReadingPoint } from '@/utils/report-series';
import { Button as YButton, SizesEnum } from '@pksep/yui';
import { liveStatus, type LiveReading } from '@/api/live-monitor';
import { severityLabels } from '@/api/system-messages';
import BasePage from '@/components/BasePage/BasePage.vue';
import { describeJournalError } from '@/utils/journal-presentation';
import { useMonitorHistory } from './Monitoring/useMonitorHistory';
import { useLiveMonitor } from './Monitoring/useLiveMonitor';

const modes = { auto: 'Автоматический', manual: 'Ручной' };

const columns = [
  { key: 'outputs', title: 'Значения переменных · Выходы' },
  { key: 'inputs', title: 'Значения переменных · Входы' }
] as const;

const messageDate = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short' });
const messageTime = new Intl.DateTimeFormat('ru-RU', { timeStyle: 'medium' });
const dateTime = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'short',
  timeStyle: 'medium'
});
const numbers = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 6 });

function value(reading: number | null, unit: string): string {
  if (reading === null) return '–';

  return numbers.format(reading) + (unit === 'tons' ? ' т' : '');
}

const ReadingDetails = defineAsyncComponent(
  () => import('./Storage/ReadingDetails.vue')
);
const MonitorTimeRange = defineAsyncComponent(
  () => import('./Monitoring/MonitorTimeRange.vue')
);
const history = ref(false);
const archive = reactive(useMonitorHistory(history));
const actions = ref<HTMLElement>();
const live = useLiveMonitor();
const sessionId = ref<number>();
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

function changeDate(event: Event): void {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;

  if (input.value && input.validity.valid) archive.date = input.value;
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

watch(
  () => panel.value?.actions.find(row => row.status === 'running')?.key,
  () => {
    const box = actions.value;
    const row = box?.querySelector<HTMLElement>('.monitor__current');
    if (!box || !row) return;

    const top =
      row.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (top < 44 || top + row.offsetHeight > box.clientHeight) {
      box.scrollTop +=
        top - Math.max(44, (box.clientHeight - row.offsetHeight) / 2);
    }
  },
  { flush: 'post' }
);
</script>

<style scoped>
.monitor__variable {
  cursor: pointer;
}
.monitor__variable:hover,
.monitor__variable:focus-within {
  background: var(--blue10, #eaf4ff);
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
  cursor: pointer;
  font: inherit;
  color: #14579d;
  text-align: left;
  overflow-wrap: anywhere;
}
.monitor__variable-name:hover {
  text-decoration: underline;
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
  font-size: 15px;
}
.monitor__summary > div:not(.monitor__sessions) {
  display: grid;
  gap: 3px;
  overflow-wrap: anywhere;
}
.monitor__summary span {
  color: #536477;
  font-size: 13px;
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
  background: white;
  color: #14579d;
  border: 1px solid #bed3e9;
  padding: 5px 10px;
  border-radius: 6px;
  cursor: pointer;
}
.monitor__sessions [aria-pressed='true'] {
  background: var(--blue10, #eaf4ff);
}
.monitor__pages button:disabled {
  opacity: 0.5;
  cursor: default;
}
.monitor__columns {
  display: grid;
  grid-template-columns: minmax(324px, 1.09fr) repeat(3, minmax(290px, 1fr));
  grid-template-rows: minmax(0, 1fr);
  min-height: 0;
  min-width: 0;
  overflow-x: auto;
  flex: 1;
  gap: 12px;
}
.monitor__heading {
  min-height: 32px;
  margin-bottom: 5px;
}
.monitor h2 {
  font-size: 16px;
  margin: 0;
  line-height: 1.25;
}
.monitor__count {
  color: #14579d;
  font-weight: 600;
  white-space: nowrap;
}
.monitor__scroll {
  flex: 1;
  overflow: auto;
  border: 1px solid #d6e2ee;
  border-radius: 8px;
  background: #fff;
}
.monitor table {
  border: none;
  border-collapse: separate;
  border-spacing: 0;
  width: 100%;
  table-layout: fixed;
  font-size: 14px;
}
.monitor__index {
  width: 34px;
}
.monitor th,
.monitor td {
  border: none;
  padding: 9px 7px;
  overflow-wrap: anywhere;
  line-height: 1.35;
  text-align: left;
  border-bottom: 1px solid #e1e9f1;
}
.monitor th + th,
.monitor td + td {
  border-left: 1px solid #e1e9f1;
}
.monitor th {
  font-size: inherit;
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--blue10, #eaf4ff);
  font-weight: 600;
}
.monitor td {
  vertical-align: top;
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
  grid-template-columns: 28% 40% 32%;
}
.monitor__messages tbody tr {
  border-bottom: 1px solid #d6e2ee;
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
  color: #435367;
}
.monitor__current {
  background: #f0f7ff;
}
.monitor__time {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.monitor__number {
  font-variant-numeric: tabular-nums;
}
.monitor__date {
  position: relative;
  color: #14579d;
  margin-right: 4px;
  cursor: pointer;
}
.monitor__date:hover,
.monitor__date:focus-within {
  text-decoration: underline;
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
.monitor table.monitor__values {
  table-layout: auto;
}
.monitor .monitor__values .monitor__number {
  font-family: Arial, sans-serif;
  letter-spacing: -0.03em;
  padding-inline: 2px;
  white-space: nowrap;
}
.monitor .monitor__values th {
  white-space: nowrap;
}
.monitor__values th:last-child {
  width: 1%;
}
.monitor__timestamp {
  display: block;
  font-variant-numeric: tabular-nums;
}
.monitor__condition {
  font-size: 13px;
  margin-top: 4px;
  color: #1d568d;
}
.monitor [data-status] {
  font-weight: 600;
}
.monitor [data-status='idle'],
.monitor [data-status='stopped'] {
  color: #576675;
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
  color: #125aa7;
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
  .monitor__columns table {
    font-size: 13px;
  }
  .monitor h2 {
    font-size: 15px;
  }
  .monitor__pages {
    gap: 4px;
  }
  .monitor__pages button {
    font-size: 13px;
    padding-inline: 7px;
  }
}
@media (max-width: 1510px) {
  .monitor th,
  .monitor__columns [data-status],
  .monitor__panel:not(.monitor__messages) td:last-child {
    font-size: 12px;
  }
  .monitor th {
    padding-inline: 2px;
    letter-spacing: -0.02em;
  }
  .monitor td {
    padding-inline: 3px;
  }
}
@media (max-width: 1900px) {
  .monitor .monitor__values .monitor__number,
  .monitor .monitor__values th {
    font-size: 12px;
    padding-inline: 2px;
    letter-spacing: -0.03em;
  }
}
@media (max-width: 1400px) {
  .monitor .monitor__values .monitor__number {
    font-size: 11.5px;
    letter-spacing: -0.04em;
  }
  .monitor .monitor__values th {
    font-family: Arial, sans-serif;
  }
}
@media (max-width: 1320px) {
  .monitor__scroll {
    scrollbar-width: thin;
  }
  .monitor .monitor__values .monitor__number,
  .monitor .monitor__values th {
    font-size: 11px;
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
