<template>
  <BasePage class="mm" data-testid="ManualMode">
    <template #title>Ручной режим</template>
    <template #default>
      <ManualModeBlockDashboard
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
        :selected-configuration-id="selectedConfigurationFilterValue"
        :state="state"
        :variable-units="variableUnits"
        :workspace-columns="readonlyWorkspaceColumns"
        @down="handleDown"
        @stop="handleStop"
        @up="handleUp"
        @update:selected-configuration-id="handleConfigurationChange"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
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
  ManualModeControl
} from '@/api/manual-mode-blocks';
import { getVariableUnitLabel } from '@/stores/interfaces/variable';
import { showMessage } from '@/utils';

const manualModeBlocksStore = useManualModeBlocksStore();
const variablesApi = useVariablesApi();

const state = reactive({
  networkPressure: null as number | null,
  pistonPressure: 85 as number | null,
  rodPressure: 42 as number | null,
  calculatedPressure: 64 as number | null,
  setPressure: 72 as number | null,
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
  hydraulicPressure: 126,
  pressureChangeSpeed: 2.4,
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

const syncConfiguredNumberValues = async (blocks: ManualModeBlock[]) => {
  const valuesByVariableId = new Map<number, number>();

  blocks.forEach(block => {
    block.controls.forEach(control => {
      if (
        control.type !== 'numberInput' ||
        control.systemBinding ||
        !Number.isInteger(control.variableId) ||
        control.variableId < 1
      ) {
        return;
      }

      const value = Number(control.defaultValue ?? 0);
      if (Number.isFinite(value)) {
        valuesByVariableId.set(control.variableId, value);
      }
    });
  });

  const results = await Promise.allSettled(
    Array.from(valuesByVariableId, ([variableId, value]) =>
      variablesApi.writeVariableValue(variableId, value)
    )
  );
  const failedCount = results.filter(
    result => result.status === 'rejected'
  ).length;

  if (failedCount > 0) {
    showMessage(
      '',
      `Не удалось отправить значения ручного режима: ${failedCount}`,
      'e'
    );
  }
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
  const blocks = await manualModeBlocksStore.fetchBlocks(configurationId);

  await syncConfiguredNumberValues(blocks);
  applyBlocks(blocks);
};

const handleConfigurationChange = async (value: string): Promise<void> => {
  const configurationId = Number(value);

  if (
    !Number.isInteger(configurationId) ||
    configurationId < 1 ||
    configurationId === manualModeBlocksStore.selectedConfigurationId
  ) {
    return;
  }

  if (!manualModeBlocksStore.selectConfiguration(configurationId)) return;

  try {
    await loadManualModeConfiguration(configurationId);
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(
        error,
        'Не удалось загрузить выбранную конфигурацию ручного режима'
      ),
      'e'
    );
  }
};

onMounted(async (): Promise<void> => {
  try {
    await manualModeBlocksStore.fetchConfigurations();

    const configurationId = manualModeBlocksStore.selectedConfigurationId;

    if (configurationId === null) {
      throw new Error('Нет доступных конфигураций ручного режима');
    }

    const [variables] = await Promise.all([
      variablesApi.fetchVariables(),
      manualModeBlocksStore.fetchControlStyles(),
      loadManualModeConfiguration(configurationId)
    ]);

    variableUnits.value = variables.reduce<Record<number, string>>(
      (units, variable) => {
        const unit = getVariableUnitLabel(variable.unit);
        if (unit) units[variable.id] = unit;
        return units;
      },
      {}
    );
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось загрузить панель ручного режима'),
      'e'
    );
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
