<template>
  <BasePage class="auto-mode" data-testid="AutoMode">
    <template #title>Автоматический режим</template>

    <template #default>
      <!-- ─── MAIN BODY: 40 / 60 ────────────────────────────────────── -->
      <div class="auto-mode__body">
        <!-- LEFT 40%: cycle panel or placeholder -->
        <div class="auto-mode__left">
          <div class="auto-mode__selector">
            <button
              class="auto-mode__emergency-stop"
              data-testid="AutoMode-EmergencyStop"
              type="button"
              :disabled="emergencyButtonPending"
              @click="pressEmergencyButton"
            >
              Аварийный Стоп
            </button>
            <div class="auto-mode__cycle-controls">
              <YBaseFilter
                v-model="selectedCycleFilterValue"
                class="auto-mode__filter"
                data-testid="AutoMode-CycleFilter"
                default-option="Не выбрано"
                :title="testing ? 'Тестовый цикл:' : 'Цикл:'"
                is-posible-to-clear
                :options="cycleStore.cycleOptions"
              />
              <div
                v-if="cycleStore.cycleStatus !== 'idle'"
                class="auto-mode__status-row"
              >
                <div
                  class="auto-mode__status"
                  :class="stopRequestState ?? cycleStore.cycleStatus"
                >
                  <img
                    class="auto-mode__status-icon"
                    :alt="cycleStatusLabel"
                    :src="cycleStatusIcon"
                  />
                  <span class="auto-mode__status-label">{{
                    cycleStatusLabel
                  }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Состояние: цикл не выбран -->
          <div v-if="!cycleStore.selectedCycle" class="auto-mode__placeholder">
            <template v-if="isLoadingCycles">Загрузка циклов...</template>
            <template v-else>
              <span class="auto-mode__placeholder-asterisk">*</span>Чтобы начать
              работу, выберите цикл
            </template>
          </div>

          <!-- Состояние: цикл выбран -->
          <AutoModeCyclePanel
            v-else
            :action-statuses="cycleStore.actionStatuses"
            :action-timers="cycleStore.actionTimers"
            :can-continue-paused-cycle="canContinuePausedCycle"
            :current-action-index="cycleStore.currentActionIndex"
            :current-iteration="cycleStore.currentIteration"
            :current-result-index="cycleStore.currentResultIndex"
            :loop-iteration="cycleStore.loopIteration"
            :loop-total="cycleStore.loopTotal"
            :previous-action-timers="cycleStore.previousActionTimers"
            :cycle="cycleStore.selectedCycle"
            :cycle-status="cycleStore.cycleStatus"
            :is-command-pending="isCycleCommandPending || isSendingStop"
            :is-start-disabled="!stopButtonReady"
            :is-stop-pending="isSendingStop"
            :is-stop-selection-disabled="
              isCycleCommandPending || cycleStore.cycleStatus === 'running'
            "
            :is-stop-selection-mode="isStopSelectionMode"
            :iteration-count="iterationCount"
            :result-actual-values="cycleStore.resultActualValues"
            :result-statuses="cycleStore.resultStatuses"
            :result-target-values="cycleStore.resultTargetValues"
            :result-timers="cycleStore.resultTimers"
            :selected-stop-cycle-action-id="selectedStopAtCycleActionId"
            :stop-request-state="stopRequestState"
            :total-elapsed="cycleStore.totalElapsed"
            :total-iterations="cycleStore.totalIterations"
            @pause="pauseCycle"
            @select-stop-action="selectStopAction"
            @start="startCycle"
            @stop="stopCycle"
            @toggle-stop-selection="toggleStopSelection"
          />
        </div>

        <!-- RIGHT 60%: sensor dashboard -->
        <SensorDashboard
          v-model:layout="dashboardLayout"
          :variables="opVarStore.allVariables"
          :variables-loading="
            isLoadingCycles && !opVarStore.allVariables.length
          "
          show-live-gauge-values-outside-recording
          :recording-key="cycleStore.selectedCycle?.id ?? null"
          :recording-status="cycleStore.cycleStatus"
        />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount, onMounted, watch, computed } from 'vue';
