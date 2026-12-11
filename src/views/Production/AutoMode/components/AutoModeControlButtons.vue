<template>
  <div class="auto-control-buttons" data-testid="AutoModeControlButtons">
    <!-- Запуск -->
    <YButton
      class="auto-control-btn--start"
      data-testid="AutoModeControlButtons-Start"
      size="small"
      type="primary"
      :disabled="isStartDisabled || isCommandPending || cycleStatus === 'running'"
      @click="emit('start')"
    >
      <template #left-icon>
        <svg height="14" viewBox="0 0 16 16" width="14">
          <polygon fill="currentColor" points="4,2 4,14 13,8" />
        </svg>
      </template>
      {{ startButtonLabel }}
    </YButton>

    <YButton
      class="auto-control-btn--stop-select"
      data-testid="AutoModeControlButtons-StopSelect"
      size="small"
      type="outline"
      :disabled="isCommandPending || cycleStatus === 'running'"
      @click="emit('toggleStopSelection')"
    >
      {{ stopSelectionButtonLabel }}
    </YButton>

    <!-- Пауза -->
    <YButton
      class="auto-control-btn--pause"
      data-testid="AutoModeControlButtons-Pause"
      size="small"
      :disabled="isCommandPending || cycleStatus !== 'running'"
      @click="emit('pause')"
    >
      <template #left-icon>
        <svg height="14" viewBox="0 0 16 16" width="14">
          <rect
            fill="currentColor"
            height="12"
            rx="0.8"
            width="3.5"
            x="3"
            y="2"
          />
          <rect
            fill="currentColor"
            height="12"
            rx="0.8"
            width="3.5"
            x="9.5"
            y="2"
          />
        </svg>
      </template>
      Пауза
    </YButton>

    <!-- Стоп -->
    <YButton
      class="auto-control-btn--stop"
      data-testid="AutoModeControlButtons-Stop"
      size="small"
      :disabled="
        isStopPending ||
        (!isCommandPending &&
          (cycleStatus === 'idle' || cycleStatus === 'completed'))
      "
      @click="emit('stop')"
    >
      <template #left-icon>
        <svg height="12" viewBox="0 0 16 16" width="12">
          <line
            stroke="currentColor"
            stroke-linecap="round"
            stroke-width="2.5"
            x1="3"
            x2="13"
            y1="3"
            y2="13"
          />
          <line
            stroke="currentColor"
            stroke-linecap="round"
            stroke-width="2.5"
            x1="13"
            x2="3"
            y1="3"
            y2="13"
          />
        </svg>
      </template>
      Стоп
    </YButton>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { CycleStatus } from '@/stores/interfaces/cycle';

const props = defineProps<{
  cycleStatus: CycleStatus;
  isStartDisabled: boolean;
  isCommandPending?: boolean;
  isStopPending?: boolean;
  canContinuePausedCycle?: boolean;
  hasStopSelection?: boolean;
}>();

const startButtonLabel = computed(() => {
  if (
    props.isCommandPending &&
    props.cycleStatus === 'paused' &&
    props.canContinuePausedCycle
  ) {
    return 'Продолжение...';
  }
  if (props.isCommandPending) return 'Запуск...';
  if (props.cycleStatus === 'paused' && props.canContinuePausedCycle) {
    return 'Продолжить';
  }
  if (props.cycleStatus === 'completed') return 'Запустить заново';
  return 'Запуск';
});

const stopSelectionButtonLabel = computed(() => {
  return props.hasStopSelection ? 'Сбросить выбор' : 'Запустить ДО';
});

const emit = defineEmits<{
  (e: 'start'): void;
  (e: 'pause'): void;
  (e: 'stop'): void;
  (e: 'toggleStopSelection'): void;
}>();
</script>

<style>
/* Не scoped - чтобы стили пробились через YButton */
.auto-control-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

button.button-yui-kit.auto-control-btn--start,
button.button-yui-kit.auto-control-btn--stop-select,
button.button-yui-kit.auto-control-btn--pause,
button.button-yui-kit.auto-control-btn--stop {
  font-size: 20px;
  padding: 16px 13px;
  justify-content: center;
}

/* ── Пауза: жёлтый стиль (только когда НЕ disabled) ─── */
button.button-yui-kit.auto-control-btn--pause:not(:disabled):not(
    .disabled-yui-kit
  ) {
  background-color: #fef3c7;
  border-color: #fde68a;
  color: #d97706;
}

button.button-yui-kit.auto-control-btn--pause:not(:disabled):not(
    .disabled-yui-kit
  ):hover {
  background-color: #fde68a;
  border-color: #fcd34d;
  color: #b45309;
}

/* ── Стоп: красный стиль (только когда НЕ disabled) ─── */
button.button-yui-kit.auto-control-btn--stop:not(:disabled):not(
    .disabled-yui-kit
  ) {
  background-color: #fee2e2;
  border-color: #fecaca;
  color: #dc2626;
}

button.button-yui-kit.auto-control-btn--stop:not(:disabled):not(
    .disabled-yui-kit
  ):hover {
  background-color: #fecaca;
  border-color: #fca5a5;
  color: #b91c1c;
}
</style>
