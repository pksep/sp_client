<template>
  <BasePage class="mm" data-testid="ManualMode">
    <template #title>Ручной режим</template>
    <template #default>
      <ManualModeBlockDashboard
        v-if="!applyingEntry"
        :key="`manual-mode-${selectedConfigurationFilterValue}`"
        v-model:alarm-enabled="state.alarmEnabled"
        v-model:alarm-sound-enabled="state.alarmSoundEnabled"
        v-model:alarm-time="state.alarmTime"
        v-model:is-hydraulic="state.isHydraulic"
        v-model:is-support-enabled="state.isSupportEnabled"
        v-model:layout="dashboardLayout"
        v-model:lower-limit-force="state.lowerLimitForce"
        v-model:lower-limit-pressure="state.lowerLimitPressure"
        v-model:max-force="maxForceModel"
        v-model:max-pressure="maxPressureModel"
        v-model:max-pressure-support="state.maxPressureSupport"
        v-model:min-pressure-support="state.minPressureSupport"
        v-model:timer-enabled="state.timerEnabled"
        v-model:timer-sound-enabled="state.timerSoundEnabled"
        v-model:timer-time="state.timerTime"
        v-model:tolerance-value="state.toleranceValue"
        v-model:upper-limit-force="state.upperLimitForce"
        v-model:upper-limit-pressure="state.upperLimitPressure"
        show-configuration-selector
        :block-controls="blockControls"
        :block-ids="blockIds"
        :block-titles="blockTitles"
        :configuration-options="manualModeBlocksStore.configurationOptions"
        :control-style-map="controlStyleMap"
        :editable="false"
        :entry-error="entryError"
        :selected-configuration-id="selectedConfigurationFilterValue"
        :state="state"
        :variable-units="variableUnits"
        :workspace-columns="readonlyWorkspaceColumns"
        @number-written="handleNumberWritten"
        @down="handleDown"
        @stop="handleStop"
        @up="handleUp"
        @update:selected-configuration-id="handleConfigurationChange"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch
} from 'vue';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import { useBackendConnectionStore } from '@/stores/backend-connection';
import useManualModeBlocksApi from '@/api/manual-mode-blocks';
import BasePage from '@/components/BasePage/BasePage.vue';
import ManualModeBlockDashboard from './components/ManualModeBlockDashboard.vue';
import useVariablesApi from '@/api/variables';
import {
  useManualPublisher,
  type ManualSnapshot
} from '@/views/Production/ObserverMode/useManualBroadcast';
import { useManualModeBlocksStore } from '@/stores/manual-mode-blocks';
import {
  MANUAL_MODE_GRID,
  REMOVED_MANUAL_MODE_WIDGET_IDS,
  getManualModeBlockLayoutId,
  normalizeManualModeBlockTitles,
  normalizeSavedManualModeLayout,
  type ManualModeLayoutItem
} from './manual-mode-layout';
import type {
  ManualModeBlock,
  ManualModeControlValuePayload,
  ManualModeControl
} from '@/api/manual-mode-blocks';
import { getVariableUnitLabel } from '@/stores/interfaces/variable';
import { showMessage } from '@/utils';

const manualModeBlocksStore = useManualModeBlocksStore();
const variablesApi = useVariablesApi();
const connection = useBackendConnectionStore();
const route = useRoute();
const entryKey = route.meta.manualEntryKey;
delete route.meta.manualEntryKey;

const applyingEntry = ref(entryKey !== undefined);
// Каждая явная смена конфигурации требует отдельного одноразового разрешения.
const accessError = ref('');
const parameterError = ref('');
const verificationPending = ref(true);
const entryError = computed(() => {
  if (accessError.value) return accessError.value;
  if (verificationPending.value) return 'Дождитесь проверки параметров ручного режима.';

  return parameterError.value;
});

const corrections = new Map<number, number>();
let loadedConfiguration: number | null = null;
let verification: AbortController | undefined;
let entryController = new AbortController();
let disposed = false;
let suspended = false;

function cancelEntry(): void {
  verificationPending.value = true;
  verification?.abort();
  verification = undefined;
  if (applyingEntry.value) entryController.abort();
}

function checkVisibility(): void {
  if (document.hidden) cancelEntry();
  else void verifyPendingEntry();
}