import { onBeforeRouteLeave, useRoute } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import AutoModeCyclePanel from './components/AutoModeCyclePanel.vue';
import SensorDashboard from '@/components/SensorDashboard/SensorDashboard.vue';
import { useCycleStore } from '@/stores/cycle';
import { useOperationVariableStore } from '@/stores/operation-variable';
import { useCycleBroadcast } from '@/views/Production/ObserverMode/useCycleBroadcast';
import type { ActionProgressEvent } from '@/api/cycle-socket';
import { useCycleSocket } from './useCycleSocket';
import useCyclesApi from '@/api/cycles';
import useOperationsApi from '@/api/operations';
import useVariablesApi from '@/api/variables';
import serverApi from '@/utils/api/server-api';
import { useMonitorMessages } from '@/stores/monitor-messages';
import { showMessage } from '@/utils';
import {
  DashboardLayoutItem,
  useSystemSettingsStore
} from '@/stores/system-settings';
import pendingIcon from '@/assets/icons/pending.svg';
import processIcon from '@/assets/icons/process.svg';
import pauseIcon from '@/assets/icons/pause.svg';
import stopIcon from '@/assets/icons/stop.svg';
import completedIcon from '@/assets/icons/completed.svg';
import { isValidCycleIterationCount } from './cycle-iterations';

defineOptions({
  name: 'AutoMode'
});

const route = useRoute();
const cycleStore = useCycleStore();
const requestedTest = route.query.testCycle;
const testing = requestedTest !== undefined;
const testId = typeof requestedTest === 'string' ? Number(requestedTest) : null;
const keepCurrent =
  cycleStore.cycleStatus === 'running' || cycleStore.cycleStatus === 'paused';
const selectionReady = ref(keepCurrent);
let disposed = false;

if (!keepCurrent) cycleStore.selectCycle(null);
const opVarStore = useOperationVariableStore();
const cyclesApi = useCyclesApi();
const operationsApi = useOperationsApi();
const variablesApi = useVariablesApi();
const systemSettingsStore = useSystemSettingsStore();

useCycleBroadcast('publisher');

const canContinuePausedCycle = ref(false);
const stopRequestState = ref<'pending' | 'unconfirmed' | null>(null);
const isSendingStop = ref(false);
const stopButtonReady = ref(false);
let readinessRequest = 0;
let lastReadinessWarning = '';

async function checkStopButton(): Promise<void> {
  const request = ++readinessRequest;
  stopButtonReady.value = false;
  let warning = '';

  try {
    const response = await serverApi.get('/stop-button/settings/readiness');
    if (!response.ok) throw new Error();
    const status = await response.json();
    if (request !== readinessRequest) return;

    stopButtonReady.value = status.ready === true;
    if (!stopButtonReady.value) {
      warning =
        status.message ||
        'Проверьте аварийные значения в настройках «Аварийный Стоп».';
    }
  } catch {
    if (request !== readinessRequest) return;
    warning =
      'Не удалось проверить настройки кнопки «Аварийный Стоп». Запуск цикла заблокирован.';
  }

  if (warning && warning !== lastReadinessWarning)
    showMessage('', warning, 'w');
  lastReadinessWarning = warning;
}

const emergencyButtonPending = ref(false);
const monitorMessages = useMonitorMessages();
let stopSequence = 0;
const iterationCount = ref(1);
// Apply every reading in server order, with at most one render per frame for a burst.
const pendingSteps: ActionProgressEvent[] = [];
let frame: number | null = null;

const flushSteps = (): void => {
  if (frame !== null) cancelAnimationFrame(frame);
  frame = null;
  for (const step of pendingSteps) cycleStore.applyActionProgress(step);
  pendingSteps.length = 0;
};

