<template>
  <div class="auto-action-list" data-testid="AutoModeActionList">
    <div
      v-for="(action, index) in actions"
      :key="action.id"
      class="auto-action-item"
      :data-testid="`AutoModeActionList-Item-${index}`"
    >
      <div class="auto-action-item__left">
        <CycleStatusBadge
          :data-testid="`AutoModeActionList-Item-${index}-Status`"
          :show-label="false"
          :status="actionStatuses[action.id] || 'idle'"
        />
        <div class="auto-action-item__info">
          <span class="auto-action-item__title">{{ action.title }}</span>
          <span class="auto-action-item__description">{{
            action.description
          }}</span>
        </div>
      </div>
      <div class="auto-action-item__time">
        {{ formatTime(actionTimers[action.id] || 0) }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ICycleAction, CycleStatus } from '@/stores/interfaces/cycle';
import CycleStatusBadge from './CycleStatusBadge.vue';

defineProps<{
  actions: ICycleAction[];
  actionStatuses: Record<number, CycleStatus>;
  actionTimers: Record<number, number>;
}>();

const formatTime = (seconds: number): string => {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${String(min).padStart(2, '0')} мин ${String(sec).padStart(2, '0')} сек`;
};
</script>

<style scoped>
.auto-action-list {
  display: flex;
  flex-direction: column;
}

.auto-action-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #f3f4f6;
}

.auto-action-item:last-child {
  border-bottom: none;
}

.auto-action-item__left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.auto-action-item__info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.auto-action-item__title {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
  line-height: 1.3;
}

.auto-action-item__description {
  font-size: 12px;
  font-weight: 400;
  color: #9ca3af;
  line-height: 1.2;
}

.auto-action-item__time {
  font-size: 13px;
  font-weight: 400;
  color: #6b7280;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
</style>
