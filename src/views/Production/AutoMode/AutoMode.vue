<template>
  <BasePage class="auto-mode" data-testid="AutoMode">
    <template #title>Автоматический режим</template>

    <template #default>
      <!-- Селектор цикла -->
      <div class="auto-mode__selector">
        <YBaseFilter
          class="auto-mode__filter"
          data-testid="AutoMode-CycleFilter"
          title="Цикл:"
          is-posible-to-clear
          :options="cycleStore.cycleOptions"
          @change="handleCycleChange"
        />
      </div>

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
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import AutoModeCyclePanel from './components/AutoModeCyclePanel.vue';
import { useCycleStore } from '@/stores/cycle';

defineOptions({
  name: 'AutoMode'
});

const cycleStore = useCycleStore();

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

.auto-mode__placeholder {
  font-size: 12px;
  color: #6b7280;
}

.auto-mode__placeholder-asterisk {
  color: var(--error-color, #ef4444);
  margin-right: 2px;
}
</style>