const receiveAction = (event: ActionProgressEvent): void => {
  if (event.cycleId !== cycleStore.selectedCycle?.id) return;

  if (
    event.status !== 'running' ||
    (!event.currentStepType && !event.completedResults) ||
    document.hidden
  ) {
    flushSteps();
    cycleStore.applyActionProgress(event);
    return;
  }

  pendingSteps.push(event);
  if (frame === null) frame = requestAnimationFrame(flushSteps);
};

const cycleSocket = useCycleSocket({
  onCycleProgress: progress => {
    flushSteps();
    if (
      progress.cycleId === cycleStore.selectedCycle?.id &&
      isValidCycleIterationCount(progress.totalIterations)
    ) {
      iterationCount.value = progress.totalIterations;
    }

    if (
      (progress.status === 'emergency' || progress.status === 'error') &&
      cycleStore.selectedCycle?.id === progress.cycleId
    ) {
      if (progress.message)
        showMessage('Автоматический режим', progress.message, 'e');
      else if (progress.status === 'error')
        monitorMessages.record(
          'Автоматический режим',
          'Ошибка выполнения цикла «' + cycleStore.selectedCycle.name + '»'
        );
    }

    if (
      cycleStore.selectedCycle?.id === progress.cycleId &&
      ['emergency', 'completed', 'error'].includes(progress.status)
    ) {
      stopSequence += 1;
      stopRequestState.value = null;
    }

    if (progress.status === 'paused') {
      canContinuePausedCycle.value = progress.currentActionId != null;
    }

    if (
      ['running', 'completed', 'error', 'emergency'].includes(progress.status)
    ) {
      canContinuePausedCycle.value = false;
    }

    cycleStore.applyCycleProgress(progress);
  },
  onActionProgress: progress => {
    if (
      progress.status === 'error' &&
      cycleStore.selectedCycle?.id === progress.cycleId
    )
      monitorMessages.record('Ошибка действия', progress.actionName);
    receiveAction(progress);
  },
  onError: message => showMessage('Автоматический режим', message, 'e'),
  onPhysicalControlAvailable: () => syncPhysicalBinding(),
  onEmergencyButton: result => {
    if (!result.success && !emergencyButtonPending.value)
      showMessage('Аварийный Стоп', result.message, 'e');
  }
});

const STATUS_MAP: Record<string, { label: string; icon: string }> = {
  idle: { label: '', icon: pendingIcon },
  running: { label: 'В РАБОТЕ', icon: processIcon },
  paused: { label: 'НА ПАУЗЕ', icon: pauseIcon },
  error: { label: 'АВАРИЯ', icon: stopIcon },
  completed: { label: 'ВЫПОЛНЕНО', icon: completedIcon }
};

const cycleStatusLabel = computed(() => {
  if (stopRequestState.value === 'pending') return 'ОСТАНОВКА…';
  if (stopRequestState.value === 'unconfirmed') return 'НЕТ ПОДТВЕРЖДЕНИЯ';

  if (cycleStore.selectedCycle?.isTest && cycleStore.cycleStatus === 'error') {
    return 'АВАРИЯ · ТЕСТ НЕ ПРОЙДЕН';
  }

  return STATUS_MAP[cycleStore.cycleStatus]?.label || '';
});

const cycleStatusIcon = computed(
  () =>
    (stopRequestState.value
      ? stopIcon
      : STATUS_MAP[cycleStore.cycleStatus]?.icon) || pendingIcon
);

const STORAGE_KEY = 'am-dashboard-layout-v1';
const SELECTED_CYCLE_STORAGE_KEY = 'am-selected-cycle-id-v1';
const isLoadingCycles = ref(false);
const isCycleCommandPending = ref(false);
onBeforeRouteLeave(to => {
  if (to.meta.workMode !== 'manual') return true;
  if (
    isCycleCommandPending.value ||
    isSendingStop.value ||
    stopRequestState.value ||
    cycleStore.cycleStatus === 'running' ||
    cycleStore.cycleStatus === 'paused'
  ) {
    showMessage(
      '',
      'Перед переходом в ручной режим дождитесь завершения цикла',
      'w'
    );
    return false;
  }

  return true;
});

