<template>
  <div class="mm-grid mm-grid--2" data-testid="MmControlBlock">
    <div class="mm-cell mm-cell--subheader span2">Реальное время</div>
    <div class="mm-cell mm-cell--realtime span2">
      {{ currentTime }}
    </div>

    <div class="mm-cell mm-cell--indicator mm-cell--divided">
      <span class="mm-lamp" :class="state.isOnline ? 'mm-lamp--on' : ''" />
      <span
        :class="[
          'mm-network-status',
          { 'mm-network-status--online': state.isOnline }
        ]"
      >
        {{ state.isOnline ? 'В сети' : 'Не в сети' }}
      </span>
    </div>
    <div class="mm-cell">
      <YButton
        v-if="!readonly"
        size="small"
        type="secondary"
        @click="emit('toggleOnline')"
      >
        {{ state.isOnline ? 'Отключить сеть' : 'Подключить сеть' }}
      </YButton>
      <span v-else class="mm-cell__muted">
        {{ state.isOnline ? 'Сеть подключена' : 'Сеть отключена' }}
      </span>
    </div>

    <div class="mm-cell mm-cell--subheader mm-cell--divided">
      Текущее давление
    </div>

    <div class="mm-cell mm-cell--subheader">
      Текущая скорость изменения давления
    </div>

    <div class="mm-cell mm-cell--manometer mm-cell--pressure-divider">
      <div class="mm-manometer">
        <div class="mm-manometer__value">
          {{ formatValue(state.hydraulicPressure) }} бар
        </div>
      </div>
    </div>

    <div class="mm-cell mm-cell--speed">
      <span class="mm-speed__value">
        {{ formatValue(state.pressureChangeSpeed) }}
      </span>
      <span class="mm-speed__unit">бар/сек.</span>
    </div>

    <div
      v-if="!readonly"
      class="mm-cell mm-cell--alarm-action span2"
      @click="emit('stop')"
    >
      <strong>АВАРИЯ</strong>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

export interface MmControlBlockState {
  isOnline: boolean;
  hydraulicPressure: number | null;
  pressureChangeSpeed: number | null;
}

withDefaults(
  defineProps<{
    state: MmControlBlockState;
    readonly?: boolean;
  }>(),
  { readonly: false }
);

const emit = defineEmits<{
  (e: 'toggleOnline'): void;
  (e: 'stop'): void;
}>();

const currentTime = ref(formatTime(new Date()));
let intervalId: ReturnType<typeof setInterval> | null = null;

function formatTime(date: Date): string {
  return date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function formatValue(value: number | null | undefined): string {
  return value === null || value === undefined || !Number.isFinite(value)
    ? '—'
    : String(value);
}

onMounted(() => {
  intervalId = setInterval(() => {
    currentTime.value = formatTime(new Date());
  }, 1000);
});

onBeforeUnmount(() => {
  if (intervalId) clearInterval(intervalId);
});
</script>

<style src="./mm-blocks.css"></style>

<style scoped>
.mm-cell__muted {
  font-size: 13px;
  color: #64748b;
}
</style>
