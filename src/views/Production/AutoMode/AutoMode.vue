<template>
  <BasePage class="auto-mode" data-testid="AutoMode">
    <template #title>Автоматический режим</template>

    <template #default>
      <!-- Селектор цикла -->
      <div class="auto-mode__selector">
        <YBaseFilter
          class="auto-mode__filter"
          data-testid="AutoMode-CycleFilter"
          default-option="Не выбрано"
          title="Цикл:"
          is-posible-to-clear
          :options="cycleStore.cycleOptions"
          @change="handleCycleChange"
        />
      </div>

      <!-- ─── MAIN BODY: 40 / 60 ────────────────────────────────────── -->
      <div class="auto-mode__body">
        <!-- LEFT 40%: cycle panel or placeholder -->
        <div class="auto-mode__left">
          <!-- Состояние: цикл не выбран -->
          <div v-if="!cycleStore.selectedCycle" class="auto-mode__placeholder">
            <span class="auto-mode__placeholder-asterisk">*</span>Чтобы начать
            работу, выберите цикл
          </div>

          <!-- Состояние: цикл выбран -->
          <AutoModeCyclePanel
            v-else
            :action-statuses="cycleStore.actionStatuses"
            :action-timers="cycleStore.actionTimers"
            :cycle="cycleStore.selectedCycle"
            :cycle-status="cycleStore.cycleStatus"
            :total-elapsed="cycleStore.totalElapsed"
            @pause="cycleStore.pauseCycle"
            @start="cycleStore.startCycle"
            @stop="cycleStore.stopCycle"
          />
        </div>

        <!-- RIGHT 60%: sensor dashboard -->
        <SensorDashboard v-model:layout="dashboardLayout" />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import AutoModeCyclePanel from './components/AutoModeCyclePanel.vue';
import SensorDashboard from '@/components/SensorDashboard/SensorDashboard.vue';
import { useCycleStore } from '@/stores/cycle';

defineOptions({
  name: 'AutoMode'
});

const cycleStore = useCycleStore();

const STORAGE_KEY = 'am-dashboard-layout-v1';
const dashboardLayout = ref<
  { x: number; y: number; w: number; h: number; i: string }[]
>([]);

onMounted(() => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      dashboardLayout.value = JSON.parse(saved);
    } catch {
      dashboardLayout.value = [];
    }
  }
});

watch(
  dashboardLayout,
  newVal => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newVal));
  },
  { deep: true }
);

const handleCycleChange = (value: string | string[]): void => {
  if (!value || (Array.isArray(value) && value.length === 0)) {
    cycleStore.selectCycle(null);
    return;
  }
  const id = Array.isArray(value) ? Number(value[0]) : Number(value);
  cycleStore.selectCycle(id);
};
</script>

<style scoped>
.auto-mode__selector {
  margin-bottom: 16px;
}

.auto-mode__filter {
  width: 220px;
}

/* ══════════════════════════ BODY 40/60 ══════════════════════════════════════ */
.auto-mode__body {
  display: flex;
  gap: 24px;
  align-items: flex-start;
  flex: 1;
}

.auto-mode__left {
  flex: 0 0 40%;
  min-width: 0;
}

.auto-mode__placeholder {
  font-size: 12px;
  color: #6b7280;
}

.auto-mode__placeholder-asterisk {
  color: var(--error-color, #ef4444);
  margin-right: 2px;
}

/* ══════════════════════════ RESPONSIVE ══════════════════════════════════════ */
@media (max-width: 1050px) {
  .auto-mode__body {
    flex-direction: column;
  }

  .auto-mode__left {
    flex: 0 0 auto;
    width: 100%;
  }
}
</style>