const isStopSelectionMode = ref(false);
const selectedStopAtCycleActionId = ref<string | undefined>();
const dashboardLayout = ref<DashboardLayoutItem[]>([]);
const isDashboardLayoutRestored = ref(false);
let dashboardLayoutSaveTimer: ReturnType<typeof setTimeout> | null = null;
let dashboardLayoutSaveSequence: Promise<void> = Promise.resolve();
let lastSavedDashboardLayout = '[]';

const selectedScheduleIds = computed<number[]>(() =>
  dashboardLayout.value
    .map(item => {
      if (!item.i.startsWith('schedule:')) return null;

      const scheduleId = Number(item.i.slice('schedule:'.length));

      return Number.isFinite(scheduleId) ? scheduleId : null;
    })
    .filter((scheduleId): scheduleId is number => scheduleId !== null)
);

let physicalBindingSync: Promise<void> = Promise.resolve();

const syncPhysicalBinding = (): void => {
  physicalBindingSync = physicalBindingSync
    .catch((): void => undefined)
    .then(async (): Promise<void> => {
      if (disposed || !selectionReady.value || !cycleSocket.isConnected.value)
        return;

      const selected = cycleStore.selectedCycle;
      if (selected?.isTest && cycleStore.cycleStatus === 'idle') return;

      const endedTest =
        selected?.isTest &&
        !['running', 'paused'].includes(cycleStore.cycleStatus);
      const cycleId = endedTest ? null : selected?.id;
      const response = cycleId
        ? await cycleSocket.bindPhysicalControl(
            cycleId,
            selectedScheduleIds.value
          )
        : await cycleSocket.unbindPhysicalControl();

      if (!disposed && !response.success) {
        monitorMessages.record('Физический пульт', response.message);
        console.warn('[PhysicalControl]', response.message);
      }
    })
    .catch((error: unknown): void => {
      if (!disposed)
        monitorMessages.record(
          'Физический пульт',
          getErrorMessage(error, 'Не удалось подключить пульт')
        );
      console.warn('[PhysicalControl]', error);
    });
};

watch(
  [
    () => cycleStore.selectedCycle?.id ?? null,
    cycleSocket.isConnected,
    selectionReady,
    () => cycleStore.selectedCycle?.isTest && cycleStore.cycleStatus,
    () => selectedScheduleIds.value.join(',')
  ],
  syncPhysicalBinding,
  { immediate: true }
);

const selectedCycleFilterValue = computed<string>({
  get: () => String(cycleStore.selectedCycle?.id ?? ''),
  set: value => {
    if (!value) {
      cycleStore.selectCycle(null);
      return;
    }

    const cycleId = Number(value);
    cycleStore.selectCycle(Number.isFinite(cycleId) ? cycleId : null);
  }
});

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const ensureCycleCommandSuccess = (
  response: { success: boolean; message?: string },
  fallback: string
) => {
  if (!response.success) {
    throw new Error(response.message || fallback);
  }
};

const clearStopSelection = () => {
  isStopSelectionMode.value = false;
  selectedStopAtCycleActionId.value = undefined;
};

const toggleStopSelection = () => {
  if (isCycleCommandPending.value || cycleStore.cycleStatus === 'running') {
    return;
  }

  if (isStopSelectionMode.value || selectedStopAtCycleActionId.value) {
    clearStopSelection();
    return;
  }

  isStopSelectionMode.value = true;
};

const selectStopAction = (cycleActionId: string | undefined): void => {
  selectedStopAtCycleActionId.value = cycleActionId;
  isStopSelectionMode.value = true;
};

