<template>
  <BasePage class="auto-mode" data-testid="AutoMode">
    <template #title>Автоматический режим</template>

    <template #default>
      <!-- ─── MAIN BODY: 40 / 60 ────────────────────────────────────── -->
      <div class="auto-mode__body">
        <!-- LEFT 40%: cycle panel or placeholder -->
        <div class="auto-mode__left">
          <div class="auto-mode__selector">
            <YBaseFilter
              class="auto-mode__filter"
              data-testid="AutoMode-CycleFilter"
              default-option="Не выбрано"
              title="Цикл:"
              is-posible-to-clear
              :options="cycleStore.cycleOptions"
              :selected-values="selectedCycleValues"
              @change="handleCycleChange"
            />
            <div
              v-if="cycleStore.cycleStatus !== 'idle'"
              class="auto-mode__status-row"
            >
              <div class="auto-mode__status" :class="cycleStore.cycleStatus">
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
            :current-action-index="cycleStore.currentActionIndex"
            :result-statuses="cycleStore.resultStatuses"
            :result-timers="cycleStore.resultTimers"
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
import { ref, onMounted, watch, computed } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import AutoModeCyclePanel from './components/AutoModeCyclePanel.vue';
import SensorDashboard from '@/components/SensorDashboard/SensorDashboard.vue';
import { useCycleStore } from '@/stores/cycle';
import pendingIcon from '@/assets/icons/pending.svg';
import processIcon from '@/assets/icons/process.svg';
import pauseIcon from '@/assets/icons/pause.svg';
import stopIcon from '@/assets/icons/stop.svg';
import completedIcon from '@/assets/icons/completed.svg';

defineOptions({
  name: 'AutoMode'
});

const cycleStore = useCycleStore();

const STATUS_MAP: Record<string, { label: string; icon: string }> = {
  idle: { label: '', icon: pendingIcon },
  running: { label: 'В РАБОТЕ', icon: processIcon },
  paused: { label: 'НА ПАУЗЕ', icon: pauseIcon },
  error: { label: 'АВАРИЯ', icon: stopIcon },
  completed: { label: 'ВЫПОЛНЕНО', icon: completedIcon }
};

const cycleStatusLabel = computed(() => {
  return STATUS_MAP[cycleStore.cycleStatus]?.label || '';
});

const cycleStatusIcon = computed(
  () => STATUS_MAP[cycleStore.cycleStatus]?.icon || pendingIcon
);

const STORAGE_KEY = 'am-dashboard-layout-v1';
const SELECTED_CYCLE_STORAGE_KEY = 'am-selected-cycle-id-v1';
const dashboardLayout = ref<
  { x: number; y: number; w: number; h: number; i: string }[]
>([]);

const selectedCycleValues = computed<string[]>(() => {
  return cycleStore.selectedCycle ? [String(cycleStore.selectedCycle.id)] : [];
});

onMounted(() => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      dashboardLayout.value = JSON.parse(saved);
    } catch {
      dashboardLayout.value = [];
    }
  }

  const savedCycleId = localStorage.getItem(SELECTED_CYCLE_STORAGE_KEY);
  if (!savedCycleId) return;

  const cycleId = Number(savedCycleId);
  if (!Number.isFinite(cycleId)) {
    localStorage.removeItem(SELECTED_CYCLE_STORAGE_KEY);
    return;
  }

  const cycleExists = cycleStore.allCycles.some(cycle => cycle.id === cycleId);
  if (!cycleExists) {
    localStorage.removeItem(SELECTED_CYCLE_STORAGE_KEY);
    return;
  }

  cycleStore.selectCycle(cycleId);
});

watch(
  dashboardLayout,
  newVal => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newVal));
  },
  { deep: true }
);

watch(
  () => cycleStore.selectedCycle?.id ?? null,
  cycleId => {
    if (cycleId === null) {
      localStorage.removeItem(SELECTED_CYCLE_STORAGE_KEY);
      return;
    }

    localStorage.setItem(SELECTED_CYCLE_STORAGE_KEY, String(cycleId));
  }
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
  display: flex;
  justify-content: space-between;
  align-items: stretch;
  gap: 16px;
  margin-bottom: 12px;
}

.auto-mode__filter {
  width: 220px;
}

.auto-mode__status-row {
  display: flex;
  justify-content: flex-end;
  align-self: stretch;
  flex: 0 0 auto;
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
}
</style>
