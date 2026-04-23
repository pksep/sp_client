<template>
  <BasePage class="mm" data-testid="ManualMode">
    <template #title>Ручной режим</template>
    <template #default>
      <ManualModeTopSection
        :state="state"
        v-model:is-support-enabled="state.isSupportEnabled"
        v-model:max-pressure-support="state.maxPressureSupport"
        v-model:min-pressure-support="state.minPressureSupport"
      />
      <ManualModeBottomSection
        :state="state"
        v-model:max-pressure="state.maxPressure"
        v-model:max-force="state.maxForce"
        v-model:tolerance-value="state.toleranceValue"
        v-model:upper-limit-pressure="state.upperLimitPressure"
        v-model:upper-limit-force="state.upperLimitForce"
        v-model:lower-limit-pressure="state.lowerLimitPressure"
        v-model:lower-limit-force="state.lowerLimitForce"
        v-model:is-hydraulic="state.isHydraulic"
        v-model:alarm-time="state.alarmTime"
        v-model:alarm-enabled="state.alarmEnabled"
        v-model:alarm-sound-enabled="state.alarmSoundEnabled"
        v-model:timer-time="state.timerTime"
        v-model:timer-enabled="state.timerEnabled"
        v-model:timer-sound-enabled="state.timerSoundEnabled"
        @stop="handleStop"
        @up="handleUp"
        @down="handleDown"
        @toggle-online="state.isOnline = !state.isOnline"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import ManualModeTopSection from './components/ManualModeTopSection.vue';
import ManualModeBottomSection from './components/ManualModeBottomSection.vue';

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
  timerSoundEnabled: true,
});

const handleStop = () => {};
const handleUp = () => {};
const handleDown = () => {};
</script>

<style scoped>
.mm :deep(.base-page__content) {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