const startCycle = async (): Promise<void> => {
  const cycle = cycleStore.selectedCycle;
  if (!cycle || !stopButtonReady.value || isCycleCommandPending.value) return;

  if (!isValidCycleIterationCount(iterationCount.value)) {
    showMessage(
      '',
      'Количество повторов должно быть целым числом больше 0',
      'e'
    );
    return;
  }

  const shouldResetProgress =
    cycleStore.cycleStatus === 'completed' ||
    cycleStore.cycleStatus === 'error' ||
    (cycleStore.cycleStatus === 'paused' && !canContinuePausedCycle.value);
  const shouldContinuePausedCycle =
    cycleStore.cycleStatus === 'paused' && canContinuePausedCycle.value;

  isCycleCommandPending.value = true;

  try {
    const sequence = stopSequence;
    if (shouldResetProgress) {
      cycleStore.resetCycleProgress();
      canContinuePausedCycle.value = false;
    }

    const commandOptions =
      selectedStopAtCycleActionId.value === undefined
        ? { scheduleIds: selectedScheduleIds.value }
        : {
            stopAtCycleActionId: selectedStopAtCycleActionId.value,
            scheduleIds: selectedScheduleIds.value
          };
    const response = shouldContinuePausedCycle
      ? await cycleSocket.continueCycle(cycle.id, commandOptions)
      : await cycleSocket.startCycle(cycle.id, {
          ...commandOptions,
          iterationCount: iterationCount.value
        });
    const fallbackMessage = shouldContinuePausedCycle
      ? 'Не удалось продолжить цикл'
      : 'Не удалось запустить цикл';

    ensureCycleCommandSuccess(response, fallbackMessage);
    if (sequence === stopSequence) cycleStore.startCycle();
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(
        error,
        shouldContinuePausedCycle
          ? 'Не удалось продолжить цикл'
          : 'Не удалось запустить цикл'
      ),
      'e'
    );
  } finally {
    isCycleCommandPending.value = false;
  }
};

const pauseCycle = async () => {
  const cycle = cycleStore.selectedCycle;
  if (!cycle || isCycleCommandPending.value) return;

  isCycleCommandPending.value = true;

  try {
    const sequence = stopSequence;
    const response = await cycleSocket.pauseCycle(cycle.id);
    if (sequence !== stopSequence) return;
    ensureCycleCommandSuccess(response, 'Не удалось поставить цикл на паузу');
    canContinuePausedCycle.value = false;
    flushSteps();
    cycleStore.pauseCycle();
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось поставить цикл на паузу'),
      'e'
    );
  } finally {
    isCycleCommandPending.value = false;
  }
};

async function pressEmergencyButton(): Promise<void> {
  if (emergencyButtonPending.value) return;

  stopSequence += 1;
  emergencyButtonPending.value = true;
  try {
    const response = await cycleSocket.pressEmergencyButton();
    if (!response.success) showMessage('Аварийный Стоп', response.message, 'e');
  } catch {
    showMessage(
      'Аварийный Стоп',
      'Нет подтверждения аварийной остановки. Проверьте оборудование.',
      'e'
    );
  } finally {
    emergencyButtonPending.value = false;
  }
}

const stopCycle = async (): Promise<void> => {
  const cycle = cycleStore.selectedCycle;
  if (!cycle || isSendingStop.value) return;

  stopSequence += 1;
  isSendingStop.value = true;
  stopRequestState.value = 'pending';
  let hasCommandResponse = false;

  try {
    const response = await cycleSocket.emergencyStopCycle(cycle.id);
    hasCommandResponse = true;
    ensureCycleCommandSuccess(response, 'Не удалось остановить цикл');
    canContinuePausedCycle.value = false;
    flushSteps();
    if (cycleStore.selectedCycle?.id === cycle.id) cycleStore.stopCycle();
    stopRequestState.value = null;
  } catch (error) {
    if (cycleStore.selectedCycle?.id === cycle.id)
      stopRequestState.value = 'unconfirmed';
    showMessage(
      '',
      hasCommandResponse
        ? getErrorMessage(error, 'Не удалось остановить цикл')
        : 'Сервер не подтвердил остановку. Проверьте оборудование и повторите команду СТОП.',
      'e'
    );
  } finally {
    isSendingStop.value = false;
  }
};

