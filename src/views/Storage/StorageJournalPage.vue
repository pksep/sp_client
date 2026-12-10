<template>
  <BasePage
    class="reports-page"
    data-testid="StorageJournalPage"
    :class="{
      'viewport-table-page': view !== 'Таблицы' || !selectedSession
    }"
  >
    <template #title>Отчёты</template>

    <template #default>
      <div class="reports-page__toolbar" data-testid="ReportsToolbar">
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
          <YSwitch
            class="reports-page__mode-switch"
            data-testid="StorageJournal-ViewSwitch"
            :default-value="view"
            :items="VIEW_SWITCH_ITEMS"
            @change="changeView"
          />
          <div v-if="view === 'Таблицы'" class="reports-page__mode-filter">
            <YSwitch
              class="reports-page__mode-switch"
              data-testid="StorageJournal-ModeSwitch"
              :default-value="activeSection.title"
              :items="MODE_SWITCH_ITEMS"
              @change="onModeSwitchChange"
            />
          </div>
        </div>
        <div class="reports-page__tools">
          <div
            v-if="view === 'График'"
            ref="chartTools"
            class="reports-page__chart-tools"
          />
          <div class="reports-page__export-actions">
            <YButton
              v-if="view === 'Таблицы' && tableLoadFailed"
              :size="SizesEnum.small"
              @click="retryTableLoad"
            >Повторить загрузку</YButton>
            <YButton
              data-testid="Reports-ExportExcel"
              :disabled="
                reportExport !== null || (view === 'График' ? !timeline?.canExport : sessionState[activeMode].isLoading)
              "
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.primary"
              @click="exportReport('excel')"
            >
              {{ reportExport === 'excel' ? 'Подготовка...' : 'Экспорт Excel' }}
            </YButton>
            <YButton
              data-testid="Reports-Print"
              :disabled="
                reportExport !== null ||
                (view === 'График' ? !timeline?.canExport : !tablesReadyToPrint)
              "
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.primary"
              @click="exportReport('print')"
            >
              {{ reportExport === 'print' ? 'Подготовка...' : 'Печать' }}
            </YButton>
          </div>
        </div>
      </div>

      <ReportsTimeline
        ref="timeline"
        v-if="view === 'График'"
        :range="dateRange"
        :toolbar="chartTools"
        :initial-time="graphTime"
        :initial-session="graphSession"
        :user-id="userFilter"
      />

      <div
        v-show="view === 'Таблицы'"
        class="reports-page__sections"
        :class="{ 'reports-page__sections_expanded': selectedSession }"
      >
        <section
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

          <div ref="sessionTable" class="reports-page__table-wrapper">
            <YTableNew
              class="reports-page__table reports-page__sessions-table"
              is-show-horizontal-scroll
              is-show-vertical-scroll
              @unmount-scroll="
                event => callSessionPagination(activeMode, event)
              "
            >
              <template #head>
                <YHeadTableRowNew>
                  <YTableTh
                    role="columnheader"
                    scope="col"
                    class="reports-page__th"
                    >Начало сеанса</YTableTh
                  >
                  <YTableTh
                    role="columnheader"
                    scope="col"
                    class="reports-page__th"
                    >Конец сеанса</YTableTh
                  >
                  <YTableTh
                    role="columnheader"
                    scope="col"
                    class="reports-page__th"
                    >Пользователь</YTableTh
                  >
                  <YTableTh
                    role="columnheader"
                    scope="col"
                    v-if="activeMode === 'auto'"
                    class="reports-page__th"
                    >Название цикла</YTableTh
                  >
                  <YTableTh
                    role="columnheader"
                    scope="col"
                    class="reports-page__th"
                    title="Сеанс активен, пока открыта хотя бы одна вкладка этого режима"
                  >
                    Состояние
                  </YTableTh>
                  <YTableTh
                    role="columnheader"
                    scope="col"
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
                  class="reports-page__session-row"
                  @click="selectSession(session)"
                  :data-testid="`Reports-${activeMode}-Session-${session.id}`"
                  :type="
                    selectedSessionId === session.id ? 'selected' : undefined
                  "
                >
                  <YTableTd class="reports-page__td">
                    <button
                      type="button"
                      class="reports-page__session-link"
                      :aria-expanded="selectedSessionId === session.id"
                      :aria-label="`Подробности сеанса · ${getSessionUserName(session)} · ${formatDate(session.startedAt)}`"
                      @click.stop="selectSession(session)"
                    >
                      {{ formatDate(session.startedAt) }}
                    </button>
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    {{ session.endedAt ? formatDate(session.endedAt) : '-' }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    {{ getSessionUserName(session) }}
                  </YTableTd>
                  <YTableTd
                    v-if="activeMode === 'auto'"
                    class="reports-page__td"
                  >
                    {{ getCycleNames(session) }}
                  </YTableTd>
                  <YTableTd class="reports-page__td">
                    <YBadges
                      disabled
                      readonly
                      :text="getSessionStatus(session).label"
                      :type="getSessionStatus(session).badgeType"
                    />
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
                      @click.stop="exportSessionChartHistory(session)"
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
          </div>

          <details
            v-if="unassignedEvents.length || unassignedHasMore"
            class="reports-page__unassigned"
          >
            <summary>Аварии вне сеансов ({{ unassignedEvents.length }})</summary>
            <ul>
              <li v-for="event in unassignedEvents" :key="event.id">
                <button
                  type="button"
                  class="reports-page__time-link"
                  @click="openGraph(event.createdAt)"
                >
                  {{ formatEventDate(event.createdAt) }}
                </button>
                · {{ emergencyDescription(event) }}
              </li>
            </ul>
            <YButton
              v-if="unassignedHasMore"
              :size="SizesEnum.small"
              :disabled="unassignedLoading"
              @click="loadUnassigned(true)"
              >Показать ещё</YButton
            >
          </details>

          <details v-if="systemAlarms.length" class="reports-page__unassigned">
            <summary>Системные аварии без привязки к сеансу</summary>
            <ul>
              <li v-for="alarm in systemAlarms" :key="alarm.id">
                <button
                  type="button"
                  class="reports-page__time-link"
                  @click="openGraph(alarm.createdAt)"
                >
                  {{ formatEventDate(alarm.createdAt) }}
                </button>
                · {{ alarm.title }} {{ alarm.description }}
              </li>
            </ul>
            <YButton
              v-if="systemAlarmCursor"
              :disabled="loadingSystemAlarms"
              :size="SizesEnum.small"
              @click="loadSystemAlarms(true)"
              >Показать ещё</YButton
            >
          </details>
          <hr v-if="selectedSession" class="reports-page__separator" />

          <div v-if="selectedSession" class="reports-page__session-details">
            <header class="reports-page__details-header">
              <h3 class="reports-page__details-title">
                {{ getSessionEventsTitle(selectedSession) }}
              </h3>

              <YButton
                :size="SizesEnum.small"
                @click="
                  openGraph(
                    tableTime ?? selectedSession.startedAt,
                    selectedSession
                  )
                "
                >На графике</YButton
              >
              <YButton
                v-if="sessionEvents.count > sessionEvents.records.length"
                class="reports-page__more-events"
                :disabled="sessionEvents.isLoading"
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                @click="loadMoreSessionEvents"
              >
                Показать ещё
              </YButton>
            </header>

            <p
              v-if="selectedSession.lastEmergency"
              class="reports-page__last-emergency"
            >
              <button
                class="reports-page__time-link"
                type="button"
                @click="
                  openGraph(
                    selectedSession.lastEmergency.createdAt,
                    selectedSession
                  )
                "
              >
                Последняя авария сеанса ·
                {{
                  formatEventDate(selectedSession.lastEmergency.createdAt)
                }}</button>
            </p>
            <div class="reports-page__table-wrapper">
              <YTableNew
                class="reports-page__table reports-page__events-table"
                is-show-horizontal-scroll
                is-show-vertical-scroll
                @unmount-scroll="() => {}"
              >
                <template #head>
                  <YHeadTableRowNew>
                    <YTableTh
                      role="columnheader"
                      scope="col"
                      class="reports-page__th"
                      >Дата и время</YTableTh
                    >
                    <YTableTh
                      role="columnheader"
                      scope="col"
                      class="reports-page__th"
                      >Источник</YTableTh
                    >
                    <YTableTh
                      role="columnheader"
                      scope="col"
                      class="reports-page__th"
                      >Событие</YTableTh
                    >
                    <YTableTh
                      role="columnheader"
                      scope="col"
                      class="reports-page__th"
                      >Объект</YTableTh
                    >
                    <YTableTh
                      role="columnheader"
                      scope="col"
                      class="reports-page__th"
                      >Было</YTableTh
                    >
                    <YTableTh
                      role="columnheader"
                      scope="col"
                      class="reports-page__th"
                      >Стало</YTableTh
                    >
                    <YTableTh
                      role="columnheader"
                      scope="col"
                      class="reports-page__th"
                      >Результат</YTableTh
                    >
                  </YHeadTableRowNew>
                </template>

                <template #body>
                  <YTableRowNew
                    v-for="record in sessionEvents.records"
                    tabindex="0"
                    @click="tableTime = record.createdAt"
                    @keydown.enter.prevent="tableTime = record.createdAt"
                    @keydown.space.prevent="tableTime = record.createdAt"
                    :key="record.id"
                  >
                    <YTableTd class="reports-page__td">
                      <time :datetime="record.createdAt">{{ formatEventDate(record.createdAt) }}</time>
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
            </div>
            <ReportVariableReadings
              v-if="tableTime && view === 'Таблицы'"
              :detail="tableWindow"
              :cursor="Date.parse(tableTime)"
              :from="Date.parse(selectedSession.startedAt)"
            />
          </div>
        </section>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  watch
} from 'vue';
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
import {
  reportUserName,
  emergencyDescription,
  getEventLabel,
  getEventResult,
  getEventSource,
  getPreviousValue,
  getNewValue,
  MODE_LABELS,
  getEventDescription as describeJournalEvent,
  getObjectLabel as describeJournalObject
} from '@/utils/journal-presentation';
import BasePage from '@/components/BasePage/BasePage.vue';
import ReportsTimeline from './ReportsTimeline.vue';
import ReportVariableReadings from './ReportVariableReadings.vue';
import { sampleTime } from '@/utils/report-series';
import { EXIT_FULLSCREEN_EVENT } from '@/utils/desktop';
import {
  fetchTimelineWindow,
  type TimelineWindow,
  type TimelineSession
} from '@/api/reports-timeline';
import { loadMonitoring, type MonitoringEvent } from '@/api/system-messages';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import useJournalsApi, {
  type IJournalUser,
  type IProductionJournalRecord,
  type IWorkModeSession,
  type IWorkModeSessionStatus,
  type ProductionJournalMode
} from '@/api/journals';
import { showMessage } from '@/utils';
import useAutomaticChartHistoryApi from '@/api/automatic-chart-history';
import {
  collectReportRows,
  downloadReport,
  getReportCutoff,
  printReport,
  type ReportDocument,
  type ReportSection
} from '@/utils/report-export';

