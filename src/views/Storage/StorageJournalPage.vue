<template>
  <BasePage class="storage-journal-page" data-testid="StorageJournalPage">
    <template #title>Хранилище</template>

    <template #default>
      <div class="storage-journal-page__filters">
        <YCalendar
          class="storage-journal-page__calendar"
          data-testid="StorageJournal-DateRange"
          is-range
          :range="dateRange"
          @change="onDateRangeChange"
        />
        <YBaseFilter
          v-model="userFilter"
          class="storage-journal-page__filter"
          data-testid="StorageJournal-UserFilter"
          default-option="Все пользователи"
          title="Пользователь:"
          is-posible-to-clear
          is-search
          :options="userFilterOptions"
        />
        <YBaseFilter
          v-model="eventFilter"
          class="storage-journal-page__filter"
          data-testid="StorageJournal-EventFilter"
          default-option="Все события"
          :options="eventFilterOptions"
        />
      </div>

      <div class="storage-journal-page__list-wrapper">
        <YTableNew
          class="storage-journal-page__table"
          is-show-vertical-scroll
          @unmount-scroll="callPagination"
        >
          <template #head>
            <YHeadTableRowNew>
              <YTableTh class="storage-journal-page__th">№</YTableTh>
              <YTableTh class="storage-journal-page__th">Дата и время</YTableTh>
              <YTableTh class="storage-journal-page__th">Пользователь</YTableTh>
              <YTableTh class="storage-journal-page__th">Режим</YTableTh>
              <YTableTh class="storage-journal-page__th">Событие</YTableTh>
              <YTableTh class="storage-journal-page__th">Объект</YTableTh>
              <YTableTh class="storage-journal-page__th">Описание</YTableTh>
              <YTableTh class="storage-journal-page__th">Результат</YTableTh>
            </YHeadTableRowNew>
          </template>

          <template #body>
            <YTableRowNew
              v-for="(record, index) in records"
              :key="record.id"
              :data-testid="`StorageJournal-Row-${record.id}`"
            >
              <YTableTd
                class="storage-journal-page__td storage-journal-page__td_center"
              >
                {{ index + 1 }}
              </YTableTd>
              <YTableTd class="storage-journal-page__td">
                {{ formatDate(record.createdAt) }}
              </YTableTd>
              <YTableTd class="storage-journal-page__td">
                {{ getUserName(record) }}
              </YTableTd>
              <YTableTd class="storage-journal-page__td">
                {{ MODE_LABELS[record.journal] }}
              </YTableTd>
              <YTableTd class="storage-journal-page__td">
                {{ getEventLabel(record) }}
              </YTableTd>
              <YTableTd class="storage-journal-page__td">
                {{ getObjectLabel(record) }}
              </YTableTd>
              <YTableTd class="storage-journal-page__td">
                {{ record.action }}
              </YTableTd>
              <YTableTd class="storage-journal-page__td">
                {{ record.success ? 'Успешно' : 'Ошибка' }}
              </YTableTd>
            </YTableRowNew>
          </template>
        </YTableNew>
      </div>

      <div class="storage-journal-page__buttons">
        <YButton
          data-testid="StorageJournal-Refresh"
          size="small"
          type="outline"
          @click="reload"
        >
          Обновить
        </YButton>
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
import { handleScroll } from '@/utils/pagination';
import { showMessage } from '@/utils';

defineOptions({ name: 'StorageJournalPage' });

const journalsApi = useJournalsApi();
const usersStore = useUsersStore();

const EVENT_LABELS: Record<string, string> = {
  variable_change: 'Изменение переменной',
  cycle_start: 'Запуск цикла',
  cycle_stop: 'Остановка цикла',
  cycle_pause: 'Пауза цикла',
  cycle_resume: 'Продолжение цикла',
  cycle_complete: 'Завершение цикла',
  operation_start: 'Запуск действия',
  operation_stop: 'Остановка действия',
  operation_complete: 'Завершение действия',
  operation_error: 'Ошибка действия',
  mode_change: 'Изменение режима работы',
  manual_action: 'Действие в ручном режиме'
};

const MODE_LABELS: Record<ProductionJournalMode, string> = {
  auto: 'Автоматический',
  manual: 'Ручной'
};

const records = ref<IProductionJournalRecord[]>([]);
const users = ref<IUser[]>([]);
const count = ref(0);
const page = ref(1);
const limit = ref(50);
const isLoading = ref(false);
const eventFilter = ref('');
const userFilter = ref('');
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
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString('ru-RU');
};

const getUserName = (record: IProductionJournalRecord): string => {
  if (!record.user) return record.userId ? `#${record.userId}` : 'Система';
  return record.user.login || `#${record.user.id}`;
};

const getEventLabel = (record: IProductionJournalRecord): string => {
  const eventType = String(record.details?.eventType ?? '');
  return EVENT_LABELS[eventType] ?? 'Производственное событие';
};

const getObjectLabel = (record: IProductionJournalRecord): string => {
  const details = record.details;
  if (!details) return '—';
  if (details.variableId) {
    return details.variableName
      ? `Переменная «${details.variableName}»`
      : `Переменная #${details.variableId}`;
  }
  if (details.cycleId) return `Цикл #${details.cycleId}`;
  if (details.operationId) {
    return details.operationName
      ? `Действие «${details.operationName}»`
      : `Действие #${details.operationId}`;
  }
  if (details.blockId) {
    return details.blockName
      ? `Блок «${details.blockName}»`
      : `Блок #${details.blockId}`;
  }
  return '—';
};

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
    const response = await journalsApi.fetchProductionJournal({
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
    const message =
      error instanceof Error && error.message
        ? error.message
        : 'Не удалось загрузить журнал Хранилища';
    showMessage('', message, 'e');
  } finally {
    isLoading.value = false;
  }
};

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
  reload();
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
.storage-journal-page__filters {
  display: flex;
  align-items: flex-end;
  flex-wrap: nowrap;
  gap: 10px;
  overflow: visible;
  margin-bottom: 10px;
}

.storage-journal-page__filter {
  flex: 0 0 auto;
  width: fit-content;
  min-width: 0;
}

.storage-journal-page__filter :deep(.filter__header) {
  --filter-padding: 0 10px;
  height: 44px;
}

.storage-journal-page__list-wrapper {
  padding: 15px 3px 12px 12px;
  border-radius: 5px;
  background-color: var(--white);
}

.storage-journal-page__table {
  height: calc(100vh - 360px);
}

.storage-journal-page__th {
  line-height: 100%;
  word-wrap: break-word;
  --th-vertical-padding: 18px;
  --th-horizontal-padding: 6px;
}

.storage-journal-page__td {
  padding: 8px 6px;
  hyphens: auto;
  vertical-align: top;
}

.storage-journal-page__td_center {
  text-align: center;
}

.storage-journal-page__buttons {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  height: 40px;
}
</style>