watch(
  () => connection.isUnavailable,
  unavailable => {
    if (unavailable) cancelEntry();
    else void verifyPendingEntry();
  },
  { flush: 'sync' }
);

function suspendPage(): void {
  suspended = true;
  cancelEntry();
}

function resumePage(): void {
  suspended = false;
  void verifyPendingEntry();
}

onBeforeRouteLeave(suspendPage);
const removeRouteListener = useRouter().afterEach((_to, from, failure) => {
  if (failure && from.meta.workMode === 'manual' && suspended) resumePage();
});

onBeforeUnmount((): void => {
  disposed = true;
  cancelEntry();
  removeRouteListener();
  window.removeEventListener('pageshow', resumePage);
  window.removeEventListener('pagehide', suspendPage);
  document.removeEventListener('visibilitychange', checkVisibility);
});

const state = reactive({
  networkPressure: null as number | null,
  pistonPressure: null as number | null,
  rodPressure: null as number | null,
  calculatedPressure: null as number | null,
  setPressure: null as number | null,
  maxPressureSupport: 120,
  minPressureSupport: 20,
  isSupportEnabled: false,
  maxPressure: 200,
  maxForce: 50,
  toleranceValue: 5,
  upperLimitPressure: 210,
  upperLimitForce: 52,
  lowerLimitPressure: 10,
  lowerLimitForce: 5,
  isOnline: true,
  hydraulicPressure: null as number | null,
  pressureChangeSpeed: null as number | null,
  isHydraulic: false,
  alarmTime: new Date(),
  alarmEnabled: false,
  alarmSoundEnabled: true,
  timerTime: new Date(new Date().setHours(0, 0, 0, 0)),
  timerEnabled: false,
  timerSoundEnabled: true
});

const MAX_PRESSURE_TO_FORCE_RATIO = state.maxPressure / state.maxForce;

const roundManualValue = (value: number): number =>
  Number((Number.isFinite(value) ? value : 0).toFixed(3));

const updateMaxPressure = (value: number) => {
  const pressure = Number(value) || 0;

  state.maxPressure = pressure;
  state.maxForce = roundManualValue(pressure / MAX_PRESSURE_TO_FORCE_RATIO);
};

const updateMaxForce = (value: number) => {
  const force = Number(value) || 0;

  state.maxForce = force;
  state.maxPressure = roundManualValue(force * MAX_PRESSURE_TO_FORCE_RATIO);
};

const maxPressureModel = computed({
  get: () => state.maxPressure,
  set: updateMaxPressure
});

const maxForceModel = computed({
  get: () => state.maxForce,
  set: updateMaxForce
});

const dashboardLayout = ref<ManualModeLayoutItem[]>([]);
const blockTitles = ref<Record<string, string>>({});
const blockControls = ref<Record<string, ManualModeControl[]>>({});
const blockIds = ref<Record<string, number>>({});
const variableUnits = ref<Record<number, string>>({});
const controlStyleMap = computed(() => manualModeBlocksStore.controlStyleMap);
const selectedConfigurationFilterValue = computed(() =>
  String(manualModeBlocksStore.selectedConfigurationId ?? '')
);
const manualModeWorkspaceColumns = MANUAL_MODE_GRID.colNum * 2;

const readonlyWorkspaceColumns = computed(() => {
  const layoutRightEdge = dashboardLayout.value.reduce(
    (rightEdge, item) => Math.max(rightEdge, item.x + item.w),
    0
  );

  return Math.min(
    manualModeWorkspaceColumns,
    Math.max(MANUAL_MODE_GRID.colNum, layoutRightEdge)
  );
});

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const applyBlocks = (blocks: ManualModeBlock[]): void => {
  const savedLayout = normalizeSavedManualModeLayout(
    blocks,
    manualModeWorkspaceColumns
  );

  const visibleBlocks = blocks.filter(block => {
    const layoutId = getManualModeBlockLayoutId(block);
    return !layoutId || !REMOVED_MANUAL_MODE_WIDGET_IDS.has(layoutId);
  });

  dashboardLayout.value = savedLayout.filter(
    item => !REMOVED_MANUAL_MODE_WIDGET_IDS.has(item.i)
  );
  blockTitles.value = normalizeManualModeBlockTitles(visibleBlocks);
  blockControls.value = visibleBlocks.reduce<
    Record<string, ManualModeControl[]>
  >((controlsByLayoutId, block) => {
    const layoutId = getManualModeBlockLayoutId(block);
    if (layoutId && !controlsByLayoutId[layoutId]) {
      controlsByLayoutId[layoutId] = block.controls ?? [];
    }
    return controlsByLayoutId;
  }, {});
  blockIds.value = visibleBlocks.reduce<Record<string, number>>(
    (idsByLayoutId, block) => {
      const layoutId = getManualModeBlockLayoutId(block);
      if (layoutId && !idsByLayoutId[layoutId]) {
        idsByLayoutId[layoutId] = block.id;
      }
      return idsByLayoutId;
    },
    {}
  );
};

