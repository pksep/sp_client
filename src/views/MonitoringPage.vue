<template>
  <BasePage class="monitoring viewport-table-page" data-testid="MonitoringPage">
    <template #title>Мониторинг</template>
    <div class="monitoring__filters">
      <YCalendar
        data-testid="Monitoring-Period"
        is-range
        :range="period"
        @change="setPeriod"
      />
      <YBaseFilter
        data-testid="Monitoring-Type"
        class="monitoring__type"
        title="Тип сообщения"
        default-option="Все типы"
        :options="typeOptions"
        @change="setSeverity"
      />
      <button
        class="monitoring__toggle"
        type="button"
        role="switch"
        :aria-checked="includeModes"
        @click="includeModes = !includeModes"
      >
        <YToggle :model-value="includeModes" inert aria-hidden="true" />
        Аварии режимов
      </button>
    </div>
    <YTableNew
      class="monitoring__table"
      is-show-vertical-scroll
      is-show-horizontal-scroll
      :aria-busy="loading"
    >
      <template #head>
        <YHeadTableRowNew>
          <YTableTh scope="col">Дата и время</YTableTh>
          <YTableTh scope="col">Тип</YTableTh>
          <YTableTh scope="col">Источник</YTableTh>
          <YTableTh scope="col">Заголовок</YTableTh>
          <YTableTh scope="col">Описание</YTableTh>
        </YHeadTableRowNew>
      </template>
      <template #body>
        <YTableRowNew v-for="row in page.rows" :key="row.source + row.id">
          <YTableTd class="monitoring__time">{{
            dateFormat.format(new Date(row.createdAt))
          }}</YTableTd>
          <YTableTd
            ><YBadges
              disabled
              readonly
              :text="severityLabels[row.severity]"
              :type="
                row.severity === 'warning'
                  ? BadgesTypeEnum.orange
                  : BadgesTypeEnum.red
              "
          /></YTableTd>
          <YTableTd>{{ sources[row.source] }}</YTableTd>
          <YTableTd>{{ row.title }}</YTableTd>
          <YTableTd>{{
            row.source === 'system'
              ? row.description
              : describeJournalError(row.description, row.title)
          }}</YTableTd>
        </YTableRowNew>
      </template>
    </YTableNew>
    <div v-if="cursors.length > 1 || page.next" class="monitoring__pages">
      <YButton
        :size="SizesEnum.small"
        :disabled="loading || cursors.length === 1"
        @click="previous"
        >Назад</YButton
      >
      <YButton
        :size="SizesEnum.small"
        :disabled="loading || !page.next"
        @click="next"
        >Далее</YButton
      >
    </div>
  </BasePage>
</template>

<script setup lang="ts">
import { describeJournalError } from '@/utils/journal-presentation';
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import {
  Badges as YBadges,
  BadgesTypeEnum,
  BaseFilter as YBaseFilter,
  Button as YButton,
  Calendar as YCalendar,
  HeadTableRowNew as YHeadTableRowNew,
  SizesEnum,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  Toggle as YToggle,
  type IRangeForDatePicker
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import { showMessage } from '@/utils';
import {
  loadMonitoring,
  severityLabels,
  type MonitoringEvent,
  type MonitoringPage
} from '@/api/system-messages';

const sources = {
  system: 'Системное сообщение',
  manual: 'Ручной режим',
  auto: 'Автоматический режим'
};
const typeOptions = [
  { key: 'all', value: 'Все типы' },
  { key: 'warning', value: 'Предупреждения' },
  { key: 'emergency', value: 'Аварии' }
];
const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'short',
  timeStyle: 'medium'
});

function dayBoundary(date: Date, offset = 0): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
}

function today(): IRangeForDatePicker {
  const start = dayBoundary(new Date());
  return { start, end: new Date(start) };
}

