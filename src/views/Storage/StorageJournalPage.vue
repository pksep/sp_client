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
        <div class="reports-page__mode-filter">
          <YSwitch
            class="reports-page__mode-switch"
            data-testid="StorageJournal-ModeSwitch"
            :default-value="REPORT_SECTIONS[0].title"
            :items="MODE_SWITCH_ITEMS"
            @change="onModeSwitchChange"
          />
        </div>
      </div>

      <div class="reports-page__sections">
        <YCard
          class="reports-page__section"
          :data-testid="`Reports-${activeMode}-Sessions`"
        >
          <header class="reports-page__section-header">
            <h2 class="reports-page__section-title">Сеансы пользователей</h2>
            <YBadges
              disabled
              readonly
              :text="`${sessionState[activeMode].count} сеансов`"
              :type="activeSection.badgeType"
            />
          </header>

          <div class="reports-page__table-wrapper">
            <YTableNew
              class="reports-page__table reports-page__sessions-table"
              is-show-vertical-scroll
              @unmount-scroll="
                event => callSessionPagination(activeMode, event)
              "
            >
              <template #head>
                <YHeadTableRowNew>
                  <YTableTh class="reports-page__th">Вход</YTableTh>
                  <YTableTh class="reports-page__th">Выход</YTableTh>
                  <YTableTh class="reports-page__th">Длительность</YTableTh>
                  <YTableTh class="reports-page__th">Пользователь</YTableTh>
                  <YTableTh class="reports-page__th">Состояние</YTableTh>
                  <YTableTh class="reports-page__th">Подробности</YTableTh>
                  <YTableTh
                    v-if="activeMode === 'auto'"
                    class="reports-page__th"
                  >
                    Движение графиков
                  </YTableTh>
                </YHeadTableRowNew>
              </template>

              <template #body>
                <YTableRowNew
                  v-for="session in sessionState[activeMode].records"
                  :key="session.id"
                  :data-testid="`Reports-${activeMode}-Session-${session.id}`"
                >
                  <YTableTd class="reports-page__td">
                    {{ formatDate(session.startedAt) }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    {{ session.endedAt ? formatDate(session.endedAt) : '—' }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    {{ getSessionDuration(session) }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    {{ getSessionUserName(session) }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    <YBadges
                      disabled
                      readonly
                      :text="getSessionStatus(session).label"
                      :type="getSessionStatus(session).badgeType"
                    />
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    <YButton
                      :aria-expanded="selectedSessionId === session.id"
                      :size="SizesEnum.small"
                      :type="ButtonTypeEnum.outline"
                      @click="selectSession(session)"
                    >
                      {{
                        selectedSessionId === session.id ? 'Скрыть' : 'События'
                      }}
                    </YButton>
                  </YTableTd>
                  <YTableTd
                    v-if="activeMode === 'auto'"
                    class="reports-page__td"
                  >
                    <YButton
                      :disabled="
                        !session.chartRuns?.length ||
                        exportingSessionId !== null
                      "
                      :size="SizesEnum.small"
                      :type="ButtonTypeEnum.outline"
                      @click="exportSessionChartHistory(session)"
                    >
                      {{
                        exportingSessionId === session.id
                          ? 'Подготовка...'
                          : session.chartRuns?.length
                            ? 'Скачать Excel'
                            : 'Нет графиков'
                      }}
                    </YButton>
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>

            <div
              v-if="
                !sessionState[activeMode].isLoading &&
                sessionState[activeMode].records.length === 0
              "
              class="reports-page__empty"
            >
              За выбранный период сеансов нет
            </div>
          </div>

          <div v-if="selectedSession" class="reports-page__session-details">
            <h3 class="reports-page__details-title">
              События сеанса · {{ getSessionUserName(selectedSession) }} ·
              {{ formatDate(selectedSession.startedAt) }}
            </h3>

            <div class="reports-page__table-wrapper">
              <YTableNew
                class="reports-page__table reports-page__events-table"
                is-show-vertical-scroll
                @unmount-scroll="() => {}"
              >
                <template #head>
                  <YHeadTableRowNew>
                    <YTableTh class="reports-page__th">Дата и время</YTableTh>
                    <YTableTh class="reports-page__th">Источник</YTableTh>
                    <YTableTh class="reports-page__th">Событие</YTableTh>
                    <YTableTh class="reports-page__th">Объект</YTableTh>
                    <YTableTh class="reports-page__th">Было</YTableTh>
                    <YTableTh class="reports-page__th">Стало</YTableTh>
                    <YTableTh class="reports-page__th">Результат</YTableTh>
                  </YHeadTableRowNew>
                </template>

                <template #body>
                  <YTableRowNew
                    v-for="record in sessionEvents.records"
                    :key="record.id"
                  >
                    <YTableTd class="reports-page__td">
                      {{ formatDate(record.createdAt) }}
                    </YTableTd>
                    <YTableTd class="reports-page__td">
                      {{ getEventSource(record) }}
                    </YTableTd>
                    <YTableTd class="reports-page__td">
                      <div class="reports-page__event">
                        <span class="reports-page__event-label">
                          {{ getEventLabel(record) }}
                        </span>
                        <span class="reports-page__event-description">
                          {{ getEventDescription(record) }}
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
                        :text="getEventResult(record).label"
                        :type="getEventResult(record).badgeType"
                      />
                    </YTableTd>
                  </YTableRowNew>
                </template>
              </YTableNew>

              <div
                v-if="
                  !sessionEvents.isLoading && sessionEvents.records.length === 0
                "
                class="reports-page__empty"
              >
                В этом сеансе событий нет
              </div>
            </div>

            <YButton
              v-if="sessionEvents.count > sessionEvents.records.length"
              :disabled="sessionEvents.isLoading"
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.outline"
              @click="loadMoreSessionEvents"
            >
              Показать ещё
            </YButton>
          </div>
        </YCard>

        <YCard
          v-if="journalState[activeMode].count > 0"
          class="reports-page__section"
          :data-testid="`Reports-${activeMode}-Unassigned`"
        >
          <header class="reports-page__section-header">
            <h2 class="reports-page__section-title">События вне сеансов</h2>
            <YBadges
              disabled
              readonly
              :text="`${journalState[activeMode].count} событий`"
              :type="activeSection.badgeType"
            />
          </header>

          <div class="reports-page__table-wrapper">
            <YTableNew
              class="reports-page__table"
              is-show-vertical-scroll
              @unmount-scroll="event => callPagination(activeMode, event)"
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
                  v-for="(record, index) in journalState[activeMode].records"
                  :key="record.id"
                  :data-testid="`Reports-${activeMode}-Row-${record.id}`"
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
                        {{ getEventDescription(record) }}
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
                      :text="getEventResult(record).label"
                      :type="getEventResult(record).badgeType"
                    />
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>

            <div
              v-if="
                !journalState[activeMode].isLoading &&
                journalState[activeMode].records.length === 0
              "
              class="reports-page__empty"
            >
              За выбранный период событий нет
            </div>
          </div>
        </YCard>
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
  Switch as YSwitch,
  type IRangeForDatePicker
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import useJournalsApi, {
  type IProductionJournalRecord,
  type IWorkModeSession,
  type ProductionJournalMode
} from '@/api/journals';
import { useUsersStore } from '@/stores/users';
import type { IUser } from '@/stores/interfaces/users';
import { showMessage } from '@/utils';
import useAutomaticChartHistoryApi from '@/api/automatic-chart-history';

defineOptions({ name: 'StorageJournalPage' });

interface JournalSectionState {
  records: IProductionJournalRecord[];
  count: number;
  page: number;
  isLoading: boolean;
  isScrolling: boolean;
}

interface SessionSectionState {
  records: IWorkModeSession[];
  count: number;
  page: number;
  isLoading: boolean;
  isScrolling: boolean;
}

interface SessionEventsState {
  records: IProductionJournalRecord[];
  count: number;
  page: number;
  isLoading: boolean;
}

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

const MODE_SWITCH_ITEMS = REPORT_SECTIONS.map(section => section.title);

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
  mode_exit: 'Выход из режима',
  mode_change: 'Изменение режима работы',
  manual_action: 'Команда оператора'
};

const MODE_LABELS: Record<ProductionJournalMode, string> = {
  auto: 'Автоматический',
  manual: 'Ручной'
};

const journalsApi = useJournalsApi();
const chartHistoryApi = useAutomaticChartHistoryApi();
const usersStore = useUsersStore();
const users = ref<IUser[]>([]);
const userFilter = ref('');
const dateRange = reactive<IRangeForDatePicker>({ start: null, end: null });
const limit = 50;
const exportingSessionId = ref<number | null>(null);
const activeMode = ref<ProductionJournalMode>('manual');
const activeSection = computed(
  () => REPORT_SECTIONS.find(section => section.mode === activeMode.value)!
);
const selectedSessionId = ref<number | null>(null);
const now = ref(Date.now());
let clockTimer: ReturnType<typeof setInterval> | null = null;
let sessionEventsRequestId = 0;
const sessionRequestIds: Record<ProductionJournalMode, number> = {
  manual: 0,
  auto: 0
};
const journalRequestIds: Record<ProductionJournalMode, number> = {
  manual: 0,
  auto: 0
};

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

const createSessionSectionState = (): SessionSectionState => ({
  records: [],
  count: 0,
  page: 1,
  isLoading: false,
  isScrolling: false
});

const sessionState = reactive<
  Record<ProductionJournalMode, SessionSectionState>
>({
  manual: createSessionSectionState(),
  auto: createSessionSectionState()
});

const sessionEvents = reactive<SessionEventsState>({
  records: [],
  count: 0,
  page: 1,
  isLoading: false
});

const selectedSession = computed<IWorkModeSession | null>(
  () =>
    sessionState[activeMode.value].records.find(
      session => session.id === selectedSessionId.value
    ) ?? null
);

const userFilterOptions = computed(() =>
  users.value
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

const normalizeUserName = (value?: string | null): string => {
  const words = value?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (words.length > 1 && words.every(word => word === words[0])) {
    return words[0];
  }

  return words.join(' ');
};

const getUserName = (record: IProductionJournalRecord): string => {
  if (!record.user) return record.userId ? `#${record.userId}` : 'Система';

  const name =
    normalizeUserName(record.user.initial) || record.user.login?.trim();
  const serviceNumber = record.user.serviceNumber?.trim();

  if (name && serviceNumber) return `${name} (таб. № ${serviceNumber})`;
  if (name) return name;
  if (serviceNumber) return `Таб. № ${serviceNumber}`;

  return `#${record.user.id}`;
};

const getSessionUserName = (session: IWorkModeSession): string => {
  if (!session.user) return `#${session.userId}`;

  const name =
    normalizeUserName(session.user.initial) || session.user.login?.trim();
  const serviceNumber = session.user.serviceNumber?.trim();

  if (name && serviceNumber) return `${name} (таб. № ${serviceNumber})`;
  if (name) return name;
  if (serviceNumber) return `Таб. № ${serviceNumber}`;

  return `#${session.userId}`;
};

const getSessionStatus = (
  session: IWorkModeSession
): { label: string; badgeType: 'green' | 'blue' | 'orange' } => {
  if (session.endedAt) return { label: 'Завершён', badgeType: 'green' };

  const lastSeenAt = new Date(session.lastSeenAt).getTime();
  if (
    session.closedReason === 'interrupted' ||
    !Number.isFinite(lastSeenAt) ||
    now.value - lastSeenAt > 180_000
  ) {
    return { label: 'Выход не зафиксирован', badgeType: 'orange' };
  }

  return { label: 'В работе', badgeType: 'blue' };
};

const getSessionDuration = (session: IWorkModeSession): string => {
  if (getSessionStatus(session).label === 'Выход не зафиксирован') {
    return '—';
  }

  const start = new Date(session.startedAt).getTime();
  const end = session.endedAt ? new Date(session.endedAt).getTime() : now.value;
  if (!Number.isFinite(start) || !Number.isFinite(end)) return '—';

  const seconds = Math.max(0, Math.floor((end - start) / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours) return `${hours} ч ${minutes} мин`;
  if (minutes) return `${minutes} мин`;
  return `${seconds} сек`;
};

const getEventType = (record: IProductionJournalRecord): string =>
  String(record.details?.eventType ?? '');

const isLegacyStoppedCycle = (record: IProductionJournalRecord): boolean =>
  getEventType(record) === 'cycle_stop' &&
  !record.success &&
  !record.details?.error &&
  /остановлен/i.test(record.action);

const getEventLabel = (record: IProductionJournalRecord): string => {
  if (isLegacyStoppedCycle(record)) return 'Прерывание выполнения';

  return EVENT_LABELS[getEventType(record)] ?? 'Производственное событие';
};

const getCycleName = (record: IProductionJournalRecord): string | null => {
  const savedName = record.details?.cycleName;
  if (typeof savedName === 'string' && savedName.trim()) {
    return savedName.trim();
  }

  const cycleId = record.details?.cycleId;
  if (!cycleId) return null;

  const sessionRun = selectedSession.value?.chartRuns?.find(
    run => run.cycleId === cycleId
  );
  if (sessionRun?.cycleName) return sessionRun.cycleName;

  const relatedStart = sessionEvents.records.find(
    event =>
      event.details?.cycleId === cycleId &&
      getEventType(event) === 'cycle_start'
  );
  const startAction = relatedStart?.action.match(/^Запущен цикл (.+)$/i);

  if (startAction?.[1]) return startAction[1].trim();

  const stoppedAction = record.action.match(/^Цикл (.+) остановлен$/i);
  if (stoppedAction?.[1] && stoppedAction[1] !== 'аварийно') {
    return stoppedAction[1].trim();
  }

  return null;
};

const getEventDescription = (record: IProductionJournalRecord): string => {
  const cycleName = getCycleName(record);
  const eventType = getEventType(record);

  if (isLegacyStoppedCycle(record)) {
    return cycleName
      ? `Выполнение цикла «${cycleName}» прервано командой СТОП`
      : 'Выполнение цикла прервано командой СТОП';
  }
  if (eventType === 'cycle_stop' && record.success) {
    return cycleName
      ? `Цикл «${cycleName}» остановлен оператором`
      : 'Цикл остановлен оператором';
  }

  const error = record.details?.error;
  if (typeof error === 'string' && error.trim()) {
    return `${record.action}: ${error}`;
  }

  return record.action;
};

const getEventResult = (
  record: IProductionJournalRecord
): { label: string; badgeType: 'green' | 'orange' | 'red' } => {
  if (
    isLegacyStoppedCycle(record) ||
    (record.success &&
      ['cycle_stop', 'operation_stop'].includes(getEventType(record)))
  ) {
    return { label: 'Остановлено', badgeType: 'orange' };
  }

  return record.success
    ? { label: 'Успешно', badgeType: 'green' }
    : { label: 'Ошибка', badgeType: 'red' };
};

const getEventSource = (record: IProductionJournalRecord): string => {
  const operatorEvents = [
    'mode_enter',
    'mode_exit',
    'mode_change',
    'manual_action',
    'cycle_start',
    'cycle_stop',
    'cycle_pause',
    'cycle_resume'
  ];

  return operatorEvents.includes(getEventType(record)) &&
    !isLegacyStoppedCycle(record)
    ? 'Пользователь'
    : 'Процесс';
};

const getObjectLabel = (record: IProductionJournalRecord): string => {
  const details = record.details;

  if (!details) return '—';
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
  if (details.cycleId) {
    const cycleName = getCycleName(record);

    return cycleName ? `Цикл «${cycleName}»` : `Цикл #${details.cycleId}`;
  }
  if (details.blockId) {
    return details.blockName
      ? `Блок «${details.blockName}»`
      : `Блок #${details.blockId}`;
  }
  if (getEventType(record) === 'mode_change') return 'Режим работы';
  if (['mode_enter', 'mode_exit'].includes(getEventType(record))) {
    return `${formatValue(details.workMode)} режим`;
  }
  if (record.action.toLowerCase().includes('поддержания давления')) {
    return 'Поддержание давления';
  }

  return '—';
};

const formatValue = (value: unknown): string => {
  if (value === null || value === undefined || value === '') {
    return '—';
  }
  if (value === true) return 'Включено';
  if (value === false) return 'Выключено';
  if (value === 'manual') return MODE_LABELS.manual;
  if (value === 'auto') return MODE_LABELS.auto;
  if (value === 'running') return 'В работе';
  if (value === 'paused') return 'На паузе';
  if (value === 'stopped') return 'Остановлен';
  if (value === 'completed') return 'Завершён';
  if (value === 'error') return 'Ошибка';

  return String(value);
};

const getPreviousValue = (record: IProductionJournalRecord): string => {
  const details = record.details;

  if (!details) return '—';
  if (getEventType(record) === 'mode_change') {
    return formatValue(details.previousWorkMode);
  }

  if (details.previousValue !== undefined) {
    return formatValue(details.previousValue);
  }

  if (details.previousStatus !== undefined) {
    return formatValue(details.previousStatus);
  }

  const transitions: Record<string, string> = {
    mode_enter: 'Закрыт',
    mode_exit: 'Открыт',
    cycle_start: 'Не запущен',
    cycle_resume: 'На паузе',
    cycle_pause: 'В работе',
    cycle_stop: 'В работе',
    cycle_complete: 'В работе',
    operation_start: 'Не выполняется',
    operation_complete: 'В работе',
    operation_stop: 'В работе',
    operation_error: 'В работе'
  };

  return transitions[getEventType(record)] ?? '—';
};

const getNewValue = (record: IProductionJournalRecord): string => {
  const details = record.details;

  if (!details) return '—';
  if (getEventType(record) === 'mode_change') {
    return formatValue(details.workMode);
  }
  if (getEventType(record) === 'manual_action' && 'enabled' in details) {
    return formatValue(details.enabled);
  }

  if (details.newValue !== undefined || details.value !== undefined) {
    return formatValue(details.newValue ?? details.value);
  }

  if (details.newStatus !== undefined) {
    return formatValue(details.newStatus);
  }

  const transitions: Record<string, string> = {
    mode_enter: 'Открыт',
    mode_exit: 'Закрыт',
    cycle_start: 'В работе',
    cycle_resume: 'В работе',
    cycle_pause: 'На паузе',
    cycle_stop:
      record.success || isLegacyStoppedCycle(record) ? 'Остановлен' : 'Ошибка',
    cycle_complete: 'Завершён',
    operation_start: 'В работе',
    operation_complete: 'Выполнено',
    operation_stop: 'Остановлено',
    operation_error: 'Ошибка'
  };

  return transitions[getEventType(record)] ?? '—';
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
  if (append && state.isLoading) return;

  const requestId = ++journalRequestIds[mode];
  state.isLoading = true;

  try {
    const response = await journalsApi.fetchJournal(mode, {
      page: state.page,
      limit,
      withoutSession: true,
      userId: Number(userFilter.value) || undefined,
      ...buildDateParams()
    });
    const rows = response.rows ?? [];

    if (requestId !== journalRequestIds[mode]) return;

    state.records = append ? [...state.records, ...rows] : rows;
    state.count = response.count ?? 0;
  } catch (error) {
    if (requestId !== journalRequestIds[mode]) return;
    if (append) state.page -= 1;

    const modeLabel = MODE_LABELS[mode].toLowerCase();
    const message =
      error instanceof Error && error.message
        ? error.message
        : `Не удалось загрузить отчёт: ${modeLabel} режим`;

    showMessage('', message, 'e');
  } finally {
    if (requestId === journalRequestIds[mode]) state.isLoading = false;
  }
};

const loadSessions = async (
  mode: ProductionJournalMode,
  append = false
): Promise<void> => {
  const state = sessionState[mode];
  if (append && state.isLoading) return;

  const requestId = ++sessionRequestIds[mode];
  state.isLoading = true;

  try {
    const response = await journalsApi.fetchSessions(mode, {
      page: state.page,
      limit,
      userId: Number(userFilter.value) || undefined,
      ...buildDateParams()
    });

    if (requestId !== sessionRequestIds[mode]) return;

    state.records = append
      ? [...state.records, ...(response.rows ?? [])]
      : response.rows ?? [];
    state.count = response.count ?? 0;
  } catch (error) {
    if (requestId !== sessionRequestIds[mode]) return;
    if (append) state.page -= 1;

    showMessage(
      '',
      error instanceof Error && error.message
        ? error.message
        : 'Не удалось загрузить сеансы режима',
      'e'
    );
  } finally {
    if (requestId === sessionRequestIds[mode]) state.isLoading = false;
  }
};

const loadSessionEvents = async (
  mode: ProductionJournalMode,
  sessionId: number,
  append = false
): Promise<void> => {
  if (append && sessionEvents.isLoading) return;

  const requestId = ++sessionEventsRequestId;
  sessionEvents.isLoading = true;

  try {
    const response = await journalsApi.fetchSessionEvents(mode, sessionId, {
      page: sessionEvents.page,
      limit
    });

    if (
      requestId !== sessionEventsRequestId ||
      selectedSessionId.value !== sessionId ||
      activeMode.value !== mode
    ) {
      return;
    }

    sessionEvents.records = append
      ? [...sessionEvents.records, ...(response.rows ?? [])]
      : response.rows ?? [];
    sessionEvents.count = response.count ?? 0;
  } catch (error) {
    if (requestId !== sessionEventsRequestId) return;
    if (append) sessionEvents.page -= 1;

    showMessage(
      '',
      error instanceof Error && error.message
        ? error.message
        : 'Не удалось загрузить события сеанса',
      'e'
    );
  } finally {
    if (requestId === sessionEventsRequestId) {
      sessionEvents.isLoading = false;
    }
  }
};

const selectSession = (session: IWorkModeSession): void => {
  if (selectedSessionId.value === session.id) {
    selectedSessionId.value = null;
    sessionEventsRequestId += 1;
    sessionEvents.isLoading = false;
    return;
  }

  sessionEventsRequestId += 1;
  selectedSessionId.value = session.id;
  sessionEvents.records = [];
  sessionEvents.count = 0;
  sessionEvents.page = 1;
  void loadSessionEvents(activeMode.value, session.id);
};

const loadMoreSessionEvents = (): void => {
  if (!selectedSession.value || sessionEvents.isLoading) return;

  sessionEvents.page += 1;
  void loadSessionEvents(activeMode.value, selectedSession.value.id, true);
};

const selectMode = (mode: ProductionJournalMode): void => {
  if (activeMode.value === mode) return;

  activeMode.value = mode;
  selectedSessionId.value = null;
  sessionEventsRequestId += 1;
  sessionEvents.isLoading = false;
  sessionState[mode].page = 1;
  journalState[mode].page = 1;
  void Promise.all([loadSessions(mode), loadJournal(mode)]);
};

const onModeSwitchChange = ({ value }: { value: string }): void => {
  const section = REPORT_SECTIONS.find(item => item.title === value);
  if (section) selectMode(section.mode);
};

const reloadAll = async (): Promise<void> => {
  selectedSessionId.value = null;
  sessionEventsRequestId += 1;
  sessionEvents.isLoading = false;
  sessionState[activeMode.value].page = 1;
  journalState[activeMode.value].page = 1;

  await Promise.all([
    loadSessions(activeMode.value),
    loadJournal(activeMode.value)
  ]);
};

const callSessionPagination = async (
  mode: ProductionJournalMode,
  event: Event
): Promise<void> => {
  const state = sessionState[mode];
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
    await loadSessions(mode, true);
  } finally {
    state.isScrolling = false;
  }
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

const exportSessionChartHistory = async (
  session: IWorkModeSession
): Promise<void> => {
  if (exportingSessionId.value !== null || !session.chartRuns?.length) return;

  exportingSessionId.value = session.id;

  try {
    const blob = await chartHistoryApi.exportSession(session.id);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const date = new Date(session.startedAt).toISOString().slice(0, 10);

    link.href = url;
    link.download = `графики-сеанс-${session.id}-${date}.xlsx`;
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    showMessage(
      '',
      error instanceof Error && error.message
        ? error.message
        : 'Не удалось скачать движение графиков за сеанс',
      'e'
    );
  } finally {
    exportingSessionId.value = null;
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
  clockTimer = setInterval((): void => {
    now.value = Date.now();
  }, 30_000);

  try {
    users.value = (await usersStore.getAllUsersList()) ?? [];
  } catch {
    users.value = [];
  }

  await reloadAll();
});

onUnmounted((): void => {
  if (clockTimer !== null) clearInterval(clockTimer);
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

.reports-page__mode-filter {
  display: flex;
  flex: 0 0 auto;
}

.reports-page__mode-switch {
  min-height: 44px;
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

.reports-page__session-details {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 9px 4px 0;
  border-top: 1px solid var(--text-neutral-color);
}

.reports-page__details-title {
  margin: 0;
  color: var(--text-color);
  font-size: 14px;
  font-weight: 600;
}

.reports-page__events-table {
  height: 320px;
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
