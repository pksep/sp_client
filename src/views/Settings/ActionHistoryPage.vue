<template>
  <BasePage class="action-history-page" data-testid="ActionHistoryPage">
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
              :options="eventFilterOptions"
            />
          </div>

          <!-- ═══════ Посередине: таблица (бесконечный скролл) ═══════ -->
          <div class="action-history-page__list-wrapper">
            <YTableNew
              class="action-history-page__table"
              is-show-vertical-scroll
              @unmount-scroll="callPagination"
            >
              <template #head>
                <YHeadTableRowNew class="action-history-page__head-row">
                  <YTableTh class="action-history-page__th">№</YTableTh>
                  <YTableTh class="action-history-page__th"
                    >Дата и время</YTableTh
                  >
                  <YTableTh class="action-history-page__th"
                    >Пользователь</YTableTh
                  >
                  <YTableTh class="action-history-page__th">Действие</YTableTh>
                  <YTableTh class="action-history-page__th">Объект</YTableTh>
                  <YTableTh class="action-history-page__th">Описание</YTableTh>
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
                  <YTableTd class="action-history-page__td">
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
              data-testid="ActionHistory-Refresh"
              size="small"
              type="outline"
              @click="reload"
            >
              Обновить
            </YButton>
          </div>
        </div>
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
import useActionHistoryApi, {
  type IActionHistoryRecord
} from '@/api/action-history';
import { handleScroll } from '@/utils/pagination';
import { showMessage } from '@/utils';
import { useUsersStore } from '@/stores/users';
import type { IUser } from '@/stores/interfaces/users';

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

const getErrorMessage = (error: unknown, fallback: string) =>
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

const reload = (): void => {
  page.value = 1;
  load();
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
</script>

<style scoped>
.action-history-page__content {
  display: flex;
  gap: 20px;
}

.action-history-page__column {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
}

.action-history-page__filters {
  display: flex;
  align-items: flex-end;
  flex-wrap: nowrap;
  gap: 10px;
  overflow: visible;
}

.action-history-page__filter {
  flex: 0 0 auto;
  width: fit-content;
  min-width: 0;
}

.action-history-page__filter :deep(.filter__header) {
  --filter-padding: 0 10px;
  height: 44px;
}

.action-history-page__list-wrapper {
  padding: 15px 3px 12px 12px;
  border-radius: 5px;
  background-color: var(--white);
}

.action-history-page__table {
  height: calc(100vh - 360px);
}

.action-history-page__th {
  line-height: 100%;
  word-wrap: break-word;
  --th-vertical-padding: 18px;
  --th-horizontal-padding: 6px;
}

.action-history-page__td {
  padding: 8px 6px;
  hyphens: auto;
  vertical-align: top;
}

.action-history-page__td_center {
  text-align: center;
}

.action-history-page__buttons {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  height: 40px;
}

.action-history-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}
</style>