const loadManualModeConfiguration = async (
  configurationId: number
): Promise<void> => {
  applyBlocks([]);
  const blocks = await useManualModeBlocksApi().fetchBlocks(configurationId);

  if (!disposed && manualModeBlocksStore.selectedConfigurationId === configurationId) {
    applyBlocks(blocks);
    loadedConfiguration = configurationId;
  }
};

const handleConfigurationChange = async (value: string): Promise<void> => {
  const configurationId = Number(value);

  if (
    disposed || suspended || applyingEntry.value || document.hidden || connection.isUnavailable ||
    !Number.isInteger(configurationId) ||
    configurationId < 1 ||
    configurationId === manualModeBlocksStore.selectedConfigurationId
  ) {
    return;
  }

  if (!manualModeBlocksStore.selectConfiguration(configurationId)) return;

  cancelEntry();
  loadedConfiguration = null;
  corrections.clear();
  parameterError.value = '';
  accessError.value = '';
  applyingEntry.value = true;
  entryController = new AbortController();
  applyBlocks([]);
  try {
    await initializeBlocks(configurationId, true);
  } catch (error) {
    if (disposed) return;

    accessError.value = getErrorMessage(error, 'Не удалось загрузить выбранную конфигурацию');
    showMessage('', accessError.value, 'e');
  } finally {
    applyingEntry.value = false;
    void verifyPendingEntry();
  }
};

function reportParameterError(configurationId: number, reason: string): void {
  const configuration = manualModeBlocksStore.configurations.find(item => item.id === configurationId);
  parameterError.value = `Параметры ручного режима «${configuration?.name ?? configurationId}» не подтверждены. ${reason}`;
  showMessage('', parameterError.value, 'e');
}

// Восстановление панели никогда не повторяет применение уставок или команду оператора.
async function verifyPendingEntry(): Promise<void> {
  const configurationId = loadedConfiguration;
  if (
    !verificationPending.value || verification || disposed || suspended ||
    applyingEntry.value || accessError.value || document.hidden || connection.isUnavailable ||
    configurationId === null || configurationId !== manualModeBlocksStore.selectedConfigurationId
  ) return;

  const controller = new AbortController();
  verification = controller;

  const isCurrent = (): boolean =>
    !disposed && !controller.signal.aborted && verification === controller &&
    configurationId === manualModeBlocksStore.selectedConfigurationId;

  try {
    await useManualModeBlocksApi().verifyEntry(
      configurationId,
      Array.from(corrections, ([variableId, value]) => ({ variableId, value })),
      controller.signal
    );
    if (!isCurrent()) return;

    if (parameterError.value) showMessage('', 'Параметры ручного режима подтверждены', 's');
    parameterError.value = '';
  } catch (error) {
    if (!isCurrent()) return;

    reportParameterError(configurationId, getErrorMessage(error, 'Нет подтверждения от сервера'));
  } finally {
    if (isCurrent()) {
      verification = undefined;
      verificationPending.value = false;
    }
  }
}

function handleNumberWritten(
  configurationId: number,
  correction: ManualModeControlValuePayload
): void {
  if (
    disposed || accessError.value || configurationId !== loadedConfiguration ||
    configurationId !== manualModeBlocksStore.selectedConfigurationId
  ) return;

  corrections.set(correction.variableId, correction.value);
  if (!parameterError.value && !verificationPending.value) return;

  verification?.abort();
  verification = undefined;
  verificationPending.value = true;
  void verifyPendingEntry();
}

