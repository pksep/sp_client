<template>
  <BasePage
    class="action-history-page viewport-table-page"
    data-testid="ActionHistoryPage"
  >
    <template #title>История действий</template>

    <template #default>
      <div class="action-history-page__content">
        <div class="action-history-page__column">
          <!-- ═══════ Сверху: фильтры ═══════ -->
          <div class="action-history-page__filters">
            <YCalendar
              class="action-history-page__calendar"
              data-testid="ActionHistory-DateRange"
              is-range
              :range="dateRange"
              @change="onDateRangeChange"
            />
            <YBaseFilter
              v-model="userFilter"
              class="action-history-page__filter"
              data-testid="ActionHistory-UserFilter"
              default-option="Все пользователи"
              title="Пользователь:"
              is-posible-to-clear
              is-search
              :options="userFilterOptions"
            />
            <YBaseFilter
              v-model="eventFilter"
              class="action-history-page__filter"
              data-testid="ActionHistory-EventFilter"
              default-option="Все события"
              title=""
              :options="eventFilterOptions"
            />
          </div>

          <!-- ═══════ Посередине: таблица (бесконечный скролл) ═══════ -->
          <div class="action-history-page__list-wrapper">
            <YTableNew
              class="action-history-page__table"
              is-show-horizontal-scroll
              is-show-vertical-scroll
              @unmount-scroll="callPagination"
            >
              <template #head>
                <YHeadTableRowNew class="action-history-page__head-row">
                  <YTableTh
                    class="action-history-page__th action-history-page__th_number"
                  >
                    №
                  </YTableTh>
                  <YTableTh class="action-history-page__th"
                    >Дата и время</YTableTh
                  >
                  <YTableTh class="action-history-page__th"
                    >Пользователь</YTableTh
                  >
                  <YTableTh class="action-history-page__th">Действие</YTableTh>
                  <YTableTh class="action-history-page__th">Объект</YTableTh>
                  <YTableTh
                    class="action-history-page__th action-history-page__th_description"
                  >
                    Описание
                  </YTableTh>
                </YHeadTableRowNew>
              </template>

              <template #body>
                <YTableRowNew
                  v-for="(record, index) in records"
                  :key="record.id"
                  class="action-history-page__row"
                  :data-testid="`ActionHistory-Row-${record.id}`"
                >
                  <YTableTd
                    class="action-history-page__td action-history-page__td_center"
                  >
                    {{ index + 1 }}
                  </YTableTd>
                  <YTableTd class="action-history-page__td">
                    {{ formatDate(record.createdAt) }}
                  </YTableTd>
                  <YTableTd class="action-history-page__td">
                    {{ getUserName(record) }}
                  </YTableTd>
                  <YTableTd class="action-history-page__td">
                    {{ getEventLabel(record.eventType) }}
                  </YTableTd>
                  <YTableTd class="action-history-page__td">
                    {{ getEntityLabel(record) }}
                  </YTableTd>
                  <YTableTd
                    class="action-history-page__td action-history-page__td_description"
                  >
                    {{ getDescription(record) }}
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>
          </div>

          <!-- ═══════ Снизу: кнопки управления ═══════ -->
          <div class="action-history-page__buttons">
            <YButton
              class="action-history-page__button"
              data-testid="ActionHistory-ExportExcel"
              :disabled="reportExport !== null"
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.primary"
              @click="exportHistory('excel')"
            >
              {{ reportExport === 'excel' ? 'Подготовка...' : 'Экспорт Excel' }}
            </YButton>
            <YButton
              class="action-history-page__button"
              data-testid="ActionHistory-Print"
              :disabled="reportExport !== null"
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.primary"
              @click="exportHistory('print')"
            >
              {{ reportExport === 'print' ? 'Подготовка...' : 'Печать' }}
            </YButton>
          </div>
        </div>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import {
  BaseFilter as YBaseFilter,
  ButtonTypeEnum,
  Button as YButton,
  Calendar as YCalendar,
  HeadTableRowNew as YHeadTableRowNew,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  SizesEnum,
  type IRangeForDatePicker
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import useActionHistoryApi, {
  type IActionHistoryRecord
} from '@/api/action-history';
import { handleScroll } from '@/utils/pagination';
import { showMessage } from '@/utils';
import { useUsersStore } from '@/stores/users';
import type { IUser } from '@/stores/interfaces/users';
import {
  collectReportRows,
  downloadReport,
  getReportCutoff,
  printReport,
  type ReportDocument
} from '@/utils/report-export';

defineOptions({ name: 'ActionHistoryPage' });

const actionHistoryApi = useActionHistoryApi();
const usersStore = useUsersStore();

const EVENT_LABELS: Record<string, string> = {
  operation_create: 'Создание действия',
  variable_create: 'Создание переменной',
  cycle_create: 'Создание цикла',
  cycle_update: 'Изменение цикла',
  manual_mode_constructor_edit: 'Редактирование конструктора ручного режима',
  user_create: 'Создание сотрудника',
  user_update: 'Изменение сотрудника',
  schedule_create: 'Создание графика',
  schedule_update: 'Изменение графика',
  auto_mode_start: 'Запуск автоматического режима',
  auto_mode_stop: 'Остановка автоматического режима',
  manual_mode_start: 'Запуск ручного режима',
  manual_mode_stop: 'Остановка ручного режима',
  manual_mode_action: 'Действие в ручном режиме'
};

const ENTITY_LABELS: Record<string, string> = {
  operation: 'Действие',
  variable: 'Переменная',
  cycle: 'Цикл',
  schedule: 'График',
  user: 'Сотрудник',
  manual_mode: 'Ручной режим',
  work_mode: 'Режим работы'
};

const records = ref<IActionHistoryRecord[]>([]);
const count = ref(0);
const page = ref(1);
const limit = ref(50);
const isLoading = ref(false);
const reportExport = ref<'excel' | 'print' | null>(null);
let isDisposed = false;
const eventFilter = ref('');
const userFilter = ref('');
const users = ref<IUser[]>([]);
const dateRange = reactive<IRangeForDatePicker>({ start: null, end: null });
const scrollState = reactive({ isScrolling: false });

const eventFilterOptions = [
  { key: '', value: 'Все события' },
  ...Object.entries(EVENT_LABELS).map(([key, value]) => ({ key, value }))
];

const userFilterOptions = computed(() =>
  users.value
    .filter(user => !user.ban)
    .map(user => ({
      key: String(user.id),
      value: user.login || `#${user.id}`
    }))
    .sort((left, right) => left.value.localeCompare(right.value, 'ru'))
);

const formatDate = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('ru-RU');
};