const loadAutoModeData = async (): Promise<void> => {
  if (isLoadingCycles.value) return;

  isLoadingCycles.value = true;

  try {
    const variables = await variablesApi.fetchVariables();
    opVarStore.setVariables(variables);

    const operations = await operationsApi.fetchOperations();
    opVarStore.setOperations(operations);

    if (keepCurrent) return;

    const cycles = await cyclesApi.fetchCycles(operations, false, testing);
    if (!disposed) cycleStore.setCycles(cycles);
  } catch (error) {
    if (disposed) return;

    opVarStore.setVariables([]);
    opVarStore.setOperations([]);
    if (!keepCurrent) {
      cycleStore.setCycles([]);
      cycleStore.selectCycle(null);
    }
    showMessage(
      '',
      getErrorMessage(
        error,
        'Не удалось загрузить данные автоматического режима'
      ),
      'e'
    );
  } finally {
    isLoadingCycles.value = false;
  }
};

const normalizeDashboardLayout = (value: unknown): DashboardLayoutItem[] => {
  if (!Array.isArray(value)) return [];

  return value
    .filter(
      (item): item is DashboardLayoutItem =>
        typeof item === 'object' &&
        item !== null &&
        Number.isInteger((item as DashboardLayoutItem).x) &&
        (item as DashboardLayoutItem).x >= 0 &&
        Number.isInteger((item as DashboardLayoutItem).y) &&
        (item as DashboardLayoutItem).y >= 0 &&
        Number.isInteger((item as DashboardLayoutItem).w) &&
        (item as DashboardLayoutItem).w >= 1 &&
        Number.isInteger((item as DashboardLayoutItem).h) &&
        (item as DashboardLayoutItem).h >= 1 &&
        typeof (item as DashboardLayoutItem).i === 'string'
    )
    .slice(0, 24)
    .map(({ x, y, w, h, i }) => ({ x, y, w, h, i }));
};

const readLocalDashboardLayout = (): DashboardLayoutItem[] => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];

  try {
    return normalizeDashboardLayout(JSON.parse(saved));
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return [];
  }
};

const persistDashboardLayout = (layout: DashboardLayoutItem[]): void => {
  const normalizedLayout = normalizeDashboardLayout(layout);
  const serializedLayout = JSON.stringify(normalizedLayout);
  localStorage.setItem(STORAGE_KEY, serializedLayout);

  if (
    !isDashboardLayoutRestored.value ||
    serializedLayout === lastSavedDashboardLayout
  ) {
    return;
  }

  if (dashboardLayoutSaveTimer !== null) {
    clearTimeout(dashboardLayoutSaveTimer);
  }

  dashboardLayoutSaveTimer = setTimeout(() => {
    dashboardLayoutSaveTimer = null;
    dashboardLayoutSaveSequence = dashboardLayoutSaveSequence
      .catch((): void => undefined)
      .then(async () => {
        await systemSettingsStore.updateAutomaticModeDashboardLayout(
          normalizedLayout
        );
        lastSavedDashboardLayout = serializedLayout;
      })
      .catch(error => {
        console.error('[AutoMode] Dashboard layout save failed', error);
        showMessage('', 'Не удалось сохранить расположение графиков', 'e');
      });
  }, 500);
};

const restoreDashboardLayout = async (): Promise<void> => {
  const localLayout = readLocalDashboardLayout();

  try {
    const settings = await systemSettingsStore.fetchCurrent();
    const serverLayout = normalizeDashboardLayout(
      settings?.automaticModeDashboardLayout
    );

    lastSavedDashboardLayout = JSON.stringify(serverLayout);
    dashboardLayout.value = serverLayout.length ? serverLayout : localLayout;
  } catch (error) {
    if (!disposed)
      monitorMessages.record(
        'Автоматический режим',
        'Не удалось загрузить расположение графиков'
      );
    console.error('[AutoMode] Dashboard layout load failed', error);
    dashboardLayout.value = localLayout;
  } finally {
    isDashboardLayoutRestored.value = true;
    persistDashboardLayout(dashboardLayout.value);
  }
};