async function initializeBlocks(configurationId: number, selection = false): Promise<void> {
  if (disposed) return;
  if (!selection && entryKey === undefined)
    return loadManualModeConfiguration(configurationId);

  let key = selection ? null : entryKey;
  try {
    if (selection) {
      key = await useManualModeBlocksApi().selectionKey(configurationId, entryController.signal);
    }
    if (typeof key !== 'string' || !key)
      throw new Error('Сервер не подтвердил применение значений при входе');
    if (disposed || manualModeBlocksStore.selectedConfigurationId !== configurationId) return;

    if (!entryController.signal.aborted && !document.hidden && !connection.isUnavailable) {
      const blocks = await useManualModeBlocksApi().applyEntry(
        configurationId,
        key,
        entryController.signal
      );
      if (disposed || manualModeBlocksStore.selectedConfigurationId !== configurationId) return;

      if (!entryController.signal.aborted) {
        applyBlocks(blocks);
        loadedConfiguration = configurationId;
        verificationPending.value = false;
        return;
      }
    }
  } catch (error) {
    if (disposed || manualModeBlocksStore.selectedConfigurationId !== configurationId) return;

    if (!key) {
      accessError.value = entryController.signal.aborted
        ? 'Выбор конфигурации не подтверждён. Откройте ручной режим заново.'
        : getErrorMessage(error, 'Сервер не подтвердил доступ к ручному режиму');
      showMessage('', accessError.value, 'e');
    } else if (!entryController.signal.aborted) {
      verificationPending.value = false;
      reportParameterError(configurationId, getErrorMessage(error, 'Нет подтверждения от сервера'));
    }
  }

  // Даже если вкладка уже вернулась на экран, сначала дожидаемся загрузки её блоков.
  await loadManualModeConfiguration(configurationId);
}

onMounted(async (): Promise<void> => {
  window.addEventListener('pagehide', suspendPage);
  window.addEventListener('pageshow', resumePage);
  document.addEventListener('visibilitychange', checkVisibility);

  try {
    await manualModeBlocksStore.fetchConfigurations();
    if (disposed) return;

    const configurationId = manualModeBlocksStore.restoreSelectedConfiguration();

    if (configurationId === null) {
      throw new Error('Нет доступных конфигураций ручного режима');
    }

    const [variables] = await Promise.all([
      variablesApi.fetchVariables(),
      manualModeBlocksStore.fetchControlStyles()
    ]);

    await initializeBlocks(configurationId);

    variableUnits.value = variables.reduce<Record<number, string>>(
      (units, variable) => {
        const unit = getVariableUnitLabel(variable.unit);
        if (unit) units[variable.id] = unit;
        return units;
      },
      {}
    );
  } catch (error) {
    if (disposed) return;

    const message = getErrorMessage(
      error,
      'Не удалось загрузить панель ручного режима'
    );
    accessError.value = message;
    showMessage('', message, 'e');
  } finally {
    applyingEntry.value = false;
    void verifyPendingEntry();
  }
});

const handleStop = () => {};
const handleUp = () => {};
const handleDown = () => {};

const buildManualSnapshot = (): ManualSnapshot => ({
  isOnline: state.isOnline,
  networkPressure: state.networkPressure,
  pistonPressure: state.pistonPressure,
  rodPressure: state.rodPressure,
  calculatedPressure: state.calculatedPressure,
  setPressure: state.setPressure,
  hydraulicPressure: state.hydraulicPressure,
  pressureChangeSpeed: state.pressureChangeSpeed,
  maxPressure: state.maxPressure,
  maxForce: state.maxForce,
  toleranceValue: state.toleranceValue,
  upperLimitPressure: state.upperLimitPressure,
  upperLimitForce: state.upperLimitForce,
  lowerLimitPressure: state.lowerLimitPressure,
  lowerLimitForce: state.lowerLimitForce,
  isHydraulic: state.isHydraulic,
  isSupportEnabled: state.isSupportEnabled
});

useManualPublisher(buildManualSnapshot, state);
</script>

<style scoped>
.mm :deep(.base-page__content) {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  overflow-x: auto;
}
</style>