const getUserName = (record: IActionHistoryRecord): string => {
  const user = record.responsible;
  if (!user)
    return record.responsibleId ? `#${record.responsibleId}` : 'Система';
  return user.login || `#${user.id}`;
};

const getEventLabel = (eventType: string): string =>
  EVENT_LABELS[eventType] ?? eventType;

const getEntityLabel = (record: IActionHistoryRecord): string => {
  if (!record.entityType) return '—';
  const label = ENTITY_LABELS[record.entityType] ?? record.entityType;
  return record.entityId ? `${label} #${record.entityId}` : label;
};

const getDescription = (record: IActionHistoryRecord): string =>
  record.action
    ?.map(item => item.text)
    .filter(Boolean)
    .join('; ') || '—';

const getErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message ? error.message : fallback;

// Период из календаря → ISO-параметры; конец дня включительно.
const buildDateParams = (): { dateFrom?: string; dateTo?: string } => {
  const params: { dateFrom?: string; dateTo?: string } = {};
  if (dateRange.start)
    params.dateFrom = new Date(dateRange.start).toISOString();
  if (dateRange.end) {
    const end = new Date(dateRange.end);
    end.setHours(23, 59, 59, 999);
    params.dateTo = end.toISOString();
  }
  return params;
};

const exportHistory = async (type: 'excel' | 'print'): Promise<void> => {
  if (reportExport.value !== null) return;

  reportExport.value = type;

  try {
    const dates = buildDateParams();
    const cutoff = getReportCutoff(dates.dateTo);
    const userId = Number(userFilter.value) || undefined;
    const eventType = eventFilter.value || undefined;
    const userName =
      userFilterOptions.value.find(option => Number(option.key) === userId)
        ?.value ?? 'Все пользователи';
    const params = { ...dates, dateTo: cutoff, userId, eventType };

    const allRecords = await collectReportRows((pageNumber, pageLimit) =>
      actionHistoryApi.fetchActionHistory({
        ...params,
        page: pageNumber,
        limit: pageLimit
      })
    );

    if (isDisposed) return;

    const report: ReportDocument = {
      title: 'История действий',
      description: [
        `Период: ${dates.dateFrom ? formatDate(dates.dateFrom) : 'С начала истории'} - ${formatDate(cutoff)}`,
        `Пользователь: ${userName}`,
        `Событие: ${eventType ? getEventLabel(eventType) : 'Все события'}`
      ],
      sections: [
        {
          name: 'История действий',
          columns: [
            '№',
            'Дата и время',
            'Пользователь',
            'Действие',
            'Объект',
            'Описание'
          ],
          rows: allRecords.map((record, index) => [
            index + 1,
            formatDate(record.createdAt),
            getUserName(record),
            getEventLabel(record.eventType),
            getEntityLabel(record),
            getDescription(record)
          ])
        }
      ]
    };

    if (type === 'excel') {
      await downloadReport(report, `история-действий-${cutoff.slice(0, 10)}`);
    } else {
      await printReport(report);
    }
  } catch (error) {
    if (!isDisposed)
      showMessage(
        '',
        getErrorMessage(error, 'Не удалось подготовить историю действий'),
        'e'
      );
  } finally {
    reportExport.value = null;
  }
};

