<template>
  <BasePage class="mm" data-testid="ManualMode">
    <template #title>Ручной режим</template>

    <template #default>
      <!-- ─── MAIN BODY: 40 / 60 ────────────────────────────────────── -->
      <div class="mm-body">
        <!-- LEFT 40%: input panels -->
        <ManualModeLeftPanel v-model:state="state" />

        <!-- RIGHT 60%: gauges + chart grid -->
        <ManualModeGaugeDashboard v-model:layout="layout" />
      </div>

      <!-- ─── BOTTOM CONTROL BAR: STICKY & UNIFIED ────────────────────── -->
      <ManualModeControlBar
        v-model:alarm="state.alarm"
        v-model:isHydraulic="state.isHydraulic"
        v-model:isOnline="state.isOnline"
        v-model:timer="state.timer"
        @down="handleDown"
        @stop="handleStop"
        @up="handleUp"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted, watch } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';

import ManualModeLeftPanel from './components/ManualModeLeftPanel.vue';
import ManualModeGaugeDashboard from './components/ManualModeGaugeDashboard.vue';
import ManualModeControlBar from './components/ManualModeControlBar.vue';

const STORAGE_KEY = 'mm-dashboard-layout-v4';
const layout = ref<{ x: number; y: number; w: number; h: number; i: string }[]>(
  []
);

onMounted(() => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      layout.value = JSON.parse(saved);
    } catch {
      layout.value = [];
    }
  }
});

watch(
  layout,
  newVal => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newVal));
  },
  { deep: true }
);

const state = reactive({
  isOnline: true,
  timer: new Date(),
  alarm: new Date(),
  maxPressureSupport: 120,
  minPressureSupport: 20,
  maxPressure: 200,
  maxForce: 50,
  toleranceValue: 5,
  upperLimit: 210,
  lowerLimit: 10,
  mainValue: 42,
  isHydraulic: false,
  isSupportEnabled: false
});

// ─── Handlers ─────────────────────────────────────────────────────────────────
const handleUp = () => {
  console.log('Up clicked');
};
const handleDown = () => {
  console.log('Down clicked');
};
const handleStop = () => {
  console.log('EMERGENCY STOP');
};
</script>

<style scoped>
/* ══════════════════════════ BASE ════════════════════════════════════════════ */
.mm :deep(.base-page__content) {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* ══════════════════════════ BODY ════════════════════════════════════════════ */
.mm-body {
  display: flex;
  gap: 24px;
  align-items: flex-start;
  flex: 1;
}

/* ══════════════════════════ RESPONSIVE ══════════════════════════════════════ */
@media (max-width: 1050px) {
  .mm-body {
    flex-direction: column;
  }
}
</style>
