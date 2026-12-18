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
import { onBeforeRouteLeave, useRoute } from 'vue-router';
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
const failedConfiguration = ref<number | null>(null);
const parameterError = ref('');
const entryError = computed(() => accessError.value || (
  failedConfiguration.value === manualModeBlocksStore.selectedConfigurationId
    ? parameterError.value
    : ''
));
const corrections = new Map<number, number>();
let verification: AbortController | undefined;
let entryController = new AbortController();
let disposed = false;

function cancelEntry(): void {
  if (applyingEntry.value) entryController.abort();
}

function checkVisibility(): void {
  if (document.hidden) cancelEntry();
}

watch(
  () => connection.isUnavailable,
  unavailable => {
    if (unavailable) cancelEntry();
  }
);

onBeforeRouteLeave(cancelEntry);
onBeforeUnmount((): void => {
  disposed = true;
  verification?.abort();
  cancelEntry();
  window.removeEventListener('pagehide', cancelEntry);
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

  if (manualModeBlocksStore.selectedConfigurationId === configurationId) {
    applyBlocks(blocks);
  }
};

const handleConfigurationChange = async (value: string): Promise<void> => {
  const configurationId = Number(value);

  if (
    disposed || applyingEntry.value || document.hidden || connection.isUnavailable ||
    !Number.isInteger(configurationId) ||
    configurationId < 1 ||
    configurationId === manualModeBlocksStore.selectedConfigurationId
  ) {
    return;
  }

  if (!manualModeBlocksStore.selectConfiguration(configurationId)) return;

  verification?.abort();
  corrections.clear();
  parameterError.value = '';
  failedConfiguration.value = null;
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
  }
};

function reportParameterError(configurationId: number, reason: string): void {
  const configuration = manualModeBlocksStore.configurations.find(item => item.id === configurationId);
  failedConfiguration.value = configurationId;
  parameterError.value = `Не удалось применить параметры ручного режима «${configuration?.name ?? configurationId}». ${reason}`;
  showMessage('', parameterError.value, 'e');
}

async function handleNumberWritten(
  configurationId: number,
  correction: ManualModeControlValuePayload
): Promise<void> {
  if (
    disposed || accessError.value ||
    configurationId !== failedConfiguration.value ||
    configurationId !== manualModeBlocksStore.selectedConfigurationId
  ) return;

  corrections.set(correction.variableId, correction.value);
  verification?.abort();
  const controller = new AbortController();
  verification = controller;

  try {
    await useManualModeBlocksApi().verifyEntry(
      configurationId,
      Array.from(corrections, ([variableId, value]) => ({ variableId, value })),
      controller.signal
    );
    if (controller.signal.aborted || disposed) return;

    parameterError.value = '';
    failedConfiguration.value = null;
    corrections.clear();
    showMessage('', 'Параметры ручного режима подтверждены', 's');
  } catch (error) {
    if (controller.signal.aborted || disposed) return;

    reportParameterError(configurationId, getErrorMessage(error, 'Нет подтверждения от сервера'));
  }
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
    if (
      disposed ||
      manualModeBlocksStore.selectedConfigurationId !== configurationId ||
      entryController.signal.aborted ||
      document.hidden ||
      connection.isUnavailable
    )
      throw new Error('Переход прерван');

    const blocks = await useManualModeBlocksApi().applyEntry(
      configurationId,
      key,
      entryController.signal
    );
    if (disposed) return;
    if (entryController.signal.aborted) throw new Error('Переход прерван');

    applyBlocks(blocks);
  } catch (error) {
    if (disposed) return;

    const reason = entryController.signal.aborted
      ? 'Переход прерван'
      : getErrorMessage(error, 'Нет подтверждения от сервера');

    if (!key || entryController.signal.aborted) {
      accessError.value = reason;
      showMessage('', reason, 'e');
    } else {
      reportParameterError(configurationId, reason);
    }
    await loadManualModeConfiguration(configurationId);
  }
}

onMounted(async (): Promise<void> => {
  window.addEventListener('pagehide', cancelEntry);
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
    if (applyingEntry.value) accessError.value = message;
    showMessage('', message, 'e');
  } finally {
    applyingEntry.value = false;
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