const period = ref<IRangeForDatePicker>(today());
const severity = ref<MonitoringEvent['severity'] | 'all'>('all');
const includeModes = ref(true);
const page = shallowRef<MonitoringPage>({ rows: [], next: null });
const cursors = ref<(string | null)[]>([null]);
const failed = ref(false);
const loading = ref(false);
let followToday = true;
let request: AbortController | undefined;
let timer: ReturnType<typeof setInterval>;

const filters = computed(() => {
  const params = new URLSearchParams({
    severity: severity.value,
    modes: String(includeModes.value)
  });
  const { start, end } = period.value;
  const lastDay = end ?? start;
  if (start) params.set('from', dayBoundary(start).toISOString());
  if (lastDay) params.set('to', dayBoundary(lastDay, 1).toISOString());

  return params.toString();
});

function setPeriod(range: IRangeForDatePicker): void {
  followToday = false;
  period.value = { start: range?.start ?? null, end: range?.end ?? null };
}

function setSeverity(value: string | null): void {
  severity.value = value === 'warning' || value === 'emergency' ? value : 'all';
}

async function load(): Promise<void> {
  request?.abort();
  const active = new AbortController();
  request = active;
  loading.value = true;
  const params = new URLSearchParams(filters.value);
  const cursor = cursors.value.at(-1);
  if (cursor) params.set('cursor', cursor);
  try {
    const result = await loadMonitoring(params, active.signal);
    if (!active.signal.aborted) {
      page.value = result;
      failed.value = false;
    }
  } catch {
    if (!active.signal.aborted && !failed.value) {
      failed.value = true;
      showMessage('', 'Не удалось загрузить мониторинг', 'e');
    }
  } finally {
    if (!active.signal.aborted) loading.value = false;
  }
}

function changePage(): void {
  page.value = { rows: [], next: null };
  failed.value = false;
  void load();
}

function next(): void {
  if (!page.value.next) return;
  cursors.value.push(page.value.next);
  changePage();
}

function previous(): void {
  if (cursors.value.length < 2) return;
  cursors.value.pop();
  changePage();
}

watch(
  filters,
  () => {
    cursors.value = [null];
    changePage();
  },
  { immediate: true }
);

onMounted(() => {
  timer = setInterval(() => {
    if (
      followToday &&
      period.value.start?.getTime() !== dayBoundary(new Date()).getTime()
    ) {
      period.value = today();
    } else if (
      (cursors.value.length === 1 || failed.value) &&
      !loading.value &&
      !document.hidden
    ) {
      void load();
    }
  }, 5000);
});
onUnmounted(() => {
  clearInterval(timer);
  request?.abort();
});
</script>

<style scoped>
.monitoring :deep(.base-page__title) {
  flex-shrink: 0;
  padding-block: 12px;
  line-height: 24px;
}

.monitoring__filters {
  --monitoring-filter-height: 48px;
}

.monitoring__filters,
.monitoring__toggle,
.monitoring__pages {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.monitoring__filters {
  margin-bottom: 12px;
}
.monitoring__type {
  width: 220px;
  max-width: 100%;
}
.monitoring__filters :deep(.date-picker-yui-kit__header),
.monitoring__type :deep(.filter__header) {
  box-sizing: border-box;
  min-height: var(--monitoring-filter-height);
}

.monitoring__filters :deep(.date-picker-yui-kit__header-btn_range-view) {
  min-height: 36px;
  box-sizing: border-box;
}

.monitoring__toggle {
  padding: 4px;
  border: 0;
  background: transparent;
  font: inherit;
  color: inherit;
  cursor: pointer;
}
.monitoring__table {
  flex: 1;
  min-height: 0;
  --th-vertical-padding: 14px;
  --th-horizontal-padding: 6px;
}
.monitoring__time {
  white-space: nowrap;
}
.monitoring__pages {
  justify-content: flex-end;
  margin-top: 10px;
}

@media (max-width: 420px) {
  .monitoring__filters :deep(.date-picker-yui-kit__header) {
    gap: 2px;
    padding-inline: 4px;
  }

  .monitoring__filters :deep(.date-picker-yui-kit__header-btn_range-view) {
    padding-inline: 2px;
  }
}
</style>