defineOptions({ name: 'StorageJournalPage' });

type PageLoadStatus = 'pending' | 'ready' | 'failed';

interface SessionSectionState {
  status: PageLoadStatus;
  records: IWorkModeSession[];
  count: number;
  page: number;
  isLoading: boolean;
  isScrolling: boolean;
}

interface SessionEventsState {
  status: PageLoadStatus;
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
const VIEW_SWITCH_ITEMS = ['Таблицы', 'График'];
const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const preferenceKey = computed(() => 'sp:reports:view:' + auth.getAuth?.id);
const preferredView = ref('tables');
const view = computed(() => {
  const requested = route.query.view;
  if (requested === 'chart' || requested === 'network') return 'График';
  if (requested === 'tables') return 'Таблицы';

  return preferredView.value === 'chart' ? 'График' : 'Таблицы';
});
watch(
  [preferenceKey, () => route.query.view],
  ([key, value]) => {
    const explicit = value === 'network' ? 'chart' : value;
    if (auth.getAuth?.id != null) {
      if (explicit === 'chart' || explicit === 'tables') {
        preferredView.value = explicit;
        localStorage.setItem(key, explicit);
      } else {
        preferredView.value =
          localStorage.getItem(key) === 'chart' ? 'chart' : 'tables';
      }
    }
    if (value === 'network')
      void router.replace({ query: { ...route.query, view: 'chart' } });
  },
  { immediate: true }
);
const graphTime = ref<number>();
const graphSession = ref<TimelineSession>();
const tableTime = ref<string>();
const tableWindow = ref<TimelineWindow | null>(null);
function openGraph(time: string, session?: IWorkModeSession): void {
  const at = Date.parse(time);
  const end =
    session?.endedAt ??
    (session?.closeAfter && Date.parse(session.closeAfter) <= Date.now()
      ? session.closeAfter
      : session && (!session.closeAfter || session.closedReason)
        ? session.lastSeenAt
        : null);
  graphTime.value = at;
  graphSession.value =
    session &&
    Date.parse(session.startedAt) <= at &&
    (!end || at <= Date.parse(end))
      ? { ...session, name: getSessionUserName(session), endedAt: end }
      : undefined;
  void router.replace({ query: { ...route.query, view: 'chart' } });
}
const timeline = ref<InstanceType<typeof ReportsTimeline> | null>(null);
const chartTools = ref<HTMLElement | null>(null);
const changeView = ({ value }: { value: string }): void => {
  if (view.value === value) return;
  graphTime.value = undefined;
  graphSession.value = undefined;
  const next = value === 'График' ? 'chart' : 'tables';
  void router.replace({ query: { ...route.query, view: next } });
};

watch(view, next => {
  if (next === 'Таблицы') {
    window.dispatchEvent(new Event(EXIT_FULLSCREEN_EVENT));
    void reloadAll();
  }
});

const journalsApi = useJournalsApi();
const chartHistoryApi = useAutomaticChartHistoryApi();
const users = ref<IJournalUser[]>([]);
const userFilter = ref('');
const dateRange = reactive<IRangeForDatePicker>({ start: null, end: null });
const limit = 50;
const exportingSessionId = ref<number | null>(null);
const reportExport = ref<'excel' | 'print' | null>(null);
let isDisposed = false;
const activeMode = ref<ProductionJournalMode>('manual');
const activeSection = computed(
  () => REPORT_SECTIONS.find(section => section.mode === activeMode.value)!
);
const selectedSessionId = ref<number | null>(null);
const sessionTable = ref<HTMLDivElement | null>(null);
let clockTimer: ReturnType<typeof setInterval> | null = null;
let refreshingStatus = false;
let sessionEventsRequestId = 0;
const sessionRequestIds: Record<ProductionJournalMode, number> = {
  manual: 0,
  auto: 0
};

watch(
  [view, selectedSessionId, () => tableTime.value ? Math.floor(Date.parse(tableTime.value) / 60000) : null],
  async ([section, id, minute], _, onCleanup): Promise<void> => {
    tableWindow.value = null;
    if (section !== 'Таблицы' || id == null || minute == null) return;
    const controller = new AbortController();
    onCleanup(() => controller.abort());
    try {
      const data = await fetchTimelineWindow(
        {
          from: minute * 60000,
          to: (minute + 1) * 60000,
          mode: 'all',
          userId: ''
        },
        controller.signal
      );
      if (!controller.signal.aborted) tableWindow.value = data;
    } catch {
      if (!controller.signal.aborted)
        showMessage('', 'Не удалось загрузить показания', 'e');
    }
  }
);
const createSessionSectionState = (): SessionSectionState => ({
  status: 'pending',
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
  status: 'pending',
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

const sessionEventContext = computed(() => ({
  sessions: selectedSession.value ? [selectedSession.value] : [],
  events: sessionEvents.records
}));

const userFilterOptions = computed(() =>
  users.value
    .map(user => ({
      key: String(user.id),
      value: reportUserName(user) || `#${user.id}`
    }))
    .sort((left, right) => left.value.localeCompare(right.value, 'ru'))
);

const formatEventDate = (iso: string): string => {
  const at = Date.parse(iso);

  return Number.isFinite(at) ? sampleTime(at) : iso;
};

const formatDate = (iso: string): string => {
  const date = new Date(iso);

  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString('ru-RU');
};

const getSessionUserName = (session: IWorkModeSession): string => {
  if (!session.user) return `#${session.userId}`;

  const name = reportUserName(session.user);
  const serviceNumber = session.user.serviceNumber?.trim();

  if (name && serviceNumber) return `${name} (таб. № ${serviceNumber})`;
  if (name) return name;
  if (serviceNumber) return `Таб. № ${serviceNumber}`;

  return `#${session.userId}`;
};

const getSessionEventsTitle = (session: IWorkModeSession): string =>
  `События сеанса · ${getSessionUserName(session)} · ${formatDate(session.startedAt)}`;

const getSessionStatus = (
  session: IWorkModeSession
): { label: string; badgeType: 'green' | 'orange' | 'red' } => {
  const closed = session.endedAt || session.closedReason || !session.closeAfter;
  if (session.lastEmergency)
    return {
      label: closed ? 'Завершён с аварией' : 'Активный, была авария',
      badgeType: 'red'
    };

  return closed
    ? { label: 'Завершён', badgeType: 'orange' }
    : { label: 'Активный', badgeType: 'green' };
};

const getEventDescription = (record: IProductionJournalRecord): string =>
  describeJournalEvent(record, sessionEventContext.value);

const getObjectLabel = (record: IProductionJournalRecord): string =>
  describeJournalObject(record, sessionEventContext.value);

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

const buildSessionsSection = (
  name: string,
  sessions: readonly IWorkModeSession[],
  mode: ProductionJournalMode
): ReportSection => ({
  name,
  columns: [
    'Начало сеанса',
    'Конец сеанса',
    'Пользователь',
    ...(mode === 'auto' ? ['Название цикла'] : []),
    'Состояние',
    ...(mode === 'manual' ? [] : ['Движение графиков'])
  ],
  rows: sessions.map(session => [
    formatDate(session.startedAt),
    session.endedAt ? formatDate(session.endedAt) : '-',
    getSessionUserName(session),
    ...(mode === 'auto' ? [getCycleNames(session)] : []),
    [
      getSessionStatus(session).label,
      session.lastEmergency &&
        formatEventDate(session.lastEmergency.createdAt) +
          ' · ' +
          emergencyDescription(session.lastEmergency)
    ]
      .filter(Boolean)
      .join('\n'),
    ...(mode === 'manual' ? [] : [getChartHistoryStatus(session)])
  ])
});

const getCycleNames = (session: IWorkModeSession): string => {
  const names = [
    ...(session.cycleNames ?? []),
    ...(session.chartRuns ?? []).map(run => run.cycleName)
  ]
    .map(name => name.trim())
    .filter(Boolean);

  return [...new Set(names)].join(', ') || '-';
};

const getChartHistoryStatus = (session: IWorkModeSession): string => {
  if (session.mode === 'manual') return '-';

  return session.chartRuns?.length ? 'Графики доступны' : 'Нет графиков';
};

const buildEventsSection = (
  name: string,
  session: IWorkModeSession,
  events: readonly IProductionJournalRecord[]
): ReportSection => {
  const context = { sessions: [session], events };

  return {
    name,
    columns: [
      'Дата и время',
      'Источник',
      'Событие',
      'Объект',
      'Было',
      'Стало',
      'Результат'
    ],
    rows: events.map(record => [
      formatEventDate(record.createdAt),
      getEventSource(record),
      `${getEventLabel(record)}\n${describeJournalEvent(record, context)}`,
      describeJournalObject(record, context),
      getPreviousValue(record),
      getNewValue(record),
      getEventResult(record).label
    ])
  };
};

const systemAlarms = ref<MonitoringEvent[]>([]);
const systemAlarmCursor = ref<string | null>(null);
const loadingSystemAlarms = ref(false);
const systemAlarmsStatus = ref<PageLoadStatus>('pending');
let exportRequest: AbortController | undefined;
let systemAlarmRequest: AbortController | undefined;

function systemAlarmQuery(
  cursor?: string | null,
  dates = buildDateParams()
): URLSearchParams {
  const params = new URLSearchParams({ modes: 'false', severity: 'emergency' });
  if (dates.dateFrom) params.set('from', dates.dateFrom);
  const end = dates.dateTo;
  if (end) params.set('to', new Date(Date.parse(end) + 1).toISOString());
  if (cursor) params.set('cursor', cursor);
  return params;
}

async function loadSystemAlarms(append = false): Promise<void> {
  if (append && (loadingSystemAlarms.value || !systemAlarmCursor.value)) return;
  systemAlarmRequest?.abort();
  const request = new AbortController();
  systemAlarmRequest = request;
  if (!append) {
    systemAlarmsStatus.value = 'pending';
    systemAlarms.value = [];
    systemAlarmCursor.value = null;
  }
  loadingSystemAlarms.value = true;
  try {
    const page = await loadMonitoring(
      systemAlarmQuery(systemAlarmCursor.value),
      request.signal
    );
    if (request.signal.aborted) return;
    systemAlarms.value = append
      ? [...systemAlarms.value, ...page.rows]
      : page.rows;
    systemAlarmCursor.value = page.next;
    systemAlarmsStatus.value = 'ready';
  } catch {
    if (!request.signal.aborted) {
      if (!append) systemAlarmsStatus.value = 'failed';
      showMessage('', 'Не удалось загрузить системные аварии', 'e');
    }
  } finally {
    if (!request.signal.aborted) loadingSystemAlarms.value = false;
  }
}
watch(
  () => [view.value, dateRange.start, dateRange.end],
  () => {
    if (view.value === 'Таблицы') void loadSystemAlarms();
  },
  { immediate: true }
);
const unassignedEvents = ref<IProductionJournalRecord[]>([]);
const unassignedHasMore = ref(false);
const unassignedStatus = ref<PageLoadStatus>('pending');

const tableLoadStatuses = computed((): PageLoadStatus[] => [
  sessionState[activeMode.value].status,
  systemAlarmsStatus.value,
  unassignedStatus.value,
  ...(selectedSession.value ? [sessionEvents.status] : [])
]);

const tableLoadFailed = computed(() => tableLoadStatuses.value.includes('failed'));

const tablesReadyToPrint = computed((): boolean => {
  const sessions = sessionState[activeMode.value];

  return tableLoadStatuses.value.every(status => status === 'ready') &&
    !sessions.isLoading && (!selectedSession.value || !sessionEvents.isLoading);
});

function retryTableLoad(): void {
  const mode = activeMode.value;
  if (sessionState[mode].status === 'failed') void loadSessions(mode);
  else if (unassignedStatus.value === 'failed') void loadUnassigned();
  if (systemAlarmsStatus.value === 'failed') void loadSystemAlarms();
  if (selectedSession.value && sessionEvents.status === 'failed')
    void loadSessionEvents(mode, selectedSession.value.id);
}

function isUnassignedEmergency(event: IProductionJournalRecord): boolean {
  return event.isEmergency === true && event.sessionId == null;
}
const unassignedLoading = ref(false);
let unassignedRequest = 0;
let unassignedPage = 0;
let unassignedFetched = 0;

async function loadUnassigned(append = false): Promise<void> {
  if (append && unassignedLoading.value) return;
  const request = ++unassignedRequest;
  if (!append) {
    unassignedEvents.value = [];
    unassignedHasMore.value = false;
    unassignedStatus.value = 'pending';
    unassignedPage = 0;
    unassignedFetched = 0;
  }
  unassignedLoading.value = true;
  const page = unassignedPage + 1;

  try {
    const result = await journalsApi.fetchJournal(activeMode.value, {
      ...buildDateParams(),
      userId: Number(userFilter.value) || undefined,
      unassignedEmergencies: true,
      page,
      limit
    });
    if (request !== unassignedRequest || isDisposed) return;
    // Старый сервер может проигнорировать новый фильтр.
    const rows = result.rows.filter(isUnassignedEmergency);
    unassignedEvents.value = append
      ? [...unassignedEvents.value, ...rows]
      : rows;
    unassignedFetched += result.rows.length;
    unassignedHasMore.value = result.rows.length > 0 && unassignedFetched < result.count;
    unassignedStatus.value = 'ready';
    unassignedPage = page;
  } catch {
    if (request === unassignedRequest && !isDisposed) {
      if (!append) unassignedStatus.value = 'failed';
      showMessage('', 'Не удалось загрузить аварии вне сеансов', 'e');
    }
  } finally {
    if (request === unassignedRequest) unassignedLoading.value = false;
  }
}

function buildUnassignedSection(
  events: readonly IProductionJournalRecord[]
): ReportSection {
  return {
    name: 'Аварии вне сеансов',
    columns: ['Дата и время', 'Авария'],
    rows: events.map(event => [
      formatEventDate(event.createdAt),
      emergencyDescription(event)
    ])
  };
}

const exportReport = async (type: 'excel' | 'print'): Promise<void> => {
  if (reportExport.value !== null) return;
  if (type === 'print' && view.value === 'Таблицы' && !tablesReadyToPrint.value) return;

  const request = new AbortController();
  exportRequest = request;
  reportExport.value = type;
  const mode = activeMode.value;
  const session = selectedSession.value;

  try {
    const dates = buildDateParams();
    const cutoff = getReportCutoff(dates.dateTo);
    const userId = Number(userFilter.value) || undefined;
    const userName =
      userFilterOptions.value.find(option => Number(option.key) === userId)
        ?.value ?? 'Все пользователи';
    if (view.value === 'График') {
      await timeline.value?.exportTimeline(type, String(userName));
      return;
    }

    const sections: ReportSection[] = [];

    if (type === 'print') {
      sections.push(
        buildSessionsSection(
          'Сеансы пользователей',
          sessionState[mode].records,
          mode
        )
      );
      if (session) {
        sections.push(
          buildEventsSection(
            getSessionEventsTitle(session),
            session,
            sessionEvents.records
          )
        );
      }
    } else if (session) {
      const events = await collectReportRows((page, pageLimit) =>
        journalsApi.fetchSessionEvents(session.mode, session.id, {
          ...dates,
          dateTo: cutoff,
          page,
          limit: pageLimit
        }, request.signal)
      );

      sections.push(
        buildSessionsSection(
          'Выбранный сеанс',
          [session],
          mode
        ),
        buildEventsSection('События сеанса', session, events)
      );
    } else {
      const sessions = await collectReportRows((page, pageLimit) =>
        journalsApi.fetchSessions(mode, {
          ...dates,
          dateTo: cutoff,
          userId,
          page,
          limit: pageLimit
        }, request.signal)
      );

      sections.push(
        buildSessionsSection('Сеансы пользователей', sessions, mode)
      );
    }

    if (type === 'print' && unassignedEvents.value.length) {
      sections.push(buildUnassignedSection(unassignedEvents.value));
    } else if (type === 'excel' && !session) {
      const events = await collectReportRows((page, pageLimit) =>
        journalsApi.fetchJournal(mode, {
          ...dates,
          dateTo: cutoff,
          userId,
          unassignedEmergencies: true,
          page,
          limit: pageLimit
        }, request.signal)
      );
      const emergencies = events.filter(isUnassignedEmergency);
      if (emergencies.length)
        sections.push(buildUnassignedSection(emergencies));
    }

    if (isDisposed) return;

    if (!session || type === 'print') {
      let alarms = systemAlarms.value;
      if (type === 'excel') {
        alarms = [];
        let cursor: string | null = null;
        do {
          const page = await loadMonitoring(
            systemAlarmQuery(cursor, { ...dates, dateTo: cutoff }),
            request.signal
          );
          alarms.push(...page.rows);
          cursor = page.next;
        } while (cursor && !isDisposed);
      }
      if (alarms.length)
        sections.push({
          name: 'Системные аварии без привязки к сеансу',
          columns: ['Дата и время', 'Авария', 'Описание'],
          rows: alarms.map(a => [
            formatEventDate(a.createdAt),
            a.title,
            a.description
          ])
        });
    }
    if (request.signal.aborted) return;

    const report: ReportDocument = {
      title: `Отчёты: ${MODE_LABELS[mode].toLowerCase()} режим`,
      description: [
        `Период: ${dates.dateFrom ? formatDate(dates.dateFrom) : 'С начала истории'} - ${formatDate(cutoff)}`,
        `Пользователь: ${userName}`
      ],
      sections
    };

    if (type === 'excel') {
      const fileScope = session
        ? [mode, new Date(session.startedAt).toISOString().replace(/:/g, '-')].join('-')
        : mode;

      await downloadReport(
        report,
        `отчёты-${fileScope}-${cutoff.slice(0, 10)}`
      );
    } else {
      await printReport(report);
    }
  } catch (error) {
    if (!isDisposed) {
      showMessage(
        '',
        error instanceof Error ? error.message : 'Не удалось подготовить отчёт',
        'e'
      );
    }
  } finally {
    exportRequest = undefined;
    reportExport.value = null;
  }
};

const loadSessions = async (
  mode: ProductionJournalMode,
  append = false
): Promise<void> => {
  const state = sessionState[mode];
  if (append && state.isLoading) return;

  if (!append) {
    state.status = 'pending';
    void loadUnassigned();
  }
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
    state.status = 'ready';
  } catch (error) {
    if (isDisposed || requestId !== sessionRequestIds[mode]) return;
    if (append) state.page -= 1;
    else state.status = 'failed';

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

  if (!append) sessionEvents.status = 'pending';
  const requestId = ++sessionEventsRequestId;
  sessionEvents.isLoading = true;

  try {
    const response = await journalsApi.fetchSessionEvents(mode, sessionId, {
      ...buildDateParams(),
      page: sessionEvents.page,
      limit
    });

    if (
      requestId !== sessionEventsRequestId ||
      selectedSessionId.value !== sessionId ||
      selectedSession.value?.mode !== mode
    ) {
      return;
    }

    sessionEvents.records = append
      ? [...sessionEvents.records, ...(response.rows ?? [])]
      : response.rows ?? [];
    sessionEvents.count = response.count ?? 0;
    sessionEvents.status = 'ready';
  } catch (error) {
    if (isDisposed || requestId !== sessionEventsRequestId) return;
    if (append) sessionEvents.page -= 1;
    else sessionEvents.status = 'failed';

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

const selectSession = async (session: IWorkModeSession): Promise<void> => {
  if (selectedSessionId.value === session.id) {
    selectedSessionId.value = null;
    sessionEventsRequestId += 1;
    sessionEvents.isLoading = false;
    return;
  }

  sessionEventsRequestId += 1;
  selectedSessionId.value = session.id;
  tableTime.value = session.lastEmergency?.createdAt ?? session.startedAt;
  sessionEvents.records = [];
  sessionEvents.count = 0;
  sessionEvents.page = 1;
  void loadSessionEvents(session.mode, session.id);
  await nextTick();

  const scroll = sessionTable.value?.querySelector('.scroll-wrapper__slot');
  const row = scroll?.querySelector('.table-row_active');
  if (!scroll || !row || selectedSessionId.value !== session.id) return;

  const { top, bottom } = row.getBoundingClientRect();
  const viewport = scroll.getBoundingClientRect();
  const headerBottom = scroll
    .querySelector('thead')
    ?.getBoundingClientRect().bottom;

  if (bottom > viewport.bottom) {
    scroll.scrollTop += bottom - viewport.bottom;
  } else if (top < (headerBottom ?? viewport.top)) {
    scroll.scrollTop += top - (headerBottom ?? viewport.top);
  }
};

const loadMoreSessionEvents = (): void => {
  if (!selectedSession.value || sessionEvents.isLoading) return;

  sessionEvents.page += 1;
  void loadSessionEvents(
    selectedSession.value.mode,
    selectedSession.value.id,
    true
  );
};

const selectMode = (mode: ProductionJournalMode): void => {
  if (activeMode.value === mode) return;

  activeMode.value = mode;
  selectedSessionId.value = null;
  sessionEventsRequestId += 1;
  sessionEvents.isLoading = false;
  sessionState[mode].page = 1;
  if (view.value === 'Таблицы') void loadSessions(mode);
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

  await loadSessions(activeMode.value);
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

const exportSessionChartHistory = async (
  session: IWorkModeSession
): Promise<void> => {
  if (exportingSessionId.value !== null || !session.chartRuns?.length) return;

  exportingSessionId.value = session.id;

  try {
    const blob = await chartHistoryApi.exportSession(session.id);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const date = new Date(session.startedAt).toISOString().replace(/:/g, '-');

    link.href = url;
    link.download = `графики-${session.mode}-${date}.xlsx`;
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    if (isDisposed) return;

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

  if (view.value === 'Таблицы') void reloadAll();
};

watch(userFilter, () => {
  if (view.value === 'Таблицы') void reloadAll();
});

const refreshSessionStatus = async (): Promise<void> => {
  if (
    view.value !== 'Таблицы' ||
    refreshingStatus ||
    document.visibilityState !== 'visible'
  )
    return;

  const mode = activeMode.value;
  const state = sessionState[mode];
  const requestId = sessionRequestIds[mode];
  const ids = state.records
    .filter(session =>
      Boolean(session.closeAfter && !session.endedAt && !session.closedReason)
    )
    .map(session => session.id);
  if (!ids.length) return;

  refreshingStatus = true;

  try {
    const updates = new Map<number, IWorkModeSessionStatus>();

    for (let offset = 0; offset < ids.length; offset += 200) {
      const rows = await journalsApi.fetchSessionStatus(
        ids.slice(offset, offset + 200)
      );
      if (
        isDisposed ||
        activeMode.value !== mode ||
        requestId !== sessionRequestIds[mode]
      )
        return;

      rows.forEach(row => updates.set(row.id, row));
    }

    state.records = state.records.map(session => {
      const update = updates.get(session.id);

      return update ? { ...session, ...update } : session;
    });
  } catch {
    // Следующая сверка обновит данные после восстановления связи.
  } finally {
    refreshingStatus = false;
  }
};

onMounted(async (): Promise<void> => {
  clockTimer = setInterval((): void => {
    void refreshSessionStatus();
  }, 15_000);

  try {
    users.value = await journalsApi.fetchReportUsers();
  } catch {
    users.value = [];
  }

  if (!isDisposed && view.value === 'Таблицы') await reloadAll();
});

onUnmounted((): void => {
  isDisposed = true;
  exportRequest?.abort();
  systemAlarmRequest?.abort();
  if (clockTimer !== null) clearInterval(clockTimer);
});
</script>

<style scoped>
.reports-page__time-link {
  color: var(--primary-color, #245fa0);
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  text-decoration: underline;
  font: inherit;
}
.reports-page {
  --reports-calendar-height: 44px;
  min-width: 0;
}

.reports-page__toolbar {
  display: flex;
  flex: none;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 12px;
  margin-bottom: 16px;
}

.reports-page__filters {
  display: flex;
  min-width: 0;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.reports-page__tools {
  display: flex;
  flex: 1 1 auto;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px 12px;
  min-width: 0;
}

.reports-page__chart-tools {
  min-width: 0;
}

@media (min-width: 1121px) {
  .reports-page__toolbar,
  .reports-page__tools {
    flex-wrap: nowrap;
  }

  .reports-page__filters,
  .reports-page__export-actions {
    flex-shrink: 0;
  }
}

.reports-page__filter {
  flex: 0 0 auto;
  width: fit-content;
  min-width: 220px;
  max-width: 100%;
}

.reports-page__filters :deep(.reports-page__calendar) {
  box-sizing: border-box;
  height: var(--reports-calendar-height);
  padding-block: 3px;
}

.reports-page__filters :deep(.date-picker-yui-kit__header-btn_range-view) {
  box-sizing: border-box;
  height: 36px;
}

.reports-page :deep(.date-picker-close-yui-kit) {
  min-height: auto;
  padding: 0;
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

.reports-page__export-actions {
  display: flex;
  max-width: 100%;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
}

.reports-page__sections {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.reports-page__section {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: stretch;
  gap: 10px;
  min-width: 0;
  min-height: 0;
}

.reports-page__section-header {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 28px;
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
  display: grid;
  flex: 1;
  grid-template-rows: minmax(0, 1fr);
  width: 100%;
  min-width: 0;
  min-height: 0;
}

.reports-page__sections_expanded .reports-page__table-wrapper {
  flex: none;
  height: max(200px, 39dvh);
}

.reports-page__sections_expanded
  .reports-page__session-details
  .reports-page__table-wrapper {
  height: max(220px, 43dvh);
}

.reports-page__table {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
}

.reports-page__table :deep(.scroll-wrapper__horizont-wrapper) {
  min-width: 0;
}

.reports-page__table :deep(.table__table) {
  min-width: 980px;
}

.reports-page__session-details {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  min-height: 0;
}

.reports-page__separator {
  flex: none;
  margin: 0 9px 0 0;
  border: 0;
  border-top: 1px solid var(--border-color);
}

.reports-page__details-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex: none;
}

.reports-page__details-title {
  margin: 0;
  color: var(--text-color);
  font-size: 14px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.reports-page__more-events {
  flex: none;
}

.reports-page__th {
  line-height: 1.1;
  word-wrap: break-word;
  --th-vertical-padding: 14px;
  --th-horizontal-padding: 6px;
}

.reports-page__td {
  padding: 8px 6px;
  hyphens: auto;
  vertical-align: top;
  overflow-wrap: anywhere;
}

.reports-page__td_value {
  font-weight: 600;
  white-space: nowrap;
}

.reports-page__session-row,
.reports-page__session-link {
  cursor: pointer;
}

.reports-page__session-link {
  font: inherit;
  color: inherit;
  background: transparent;
  border: 0;
  padding: 0;
  text-align: inherit;
}

.reports-page__unassigned {
  flex: none;
  max-height: 30vh;
  overflow: auto;
}

.reports-page__unassigned summary {
  cursor: pointer;
}

.reports-page__last-emergency {
  margin: 0;
  overflow-wrap: anywhere;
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

@media (min-width: 641px) and (max-width: 1500px) {
  .reports-page__filters {
    column-gap: 6px;
  }

  .reports-page__filter {
    width: 194px;
    min-width: 0;
  }

  .reports-page__filter :deep(.filter__header) {
    width: 100%;
    min-width: 0;
  }

  .reports-page__mode-switch,
  .reports-page__mode-switch :deep(.switch-yui-kit-item) {
    transition-property: background-color, color;
  }

  .reports-page__mode-switch {
    gap: 4px;
  }

  .reports-page__mode-switch :deep(.switch-yui-kit-item) {
    padding-inline: 4px;
    font-size: 14px;
  }
}

@media (max-height: 700px), (max-width: 640px) {
  .reports-page__toolbar {
    margin-bottom: 8px;
  }

  .reports-page__section {
    gap: 6px;
  }

  .reports-page__session-details {
    gap: 6px;
  }

  .reports-page__th {
    --th-vertical-padding: 10px;
  }
}

@media (max-width: 820px) {
  .reports-page__toolbar {
    flex-direction: column;
    align-items: stretch;
  }
}

@media (max-height: 560px) {
  .reports-page:has(.reports-page__chart-tools) :deep(.base-page__content) {
    overflow: auto;
  }
}

@media (max-width: 640px) {
  .reports-page__calendar,
  .reports-page__filter,
  .reports-page__mode-filter,
  .reports-page__mode-switch {
    width: 100%;
    min-width: 0;
  }

  .reports-page__filter :deep(.filter__header) {
    width: 100%;
    max-width: 100%;
  }

  .reports-page__filter :deep(.filter__options) {
    width: calc(100vw - 50px);
  }

  .reports-page__calendar {
    position: relative;
  }

  .reports-page__calendar :deep(.date-picker-yui-kit__wrapper),
  .reports-page__calendar :deep(.popover-wrapper) {
    position: static;
  }

  .reports-page__calendar :deep(.popover-bottom-start) {
    top: 100% !important;
    left: 0 !important;
    margin-top: 4px;
    transform: none !important;
  }

  .reports-page__mode-switch {
    align-items: stretch;
  }

  .reports-page__mode-switch :deep(.switch-yui-kit-item) {
    flex: 1;
    min-width: 0;
    height: auto;
    min-height: 32px;
    line-height: 1.25;
    text-align: center;
    white-space: normal;
  }
}
</style>
