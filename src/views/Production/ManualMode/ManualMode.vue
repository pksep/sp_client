<template>
  <BasePage class="mm" data-testid="ManualMode">
    <template #title>Ручной режим</template>
    <template #default>
      <ManualModeBlockDashboard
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
        :state="state"
        @down="handleDown"
        @layout-user-change="saveDashboardLayout"
        @stop="handleStop"
        @up="handleUp"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import ManualModeBlockDashboard from './components/ManualModeBlockDashboard.vue';
import {
  useManualPublisher,
  type ManualSnapshot
} from '@/views/Production/ObserverMode/useManualBroadcast';

const STORAGE_KEY = 'mm-block-layout-v3';
const DEFAULT_LAYOUT = [
  { x: 0, y: 0, w: 17, h: 8, i: 'support' },
  { x: 0, y: 8, w: 17, h: 13, i: 'settings' },
  { x: 17, y: 0, w: 28, h: 10, i: 'air' },
  { x: 17, y: 10, w: 28, h: 13, i: 'control' },
  { x: 45, y: 0, w: 17, h: 6, i: 'hydraulic' },
  { x: 45, y: 6, w: 17, h: 5, i: 'bath' },
  { x: 45, y: 11, w: 17, h: 5, i: 'rod' },
  { x: 45, y: 16, w: 17, h: 6, i: 'alarm' },
  { x: 45, y: 22, w: 17, h: 6, i: 'timer' }
] as const;

const KNOWN_WIDGETS = new Set(DEFAULT_LAYOUT.map(item => item.i));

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

const dashboardLayout = ref<
  { x: number; y: number; w: number; h: number; i: string }[]
>([...DEFAULT_LAYOUT]);

onMounted(() => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;

  try {
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return;

    dashboardLayout.value = parsed.filter(
      item =>
        item &&
        typeof item.x === 'number' &&
        typeof item.y === 'number' &&
        typeof item.w === 'number' &&
        typeof item.h === 'number' &&
        typeof item.i === 'string' &&
        KNOWN_WIDGETS.has(item.i)
    );
  } catch {
    dashboardLayout.value = [...DEFAULT_LAYOUT];
  }
});

const saveDashboardLayout = (
  layout: { x: number; y: number; w: number; h: number; i: string }[]
) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
};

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
}
</style>
