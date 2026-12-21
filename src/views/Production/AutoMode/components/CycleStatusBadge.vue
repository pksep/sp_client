<template>
  <span
    class="cycle-status-badge"
    :class="`cycle-status-badge--${stopRequestState ?? status}`"
    :data-testid="`${dataTestid}`"
  >
    <img class="cycle-status-badge__icon" :alt="label" :src="iconSrc" />
    <span v-if="showLabel" class="cycle-status-badge__label">{{ label }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { CycleStatus } from '@/stores/interfaces/cycle';

import pendingIcon from '@/assets/icons/pending.svg';
import processIcon from '@/assets/icons/process.svg';
import pauseIcon from '@/assets/icons/pause.svg';
import stopIcon from '@/assets/icons/stop.svg';
import completedIcon from '@/assets/icons/completed.svg';

interface Props {
  status: CycleStatus;
  stopRequestState?: 'pending' | 'unconfirmed' | null;
  showLabel?: boolean;
  dataTestid?: string;
}

const props = withDefaults(defineProps<Props>(), {
  showLabel: true,
  dataTestid: 'CycleStatusBadge'
});

const STATUS_MAP: Record<CycleStatus, { label: string; icon: string }> = {
  idle: { label: 'В ожидании', icon: pendingIcon },
  running: { label: 'В работе', icon: processIcon },
  timeout: { label: 'Время истекло', icon: pendingIcon },
  paused: { label: 'Пауза', icon: pauseIcon },
  error: { label: 'Авария', icon: stopIcon },
  completed: { label: 'Выполнено', icon: completedIcon }
};

const label = computed((): string => {
  if (props.stopRequestState === 'pending') return 'Остановка…';
  if (props.stopRequestState === 'unconfirmed') {
    return 'Нет подтверждения остановки';
  }

  return STATUS_MAP[props.status]?.label ?? '';
});

const iconSrc = computed((): string =>
  props.stopRequestState
    ? stopIcon
    : STATUS_MAP[props.status]?.icon ?? pendingIcon
);
</script>

<style scoped>
.cycle-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.cycle-status-badge__icon {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
}

.cycle-status-badge__label {
  font-size: 16px;
  font-weight: 400;
  line-height: 1;
}

.cycle-status-badge--idle .cycle-status-badge__label {
  color: #9ca3af;
}

.cycle-status-badge--running .cycle-status-badge__label {
  color: #3b82f6;
}

.cycle-status-badge--paused .cycle-status-badge__label {
  color: #f59e0b;
}

.cycle-status-badge--pending .cycle-status-badge__label,
.cycle-status-badge--unconfirmed .cycle-status-badge__label {
  color: #f59e0b;
}

.cycle-status-badge--error .cycle-status-badge__label {
  color: #ef4444;
}

.cycle-status-badge--completed .cycle-status-badge__label {
  color: #22c55e;
}
</style>
