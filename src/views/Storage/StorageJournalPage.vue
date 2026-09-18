<template>
  <BasePage class="reports-page" data-testid="StorageJournalPage">
    <template #title>Отчёты</template>

    <template #default>
      <div class="reports-page__filters">
        <YCalendar
          class="reports-page__calendar"
          data-testid="StorageJournal-DateRange"
          is-range
          :range="dateRange"
          @change="onDateRangeChange"
        />
        <YBaseFilter
          v-model="userFilter"
          class="reports-page__filter"
          data-testid="StorageJournal-UserFilter"
          default-option="Все пользователи"
          title="Пользователь:"
          is-posible-to-clear
          is-search
          :options="userFilterOptions"
        />
      </div>

      <div class="reports-page__sections">
        <YCard
          v-for="section in REPORT_SECTIONS"
          :key="section.mode"
          class="reports-page__section"
          :data-testid="`Reports-${section.mode}`"
        >
          <header class="reports-page__section-header">
            <h2 class="reports-page__section-title">{{ section.title }}</h2>
            <YBadges
              disabled
              readonly
              :text="`${journalState[section.mode].count} событий`"
              :type="section.badgeType"
            />
          </header>

          <div class="reports-page__table-wrapper">
            <YTableNew
              class="reports-page__table"
              is-show-vertical-scroll
              @unmount-scroll="event => callPagination(section.mode, event)"
            >
              <template #head>
                <YHeadTableRowNew>
                  <YTableTh class="reports-page__th reports-page__th_number">
                    №
                  </YTableTh>
                  <YTableTh class="reports-page__th">Дата и время</YTableTh>
                  <YTableTh class="reports-page__th">Пользователь</YTableTh>
                  <YTableTh class="reports-page__th">Событие</YTableTh>
                  <YTableTh class="reports-page__th">Объект</YTableTh>
                  <YTableTh class="reports-page__th">Было</YTableTh>
                  <YTableTh class="reports-page__th">Стало</YTableTh>
                  <YTableTh class="reports-page__th">Результат</YTableTh>
                </YHeadTableRowNew>
              </template>

              <template #body>
                <YTableRowNew
                  v-for="(record, index) in journalState[section.mode].records"
                  :key="record.id"
                  :data-testid="`Reports-${section.mode}-Row-${record.id}`"
                >
                  <YTableTd class="reports-page__td reports-page__td_center">
                    {{ index + 1 }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    {{ formatDate(record.createdAt) }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    {{ getUserName(record) }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    <div class="reports-page__event">
                      <span class="reports-page__event-label">
                        {{ getEventLabel(record) }}
                      </span>
                      <span class="reports-page__event-description">
                        {{ record.action }}
                      </span>
                    </div>
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    {{ getObjectLabel(record) }}
                  </YTableTd>
                  <YTableTd class="reports-page__td reports-page__td_value">
                    {{ getPreviousValue(record) }}
                  </YTableTd>
                  <YTableTd class="reports-page__td reports-page__td_value">
                    {{ getNewValue(record) }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    <YBadges
                      disabled
                      readonly
                      :text="record.success ? 'Успешно' : 'Ошибка'"
                      :type="record.success ? 'green' : 'red'"
                    />
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>

            <div
              v-if="
                !journalState[section.mode].isLoading &&
                journalState[section.mode].records.length === 0
              "
              class="reports-page__empty"
            >
              За выбранный период событий нет
            </div>
          </div>
        </YCard>

        <YCard
          class="reports-page__section"
          data-testid="Reports-AutomaticChartHistory"
        >
          <header class="reports-page__section-header">
            <h2 class="reports-page__section-title">
              История графиков автоматического режима
            </h2>
            <YBadges
              type="violet"
              disabled
              readonly
              :text="`${chartHistoryState.count} запусков`"
            />
          </header>

          <div class="reports-page__table-wrapper">
            <YTableNew
              class="reports-page__table"
              is-show-vertical-scroll
              @unmount-scroll="callChartHistoryPagination"
            >
              <template #head>
                <YHeadTableRowNew>
                  <YTableTh class="reports-page__th reports-page__th_number">
                    №
                  </YTableTh>
                  <YTableTh class="reports-page__th">Цикл</YTableTh>
                  <YTableTh class="reports-page__th">Пользователь</YTableTh>
                  <YTableTh class="reports-page__th">Графики</YTableTh>
                  <YTableTh class="reports-page__th">Начало</YTableTh>
                  <YTableTh class="reports-page__th">Завершение</YTableTh>
                  <YTableTh class="reports-page__th">Значений</YTableTh>
                  <YTableTh class="reports-page__th">Статус</YTableTh>
                  <YTableTh class="reports-page__th">Экспорт</YTableTh>
                </YHeadTableRowNew>
              </template>

              <template #body>
                <YTableRowNew
                  v-for="(record, index) in chartHistoryState.records"
                  :key="record.id"
                  :data-testid="`Reports-AutomaticChartHistory-Row-${record.id}`"
                >
                  <YTableTd class="reports-page__td reports-page__td_center">
                    {{ index + 1 }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    {{ record.cycleName }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    {{ getChartHistoryUserName(record) }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    {{ getChartNames(record) }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    {{ formatDate(record.startedAt) }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    {{
                      record.endedAt
                        ? formatDate(record.endedAt)
                        : record.status === 'paused'
                          ? 'На паузе'
                          : 'В работе'
                    }}
                  </YTableTd>
                  <YTableTd class="reports-page__td reports-page__td_center">
                    {{ record.sampleCount }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    <YBadges
                      disabled
                      readonly
                      :text="CHART_HISTORY_STATUS[record.status].label"
                      :type="CHART_HISTORY_STATUS[record.status].badgeType"
                    />
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    <YButton
                      size="small"
                      type="outline"
                      :disabled="exportingRunId === record.id"
                      @click="exportChartHistory(record)"
                    >
                      {{
                        exportingRunId === record.id ? 'Подготовка...' : 'Excel'
                      }}
                    </YButton>
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>

            <div
              v-if="
                !chartHistoryState.isLoading &&
                chartHistoryState.records.length === 0
              "
              class="reports-page__empty"
            >
              За выбранный период запусков с записью графиков нет
            </div>
          </div>
        </YCard>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import {
  BaseFilter as YBaseFilter,
  Button as YButton,
  Calendar as YCalendar,
  HeadTableRowNew as YHeadTableRowNew,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  type IRangeForDatePicker
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import useJournalsApi, {
  type IProductionJournalRecord,
  type ProductionJournalMode
} from '@/api/journals';
import { useUsersStore } from '@/stores/users';
import type { IUser } from '@/stores/interfaces/users';
import { showMessage } from '@/utils';
import useAutomaticChartHistoryApi, {
  type AutomaticChartRunStatus,
  type IAutomaticChartHistoryRecord
} from '@/api/automatic-chart-history';

defineOptions({ name: 'StorageJournalPage' });

interface JournalSectionState {
  records: IProductionJournalRecord[];
  count: number;
  page: number;
  isLoading: boolean;
  isScrolling: boolean;
}

interface ChartHistoryState {
  records: IAutomaticChartHistoryRecord[];
  count: number;
  page: number;
  isLoading: boolean;
  isScrolling: boolean;
}

type ChartHistoryBadgeType = 'blue' | 'green' | 'orange' | 'red' | 'violet';

const REPORT_SECTIONS: Array<{
  mode: ProductionJournalMode;
  title: string;
  badgeType: 'blue' | 'violet';
}> = [
  {
    mode: 'manual',
    title: 'Ручной режим',
    badgeType: 'blue'
  },
  {
    mode: 'auto',
    title: 'Автоматический режим',
    badgeType: 'violet'
  }
];

const EVENT_LABELS: Record<string, string> = {
  variable_change: 'Изменение параметра',
  cycle_start: 'Запуск',
  cycle_stop: 'Остановка',
  cycle_pause: 'Пауза',
  cycle_resume: 'Продолжение',
  cycle_complete: 'Завершение',
  operation_start: 'Запуск действия',
  operation_stop: 'Остановка действия',
  operation_complete: 'Завершение действия',
  operation_error: 'Ошибка действия',
  mode_enter: 'Вход в режим',
  mode_change: 'Изменение режима работы',
  manual_action: 'Команда оператора'
};

const MODE_LABELS: Record<ProductionJournalMode, string> = {
  auto: 'Автоматический',
  manual: 'Ручной'
};

const CHART_HISTORY_STATUS: Record<
  AutomaticChartRunStatus,
  { label: string; badgeType: ChartHistoryBadgeType }
> = {
  running: { label: 'В работе', badgeType: 'blue' },
  paused: { label: 'На паузе', badgeType: 'orange' },
  completed: { label: 'Завершено', badgeType: 'green' },
  stopped: { label: 'Остановлено', badgeType: 'violet' },
  error: { label: 'Ошибка', badgeType: 'red' }
};

const journalsApi = useJournalsApi();
const chartHistoryApi = useAutomaticChartHistoryApi();
const usersStore = useUsersStore();
const users = ref<IUser[]>([]);
const userFilter = ref('');
const dateRange = reactive<IRangeForDatePicker>({ start: null, end: null });
const limit = 50;
const exportingRunId = ref<number | null>(null);

const createJournalSectionState = (): JournalSectionState => ({
  records: [],
  count: 0,
  page: 1,
  isLoading: false,
  isScrolling: false
});

const journalState = reactive<
  Record<ProductionJournalMode, JournalSectionState>
>({
  manual: createJournalSectionState(),
  auto: createJournalSectionState()
});

const chartHistoryState = reactive<ChartHistoryState>({
  records: [],
  count: 0,
  page: 1,
  isLoading: false,
  isScrolling: false
});

const userFilterOptions = computed(() =>
  users.value
    .filter(user => !user.ban)
    .map(user => ({
      key: String(user.id),
      value: user.login || user.initial || `#${user.id}`
    }))
    .sort((left, right) => left.value.localeCompare(right.value, 'ru'))
);

const formatDate = (iso: string): string => {
  const date = new Date(iso);

  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString('ru-RU');
};

const getUserName = (record: IProductionJournalRecord): string => {
  if (!record.user) return record.userId ? `#${record.userId}` : 'Система';

  const name = record.user.initial?.trim() || record.user.login?.trim();
  const serviceNumber = record.user.serviceNumber?.trim();

  if (name && serviceNumber) return `${name} (таб. № ${serviceNumber})`;
  if (name) return name;
  if (serviceNumber) return `Таб. № ${serviceNumber}`;

  return `#${record.user.id}`;
};

const getChartHistoryUserName = (
  record: IAutomaticChartHistoryRecord
): string => {
  const user = record.user;
  if (!user) return record.userId ? `#${record.userId}` : 'Система';

  const name = user.initial?.trim() || user.login?.trim();
  const serviceNumber = user.serviceNumber?.trim();

  if (name && serviceNumber) return `${name} (таб. № ${serviceNumber})`;
  if (name) return name;
  if (serviceNumber) return `Таб. № ${serviceNumber}`;

  return `#${user.id}`;
};

const getChartNames = (record: IAutomaticChartHistoryRecord): string => {
  if (!record.schedules.length) return 'Нет выбранных графиков';

  return record.schedules.map(schedule => schedule.name).join(', ');
};

const getEventType = (record: IProductionJournalRecord): string =>
  String(record.details?.eventType ?? '');

const getEventLabel = (record: IProductionJournalRecord): string =>
  EVENT_LABELS[getEventType(record)] ?? 'Производственное событие';

const getObjectLabel = (record: IProductionJournalRecord): string => {
  const details = record.details;

  if (!details) return 'Нет данных';
  if (details.variableId) {
    return details.variableName
      ? `Параметр «${details.variableName}»`
      : `Параметр #${details.variableId}`;
  }
  if (details.operationId) {
    return details.operationName
      ? `Действие «${details.operationName}»`
      : `Действие #${details.operationId}`;
  }
  if (details.cycleId) return `Цикл #${details.cycleId}`;
  if (details.blockId) {
    return details.blockName
      ? `Блок «${details.blockName}»`
      : `Блок #${details.blockId}`;
  }
  if (getEventType(record) === 'mode_change') return 'Режим работы';
  if (getEventType(record) === 'mode_enter') return 'Страница режима';
  if (record.action.toLowerCase().includes('поддержания давления')) {
    return 'Поддержание давления';
  }

  return 'Нет данных';
};

const formatValue = (value: unknown): string => {
  if (value === null || value === undefined || value === '') {
    return 'Нет данных';
  }
  if (value === true) return 'Включено';
  if (value === false) return 'Выключено';
  if (value === 'manual') return MODE_LABELS.manual;
  if (value === 'auto') return MODE_LABELS.auto;

  return String(value);
};

const getPreviousValue = (record: IProductionJournalRecord): string => {
  const details = record.details;

  if (!details) return 'Нет данных';
  if (getEventType(record) === 'mode_change') {
    return formatValue(details.previousWorkMode);
  }

  return formatValue(details.previousValue);
};

const getNewValue = (record: IProductionJournalRecord): string => {
  const details = record.details;

  if (!details) return 'Нет данных';
  if (getEventType(record) === 'mode_change') {
    return formatValue(details.workMode);
  }
  if (getEventType(record) === 'mode_enter') {
    return formatValue(details.workMode);
  }
  if (getEventType(record) === 'manual_action' && 'enabled' in details) {
    return formatValue(details.enabled);
  }

  return formatValue(details.newValue ?? details.value);
};

const buildDateParams = (): { dateFrom?: string; dateTo?: string } => {
  const params: { dateFrom?: string; dateTo?: string } = {};

  if (dateRange.start) {
    params.dateFrom = new Date(dateRange.start).toISOString();
  }
  if (dateRange.end) {
    const end = new Date(dateRange.end);
    end.setHours(23, 59, 59, 999);
    params.dateTo = end.toISOString();
  }

  return params;
};

const loadJournal = async (
  mode: ProductionJournalMode,
  append = false
): Promise<void> => {
  const state = journalState[mode];
  if (state.isLoading) return;

  state.isLoading = true;

  try {
    const response = await journalsApi.fetchJournal(mode, {
      page: state.page,
      limit,
      userId: Number(userFilter.value) || undefined,
      ...buildDateParams()
    });
    const rows = response.rows ?? [];

    state.records = append ? [...state.records, ...rows] : rows;
    state.count = response.count ?? 0;
  } catch (error) {
    const modeLabel = MODE_LABELS[mode].toLowerCase();
    const message =
      error instanceof Error && error.message
        ? error.message
        : `Не удалось загрузить отчёт: ${modeLabel} режим`;

    showMessage('', message, 'e');
  } finally {
    state.isLoading = false;
  }
};

const loadChartHistory = async (append = false): Promise<void> => {
  if (chartHistoryState.isLoading) return;

  chartHistoryState.isLoading = true;

  try {
    const response = await chartHistoryApi.fetchHistory({
      page: chartHistoryState.page,
      limit,
      userId: Number(userFilter.value) || undefined,
      ...buildDateParams()
    });
    const rows = response.rows ?? [];

    chartHistoryState.records = append
      ? [...chartHistoryState.records, ...rows]
      : rows;
    chartHistoryState.count = response.count ?? 0;
  } catch (error) {
    showMessage(
      '',
      error instanceof Error && error.message
        ? error.message
        : 'Не удалось загрузить историю графиков',
      'e'
    );
  } finally {
    chartHistoryState.isLoading = false;
  }
};

const reloadAll = async (): Promise<void> => {
  REPORT_SECTIONS.forEach(section => {
    journalState[section.mode].page = 1;
  });
  chartHistoryState.page = 1;

  await Promise.all([
    ...REPORT_SECTIONS.map(section => loadJournal(section.mode)),
    loadChartHistory()
  ]);
};

const callPagination = async (
  mode: ProductionJournalMode,
  event: Event
): Promise<void> => {
  const state = journalState[mode];
  if (state.isLoading || state.isScrolling) return;

  const scrollElement = event.target as HTMLElement;
  const distanceToBottom =
    scrollElement.scrollHeight -
    scrollElement.clientHeight -
    scrollElement.scrollTop;
  const shouldLoadMore =
    distanceToBottom < scrollElement.clientHeight * 0.15 &&
    state.count > state.records.length;

  if (!shouldLoadMore) return;

  state.isScrolling = true;
  state.page += 1;

  try {
    await loadJournal(mode, true);
  } finally {
    state.isScrolling = false;
  }
};

const callChartHistoryPagination = async (event: Event): Promise<void> => {
  if (chartHistoryState.isLoading || chartHistoryState.isScrolling) return;

  const scrollElement = event.target as HTMLElement;
  const distanceToBottom =
    scrollElement.scrollHeight -
    scrollElement.clientHeight -
    scrollElement.scrollTop;
  const shouldLoadMore =
    distanceToBottom < scrollElement.clientHeight * 0.15 &&
    chartHistoryState.count > chartHistoryState.records.length;

  if (!shouldLoadMore) return;

  chartHistoryState.isScrolling = true;
  chartHistoryState.page += 1;

  try {
    await loadChartHistory(true);
  } finally {
    chartHistoryState.isScrolling = false;
  }
};

const exportChartHistory = async (
  record: IAutomaticChartHistoryRecord
): Promise<void> => {
  if (exportingRunId.value !== null) return;

  exportingRunId.value = record.id;

  try {
    const blob = await chartHistoryApi.exportHistory(record.id);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const date = new Date(record.startedAt).toISOString().slice(0, 10);

    link.href = url;
    link.download = `графики-цикл-${record.cycleId ?? record.id}-${date}.xlsx`;
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    showMessage(
      '',
      error instanceof Error && error.message
        ? error.message
        : 'Не удалось экспортировать историю графиков',
      'e'
    );
  } finally {
    exportingRunId.value = null;
  }
};

const onDateRangeChange = (range: IRangeForDatePicker): void => {
  if (range) {
    dateRange.start = range.start;
    dateRange.end = range.end;
  }

  void reloadAll();
};

watch(userFilter, () => {
  void reloadAll();
});

onMounted(async (): Promise<void> => {
  try {
    users.value = (await usersStore.getAllUsersList()) ?? [];
  } catch {
    users.value = [];
  }

  await reloadAll();
});
</script>

<style scoped>
.reports-page__filters {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.reports-page__filter {
  flex: 0 0 auto;
  width: fit-content;
  min-width: 220px;
}

.reports-page__filter :deep(.filter__header) {
  --filter-padding: 0 10px;
  height: 44px;
}

.reports-page__sections {
  display: grid;
  gap: 12px;
}

.reports-page__section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  padding: 12px 3px 10px 12px;
}

.reports-page__section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 28px;
  padding-right: 9px;
}

.reports-page__section-title {
  margin: 0;
  color: var(--text-color);
  font-size: 16px;
  font-weight: 600;
  line-height: 100%;
}

.reports-page__table-wrapper {
  position: relative;
  min-height: 180px;
}

.reports-page__table {
  height: 280px;
}

.reports-page__th {
  line-height: 1.1;
  word-wrap: break-word;
  --th-vertical-padding: 14px;
  --th-horizontal-padding: 6px;
}

.reports-page__th_number {
  width: 44px;
}

.reports-page__td {
  padding: 8px 6px;
  hyphens: auto;
  vertical-align: top;
}

.reports-page__td_center {
  text-align: center;
}

.reports-page__td_value {
  font-weight: 600;
  white-space: nowrap;
}

.reports-page__event {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.reports-page__event-label {
  color: var(--text-color);
  font-weight: 600;
}

.reports-page__event-description {
  color: var(--text-neutral-color);
  font-size: 12px;
  line-height: 1.35;
}

.reports-page__empty {
  position: absolute;
  inset: 70px 12px 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-neutral-color);
  font-size: 14px;
  pointer-events: none;
}

@media (max-width: 900px) {
  .reports-page__section-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 10px;
  }

  .reports-page__table {
    min-width: 980px;
  }
}
</style>
