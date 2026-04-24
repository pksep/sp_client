<template>
  <div class="observer-manual-panel" data-testid="ObserverModeManualPanel">
    <MmControlBlock readonly :state="controlState" />
    <MmAirBlock readonly :state="airState" />
    <MmSettingsBlock readonly :state="settingsState" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ManualSnapshot } from '../useManualBroadcast';
import MmControlBlock from '@/views/Production/ManualMode/components/blocks/MmControlBlock.vue';
import MmAirBlock from '@/views/Production/ManualMode/components/blocks/MmAirBlock.vue';
import MmSettingsBlock from '@/views/Production/ManualMode/components/blocks/MmSettingsBlock.vue';

const props = defineProps<{
  snapshot: ManualSnapshot;
}>();

const controlState = computed(() => ({
  isOnline: props.snapshot.isOnline,
  hydraulicPressure: props.snapshot.hydraulicPressure,
  pressureChangeSpeed: props.snapshot.pressureChangeSpeed
}));

const airState = computed(() => ({
  networkPressure: props.snapshot.networkPressure,
  pistonPressure: props.snapshot.pistonPressure,
  rodPressure: props.snapshot.rodPressure,
  calculatedPressure: props.snapshot.calculatedPressure,
  setPressure: props.snapshot.setPressure
}));

const settingsState = computed(() => ({
  maxPressure: props.snapshot.maxPressure,
  maxForce: props.snapshot.maxForce,
  toleranceValue: props.snapshot.toleranceValue,
  upperLimitPressure: props.snapshot.upperLimitPressure,
  upperLimitForce: props.snapshot.upperLimitForce,
  lowerLimitPressure: props.snapshot.lowerLimitPressure,
  lowerLimitForce: props.snapshot.lowerLimitForce
}));
</script>

<style scoped>
.observer-manual-panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  height: 100%;
  overflow: hidden auto;
}
</style>