const restoreSelectedCycle = (): void => {
  if (keepCurrent) {
    if (testing && cycleStore.selectedCycle?.id !== testId) {
      showMessage('', 'Сначала завершите текущий цикл', 'w');
    }
    return;
  }

  if (testing) {
    const selected = cycleStore.activeCycles.find(
      cycle => cycle.isTest && cycle.id === testId
    );
    cycleStore.selectCycle(selected?.id ?? null);
    if (!selected) showMessage('', 'Тестовый цикл недоступен', 'w');
    return;
  }

  const savedCycleId = localStorage.getItem(SELECTED_CYCLE_STORAGE_KEY);
  if (!savedCycleId) {
    cycleStore.selectCycle(cycleStore.activeCycles[0]?.id ?? null);
    return;
  }

  const cycleId = Number(savedCycleId);
  if (!Number.isFinite(cycleId)) {
    localStorage.removeItem(SELECTED_CYCLE_STORAGE_KEY);
    cycleStore.selectCycle(cycleStore.activeCycles[0]?.id ?? null);
    return;
  }

  const cycleExists = cycleStore.activeCycles.some(
    cycle => cycle.id === cycleId
  );
  if (!cycleExists) {
    localStorage.removeItem(SELECTED_CYCLE_STORAGE_KEY);
    cycleStore.selectCycle(cycleStore.activeCycles[0]?.id ?? null);
    return;
  }

  cycleStore.selectCycle(cycleId);
};

onMounted(async (): Promise<void> => {
  void checkStopButton();
  window.addEventListener('focus', checkStopButton);
  await Promise.all([loadAutoModeData(), restoreDashboardLayout()]);
  if (disposed) return;

  restoreSelectedCycle();
  selectionReady.value = true;
});

watch(dashboardLayout, newVal => persistDashboardLayout(newVal), {
  deep: true
});

watch(cycleSocket.isConnected, connected => {
  if (connected) void checkStopButton();
});

onBeforeUnmount(() => {
  flushSteps();
  disposed = true;
  readinessRequest++;
  window.removeEventListener('focus', checkStopButton);
  if (dashboardLayoutSaveTimer !== null) {
    clearTimeout(dashboardLayoutSaveTimer);
    dashboardLayoutSaveTimer = null;
  }

  if (isDashboardLayoutRestored.value) {
    const layout = normalizeDashboardLayout(dashboardLayout.value);
    const serializedLayout = JSON.stringify(layout);
    if (serializedLayout !== lastSavedDashboardLayout) {
      void systemSettingsStore.updateAutomaticModeDashboardLayout(layout);
    }
  }
});

// Раскладка может восстановиться раньше подключения. После подключения отправляем
// только актуальный выбор графиков. Команды управления повторно не отправляем.
watch(
  [
    cycleSocket.isConnected,
    isDashboardLayoutRestored,
    selectionReady,
    () => selectedScheduleIds.value.join(',')
  ],
  ([connected, restored, ready], _old, onCleanup): void => {
    const cycleId = cycleStore.selectedCycle?.id;
    if (
      !connected ||
      !restored ||
      !ready ||
      !cycleId ||
      cycleStore.cycleStatus !== 'running'
    )
      return;

    let cancelled = false;
    onCleanup(() => {
      cancelled = true;
    });

    const report = (message: string): void => {
      if (
        !cancelled &&
        !disposed &&
        cycleSocket.isConnected.value &&
        cycleId === cycleStore.selectedCycle?.id &&
        cycleStore.cycleStatus === 'running'
      ) {
        showMessage('Запись графиков', message, 'e');
      }
    };

    void cycleSocket
      .updateChartSelection(cycleId, selectedScheduleIds.value)
      .then(response => {
        if (!response.success) report(response.message);
      })
      .catch(error =>
        report(getErrorMessage(error, 'Не удалось обновить запись графиков'))
      );
  }
);

watch(
  () => cycleStore.selectedCycle?.id ?? null,
  cycleId => {
    clearStopSelection();
    canContinuePausedCycle.value = false;
    stopRequestState.value = null;
    iterationCount.value = 1;
    if (testing || cycleStore.selectedCycle?.isTest) return;

    if (cycleId === null) {
      localStorage.removeItem(SELECTED_CYCLE_STORAGE_KEY);
      return;
    }

    localStorage.setItem(SELECTED_CYCLE_STORAGE_KEY, String(cycleId));
  }
);
</script>

