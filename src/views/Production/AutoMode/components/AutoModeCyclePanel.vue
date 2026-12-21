<template>
  <div class="auto-cycle-panel" data-testid="AutoModeCyclePanel">
    <!-- Header: название + статус + кнопки -->
    <div class="auto-cycle-panel__header">
      <div class="auto-cycle-panel__info">
        <div class="auto-cycle-panel__heading">
          <span class="auto-cycle-panel__name">{{ cycle.name }}</span>
          <span
            v-if="loopIteration"
            class="auto-cycle-panel__loop"
            data-testid="AutoMode-Loop"
          >
            Повтор {{ loopIteration
            }}<template v-if="loopTotal"> из {{ loopTotal }}</template>
          </span>
        </div>
        <span v-if="cycle.description" class="auto-cycle-panel__description">
          {{ cycle.description }}
        </span>
        <div class="auto-cycle-panel__status-line">
          <CycleStatusBadge
            :status="cycleStatus"
            :stop-request-state="stopRequestState"
          />
          <span class="auto-cycle-panel__progress">
            {{ actionProgressLabel }}
          </span>
          <span
            v-if="iterationProgressLabel"
            class="auto-cycle-panel__progress"
          >
            {{ iterationProgressLabel }}
          </span>
          <span
            v-if="totalCycleDuration != null"
            class="auto-cycle-panel__total-time"
          >
            Общее время цикла {{ formatTime(totalCycleDuration) }}
          </span>
        </div>
        <div class="auto-cycle-panel__timers">
          <span class="auto-cycle-panel__time">
            Прошло {{ formatTime(totalElapsed) }}
          </span>
          <span v-if="remainingTime != null" class="auto-cycle-panel__time">
            Осталось {{ formatTime(remainingTime) }}
          </span>
        </div>
      </div>
      <AutoModeControlButtons
        :can-continue-paused-cycle="canContinuePausedCycle"
        :cycle-status="cycleStatus"
        :has-stop-selection="Boolean(selectedStopCycleActionId)"
        :is-start-disabled="isStartDisabled"
        :is-command-pending="isCommandPending"
        :is-stop-pending="isStopPending"
        @pause="emit('pause')"
        @start="emit('start')"
        @stop="emit('stop')"
        @toggle-stop-selection="emit('toggleStopSelection')"
      />
    </div>

    <!-- Список действий -->
    <AutoModeActionList
      :key="cycle.id"
      show-action-details
      follow-current-action
      :action-statuses="actionStatuses"
      :action-timers="actionTimers"
      :previous-action-timers="previousActionTimers"
      :current-result-index="currentResultIndex"
      :actions="cycle.actions"
      :current-action-index="currentActionIndex"
      :cycle-status="cycleStatus"
      :is-stop-selection-disabled="isStopSelectionDisabled"
      :is-stop-selection-mode="isStopSelectionMode"
      :result-actual-values="resultActualValues"
      :result-statuses="resultStatuses"
      :result-target-values="resultTargetValues"
      :result-timers="resultTimers"
      :selected-stop-cycle-action-id="selectedStopCycleActionId"
      @select-stop-action="emit('selectStopAction', $event)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ICycle, CycleStatus } from '@/stores/interfaces/cycle';
import { plannedSeconds } from '../utils/resultExecution';
import CycleStatusBadge from './CycleStatusBadge.vue';
import AutoModeControlButtons from './AutoModeControlButtons.vue';
import AutoModeActionList from './AutoModeActionList.vue';

const props = defineProps<{
  cycle: ICycle;
  cycleStatus: CycleStatus;
  currentActionIndex: number;
  currentIteration: number;
  loopIteration: number;
  loopTotal: number | null;
  previousActionTimers: Record<number, number>;
  currentResultIndex: number;
  totalIterations: number | null;
  iterationCount: number;
  totalElapsed: number;
  actionStatuses: Record<number, CycleStatus>;
  actionTimers: Record<number, number>;
  resultStatuses: Record<string, CycleStatus>;
  resultTimers: Record<string, number>;
  resultActualValues: Record<string, number>;
  resultTargetValues: Record<string, number>;
  isStartDisabled: boolean;
  isCommandPending?: boolean;
  isStopPending?: boolean;
  stopRequestState?: 'pending' | 'unconfirmed' | null;
  canContinuePausedCycle?: boolean;
  isStopSelectionDisabled?: boolean;
  isStopSelectionMode?: boolean;
  selectedStopCycleActionId?: string;
}>();

const totalCycleDuration = computed(() =>
  plannedSeconds(
    props.cycle.actions,
    props.cycleStatus === 'idle' ? props.iterationCount : props.totalIterations
  )
);

const remainingTime = computed((): number | null => {
  if (totalCycleDuration.value == null) return null;
  if (props.cycleStatus === 'completed') return 0;

  return Math.max(totalCycleDuration.value - props.totalElapsed, 0);
});

const currentActionNumber = computed(() => {
  if (!props.cycle.actions.length) return 0;

  return Math.min(props.currentActionIndex + 1, props.cycle.actions.length);
});

const actionProgressLabel = computed(() => {
  const number = `Действие ${currentActionNumber.value} из ${props.cycle.actions.length}`;
  const current = props.cycle.actions[props.currentActionIndex];

  return props.cycleStatus === 'running' &&
    current &&
    props.actionStatuses[current.id] === 'running'
    ? number + ' · ' + current.title
    : number;
});

const iterationProgressLabel = computed(() => {
  if (props.totalIterations === null) return 'Цикл ' + props.currentIteration;

  const totalIterations = props.totalIterations;
  if (totalIterations <= 1) return '';

  const title = props.loopIteration ? 'Цикл' : 'Повтор';

  return `${title} ${Math.min(props.currentIteration, totalIterations)} из ${totalIterations}`;
});

const emit = defineEmits<{
  (e: 'start'): void;
  (e: 'pause'): void;
  (e: 'stop'): void;
  (e: 'toggleStopSelection'): void;
  (e: 'selectStopAction', cycleActionId: string | undefined): void;
}>();

const formatTime = (seconds: number): string => {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds) % 60;
  return `${String(min).padStart(2, '0')} мин ${String(sec).padStart(2, '0')} сек`;
};
</script>

<style scoped>
.auto-cycle-panel {
  --auto-mode-title-color: #1f2937;
  --auto-mode-description-color: #6b7280;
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

.auto-cycle-panel__heading {
  display: flex;
  gap: 6px 12px;
  align-items: baseline;
  flex-wrap: wrap;
}

.auto-cycle-panel__loop {
  color: #2455a4;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.auto-cycle-panel__name {
  font-size: 22px;
  font-weight: 500;
  color: var(--auto-mode-title-color);
  line-height: 1.15;
}

.auto-cycle-panel__description {
  font-size: 15px;
  font-weight: 400;
  color: var(--auto-mode-description-color);
  line-height: 1.2;
}

.auto-cycle-panel__status-line,
.auto-cycle-panel__timers {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.auto-cycle-panel__total-time,
.auto-cycle-panel__time {
  white-space: nowrap;
}

.auto-cycle-panel__time {
  font-size: 15px;
  font-weight: 400;
  color: var(--auto-mode-description-color);
  font-variant-numeric: tabular-nums;
}

.auto-cycle-panel__progress {
  font-size: 15px;
  font-weight: 500;
  color: var(--auto-mode-title-color);
  font-variant-numeric: tabular-nums;
}
</style>
