<template>
  <div class="auto-cycle-panel" data-testid="AutoModeCyclePanel">
    <!-- Header: название + статус + кнопки -->
    <div class="auto-cycle-panel__header">
      <div class="auto-cycle-panel__info">
        <span class="auto-cycle-panel__name">{{ cycle.name }}</span>
        <span class="auto-cycle-panel__description">{{
          cycle.description
        }}</span>
        <div class="auto-cycle-panel__status-line">
          <CycleStatusBadge :status="cycleStatus" />
          <span class="auto-cycle-panel__time">{{
            formatTime(totalElapsed)
          }}</span>
        </div>
      </div>
      <AutoModeControlButtons
        :cycle-status="cycleStatus"
        @pause="emit('pause')"
        @start="emit('start')"
        @stop="emit('stop')"
      />
    </div>

    <!-- Список действий -->
    <AutoModeActionList
      :action-statuses="actionStatuses"
      :action-timers="actionTimers"
      :actions="cycle.actions"
      :result-statuses="resultStatuses"
      :result-timers="resultTimers"
    />
  </div>
</template>

<script setup lang="ts">
import type { ICycle, CycleStatus } from '@/stores/interfaces/cycle';
import CycleStatusBadge from './CycleStatusBadge.vue';
import AutoModeControlButtons from './AutoModeControlButtons.vue';
import AutoModeActionList from './AutoModeActionList.vue';

defineProps<{
  cycle: ICycle;
  cycleStatus: CycleStatus;
  totalElapsed: number;
  actionStatuses: Record<number, CycleStatus>;
  actionTimers: Record<number, number>;
  resultStatuses: Record<string, CycleStatus>;
  resultTimers: Record<string, number>;
}>();

const emit = defineEmits<{
  (e: 'start'): void;
  (e: 'pause'): void;
  (e: 'stop'): void;
}>();

const formatTime = (seconds: number): string => {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${String(min).padStart(2, '0')} мин ${String(sec).padStart(2, '0')} сек`;
};
</script>

<style scoped>
.auto-cycle-panel {
  --auto-mode-title-color: #1f2937;
  --auto-mode-description-color: #6b7280;
  background-color: #ffffff;
  border-radius: 10px;
  box-shadow:
    0 1px 3px rgba(0, 0, 0, 0.06),
    0 1px 2px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  padding: 16px;
}

.auto-cycle-panel__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding-bottom: 14px;
  border-bottom: 1px solid #f3f4f6;
  gap: 12px;
  flex-wrap: wrap;
}

.auto-cycle-panel__info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.auto-cycle-panel__name {
  font-size: 20px;
  font-weight: 500;
  color: var(--auto-mode-title-color);
  line-height: 1.15;
}

.auto-cycle-panel__description {
  font-size: 13px;
  font-weight: 400;
  color: var(--auto-mode-description-color);
  line-height: 1.2;
}

.auto-cycle-panel__status-line {
  display: flex;
  align-items: center;
  gap: 8px;
}

.auto-cycle-panel__time {
  font-size: 13px;
  font-weight: 400;
  color: var(--auto-mode-description-color);
  font-variant-numeric: tabular-nums;
}
</style>
