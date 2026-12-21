<template>
  <div class="observer-cycle-panel" data-testid="ObserverModeCyclePanel">
    <div class="observer-cycle-panel__header">
      <div class="observer-cycle-panel__info">
        <span class="observer-cycle-panel__name">{{ cycle.name }}</span>
        <span class="observer-cycle-panel__description">{{
          cycle.description
        }}</span>
        <div class="observer-cycle-panel__status-line">
          <CycleStatusBadge :status="cycleStatus" />
          <span class="observer-cycle-panel__time">{{
            formatTime(totalElapsed)
          }}</span>
          <span v-if="remainingTime != null" class="observer-cycle-panel__time">
            осталось {{ formatTime(remainingTime) }}
          </span>
        </div>
      </div>
    </div>

    <div
      class="observer-cycle-panel__current"
      data-testid="ObserverModeCyclePanel-Current"
      :class="`observer-cycle-panel__current--${cycleStatus}`"
    >
      <span class="observer-cycle-panel__current-label">
        Сейчас выполняется
        <template v-if="currentAction">
          — шаг {{ currentActionIndex + 1 }} из {{ cycle.actions.length }}
        </template>
      </span>
      <span class="observer-cycle-panel__current-title">
        {{ currentActionTitle }}
      </span>
      <span
        v-if="currentActionDescription"
        class="observer-cycle-panel__current-description"
      >
        {{ currentActionDescription }}
      </span>
    </div>

    <AutoModeActionList
      :action-statuses="actionStatuses"
      :action-timers="actionTimers"
      :previous-action-timers="cycleStore.previousActionTimers"
      :result-actual-values="cycleStore.resultActualValues"
      :result-target-values="cycleStore.resultTargetValues"
      :actions="cycle.actions"
      :current-action-index="currentActionIndex"
      :cycle-status="cycleStatus"
      :result-statuses="resultStatuses"
      :result-timers="resultTimers"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ICycle, CycleStatus } from '@/stores/interfaces/cycle';
import { useCycleStore } from '@/stores/cycle';
import { plannedSeconds } from '@/views/Production/AutoMode/utils/resultExecution';
import CycleStatusBadge from '@/views/Production/AutoMode/components/CycleStatusBadge.vue';
import AutoModeActionList from '@/views/Production/AutoMode/components/AutoModeActionList.vue';

const props = defineProps<{
  cycle: ICycle;
  cycleStatus: CycleStatus;
  currentActionIndex: number;
  totalElapsed: number;
  actionStatuses: Record<number, CycleStatus>;
  actionTimers: Record<number, number>;
  resultStatuses: Record<string, CycleStatus>;
  resultTimers: Record<string, number>;
}>();

const cycleStore = useCycleStore();

const remainingTime = computed((): number | null => {
  const planned = plannedSeconds(
    props.cycle.actions,
    cycleStore.totalIterations
  );

  return planned == null
    ? null
    : Math.max(Math.floor(planned - props.totalElapsed), 0);
});

const currentAction = computed(
  () => props.cycle.actions[props.currentActionIndex] ?? null
);

const currentActionTitle = computed(() => {
  if (props.cycleStatus === 'idle') return 'Цикл в ожидании запуска';
  if (props.cycleStatus === 'completed') return 'Цикл завершён';
  return currentAction.value?.title ?? '—';
});

const currentActionDescription = computed(() => {
  if (props.cycleStatus === 'idle' || props.cycleStatus === 'completed') {
    return '';
  }
  return currentAction.value?.description ?? '';
});

const formatTime = (seconds: number): string => {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${String(min).padStart(2, '0')} мин ${String(sec).padStart(2, '0')} сек`;
};
</script>

<style scoped>
.observer-cycle-panel {
  --observer-title-color: #1f2937;
  --observer-description-color: #6b7280;
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
  background-color: #ffffff;
  border-radius: 10px;
  box-shadow:
    0 1px 3px rgba(0, 0, 0, 0.06),
    0 1px 2px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  padding: 15px;
}

.observer-cycle-panel__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding-bottom: 14px;
  border-bottom: 1px solid #f3f4f6;
  gap: 12px;
  flex-wrap: wrap;
}

.observer-cycle-panel__info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.observer-cycle-panel__name {
  font-size: 22px;
  font-weight: 500;
  color: var(--observer-title-color);
  line-height: 1.15;
}

.observer-cycle-panel__description {
  font-size: 15px;
  font-weight: 400;
  color: var(--observer-description-color);
  line-height: 1.2;
}

.observer-cycle-panel__status-line {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.observer-cycle-panel__time {
  font-size: 15px;
  font-weight: 400;
  color: var(--observer-description-color);
  font-variant-numeric: tabular-nums;
}

/* ── Большой блок «Сейчас выполняется» ─── */
.observer-cycle-panel__current {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 14px 0 8px;
  padding: 18px 20px;
  border-radius: 12px;
  background: linear-gradient(180deg, #f8fbff 0%, #eef6ff 100%);
  border: 1px solid #dbeafe;
  transition:
    background 0.22s ease,
    border-color 0.22s ease;
}

.observer-cycle-panel__current--paused {
  background: linear-gradient(180deg, #fffbeb 0%, #fef3c7 100%);
  border-color: #fde68a;
}

.observer-cycle-panel__current--error {
  background: linear-gradient(180deg, #fef2f2 0%, #fee2e2 100%);
  border-color: #fecaca;
}

.observer-cycle-panel__current--completed {
  background: linear-gradient(180deg, #f0fdf4 0%, #dcfce7 100%);
  border-color: #bbf7d0;
}

.observer-cycle-panel__current--idle {
  background: #f9fafb;
  border-color: #e5e7eb;
}

.observer-cycle-panel__current-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--observer-description-color);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.observer-cycle-panel__current-title {
  font-size: 28px;
  font-weight: 600;
  color: var(--observer-title-color);
  line-height: 1.2;
}

.observer-cycle-panel__current-description {
  font-size: 16px;
  font-weight: 400;
  color: var(--observer-description-color);
  line-height: 1.3;
}

@media (max-width: 1280px) {
  .observer-cycle-panel__current-title {
    font-size: 24px;
  }
}
</style>