const load = async (append = false): Promise<void> => {
  if (isLoading.value) return;
  isLoading.value = true;
  try {
    const response = await actionHistoryApi.fetchActionHistory({
      page: page.value,
      limit: limit.value,
      eventType: eventFilter.value || undefined,
      userId: Number(userFilter.value) || undefined,
      ...buildDateParams()
    });
    const rows = response.rows ?? [];
    records.value = append ? [...records.value, ...rows] : rows;
    count.value = response.count ?? 0;
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось загрузить историю действий'),
      'e'
    );
  } finally {
    isLoading.value = false;
  }
};

// Подгрузка следующей страницы при прокрутке к низу таблицы (append).
const paginationFetch = async (): Promise<void> => {
  if (isLoading.value) return;
  page.value += 1;
  await load(true);
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: count.value,
    itemsLength: records.value.length,
    state: scrollState,
    scrollElement: '.scroll-wrapper__slot',
    doc: document
  });
};

const onFilterChange = (): void => {
  page.value = 1;
  load();
};

const onDateRangeChange = (range: IRangeForDatePicker): void => {
  if (range) {
    dateRange.start = range.start;
    dateRange.end = range.end;
  }
  page.value = 1;
  load();
};

watch([eventFilter, userFilter], onFilterChange);

onMounted(async () => {
  try {
    users.value = (await usersStore.getAllUsersList()) ?? [];
  } catch {
    users.value = [];
  } finally {
    await load();
  }
});

onUnmounted((): void => {
  isDisposed = true;
});
</script>

<style scoped>
.action-history-page {
  min-width: 0;
}

.action-history-page__content {
  display: flex;
  flex: 1;
  min-height: 0;
  min-width: 0;
}

.action-history-page__column {
  min-width: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
}

.action-history-page__filters {
  display: flex;
  flex: none;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  overflow: visible;
}

.action-history-page__filter {
  flex: 0 0 auto;
  width: fit-content;
  min-width: 0;
}

.action-history-page__calendar {
  box-sizing: border-box;
  height: 44px;
  padding-block: 3px;
}

.action-history-page__calendar
  :deep(.date-picker-yui-kit__header-btn_range-view) {
  box-sizing: border-box;
  height: 36px;
}

.action-history-page__filter :deep(.filter__header) {
  --filter-padding: 0 10px;
  height: 44px;
}

.action-history-page__list-wrapper {
  display: grid;
  flex: 1;
  grid-template-rows: minmax(0, 1fr);
  min-height: 0;
  min-width: 0;
  padding: 15px 3px 12px 12px;
  border-radius: 5px;
  background-color: var(--white);
}

.action-history-page__table {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
}

.action-history-page__table :deep(.scroll-wrapper__horizont-wrapper) {
  min-width: 0;
}

.action-history-page__table :deep(.table__table) {
  min-width: 900px;
}

.action-history-page__th {
  line-height: 100%;
  word-wrap: break-word;
  --th-vertical-padding: 18px;
  --th-horizontal-padding: 6px;
}

.action-history-page__th_number {
  box-sizing: border-box;
  width: 4rem;
}

.action-history-page__th_description {
  box-sizing: border-box;
  width: 36%;
}

.action-history-page__td {
  padding: 8px 6px;
  hyphens: auto;
  vertical-align: top;
}

.action-history-page__td_center {
  text-align: center;
}

.action-history-page__td_description {
  overflow-wrap: anywhere;
}

.action-history-page__buttons {
  display: flex;
  flex: none;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  min-height: 40px;
}

.action-history-page__button {
  gap: 10px;
}

@media (max-width: 640px) {
  .action-history-page__calendar,
  .action-history-page__filter {
    width: 100%;
    min-width: 0;
  }

  .action-history-page__filter :deep(.filter__header) {
    width: 100%;
    max-width: 100%;
  }

  .action-history-page__filter :deep(.filter__options) {
    width: calc(100vw - 50px);
  }

  .action-history-page__calendar {
    position: relative;
  }

  .action-history-page__calendar :deep(.date-picker-yui-kit__wrapper),
  .action-history-page__calendar :deep(.popover-wrapper) {
    position: static;
  }

  .action-history-page__calendar :deep(.popover-bottom-start) {
    top: 100% !important;
    left: 0 !important;
    margin-top: 4px;
    transform: none !important;
  }
}
</style>