<style scoped>
.auto-mode {
  display: flex;
  flex-direction: column;
  height: calc(100dvh - 136px);
  min-height: calc(100dvh - 136px);
  overflow: hidden;
}

:deep(.base-page__content) {
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
}

.auto-mode__selector {
  --cycle-selector-height: 48px;
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 8px 16px;
  margin-bottom: 12px;
}

.auto-mode__cycle-controls {
  display: contents;
}

.auto-mode__emergency-stop,
.auto-mode__filter,
.auto-mode__filter :deep(.filter__header) {
  align-self: flex-start;
  box-sizing: border-box;
  height: var(--cycle-selector-height);
  min-height: var(--cycle-selector-height);
}

.auto-mode__emergency-stop {
  white-space: nowrap;
  background: #2455a4;
  color: #fff;
  border: 0;
  border-radius: 4px;
  padding: 8px 14px;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.auto-mode__emergency-stop:enabled:is(:hover, :active) {
  background: #173e80;
}

.auto-mode__filter {
  flex: 1 1 200px;
  min-width: 0;
  max-width: min(360px, 100%);
}

.auto-mode__status-row {
  display: flex;
  justify-content: flex-end;
  align-self: stretch;
  flex: 0 0 auto;
  margin-left: auto;
}

.auto-mode__status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: auto;
  height: 100%;
  min-width: max-content;
  min-height: 36px;
  padding: 8px 14px;
  border: 1px solid #d0d7de;
  border-radius: 6px;
  background: #fff;
  font-weight: 800;
  font-size: 16px;
  line-height: 1;
  white-space: nowrap;
  animation: auto-mode-status-pulse 1s ease-in-out infinite;
  cursor: default;
  user-select: none;
}

.auto-mode__status-label {
  display: inline-block;
}

.auto-mode__status-icon {
  width: 20px;
  height: 20px;
  display: block;
  flex-shrink: 0;
}

@keyframes auto-mode-status-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.45;
  }
}

.auto-mode__status.running {
  color: var(--primary-color, #3b82f6);
  border-color: var(--primary-color, #3b82f6);
}

.auto-mode__status.paused {
  color: var(--orange-color, #f59e0b);
  border-color: var(--orange-color, #f59e0b);
}

.auto-mode__status.pending,
.auto-mode__status.unconfirmed {
  color: var(--orange-color, #f59e0b);
  border-color: var(--orange-color, #f59e0b);
}

.auto-mode__status.error {
  color: var(--error-color, #ef4444);
  border-color: var(--error-color, #ef4444);
}

.auto-mode__status.completed {
  color: var(--positive-color, #10b981);
  border-color: var(--positive-color, #10b981);
}

/* ══════════════════════════ BODY 40/60 ══════════════════════════════════════ */
.auto-mode__body {
  display: flex;
  gap: 24px;
  align-items: flex-start;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.auto-mode__left {
  display: flex;
  flex-direction: column;
  flex: 0 0 40%;
  min-height: 0;
  min-width: 0;
  height: 100%;
}

.auto-mode__placeholder {
  font-size: 14px;
  color: #6b7280;
}

.auto-mode__placeholder-asterisk {
  color: var(--error-color, #ef4444);
  margin-right: 2px;
}

/* ══════════════════════════ RESPONSIVE ══════════════════════════════════════ */
@media (max-width: 1050px) {
  .auto-mode {
    height: auto;
    min-height: 0;
    overflow: visible;
  }

  :deep(.base-page__content) {
    height: auto;
  }

  .auto-mode__body {
    flex-direction: column;
    overflow: visible;
  }

  .auto-mode__left {
    flex: 0 0 auto;
    width: 100%;
    height: auto;
  }

  .auto-mode__filter {
    max-width: min(100%, 320px);
  }
}
</style>
