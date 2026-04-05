<template>
  <div class="mm-ctrl">
    <div class="mm-ctrl__item mm-ctrl__item--online">
      <span :class="['mm-bar__dot', { 'mm-bar__dot--on': isOnline }]" />
      <span :class="['mm-bar__status', { 'mm-bar__status--on': isOnline }]">
        {{ isOnline ? 'В сети' : 'Не в сети' }}
      </span>
      <YToggle
        class="mm-bar__toggle"
        :model-value="isOnline"
        @update:model-value="v => $emit('update:isOnline', v)"
      />
    </div>

    <div class="mm-ctrl__sep" />

    <div class="mm-ctrl__item">
      <YIcon
        class="mm-bar__clock-icon--timer"
        height="16"
        name="clock"
        width="16"
      />
      <span class="mm-ctrl__lbl">Таймер</span>
      <YTimePicker
        class="mm-bar__picker"
        hide-clear-button
        :model-value="timer"
        @update:model-value="v => $emit('update:timer', v)"
      />
    </div>

    <div class="mm-ctrl__sep" />

    <div class="mm-ctrl__item">
      <YIcon
        class="mm-bar__clock-icon--alarm"
        height="16"
        name="bell"
        width="16"
      />
      <span class="mm-ctrl__lbl">Будильник</span>
      <YTimePicker
        class="mm-bar__picker"
        hide-clear-button
        :model-value="alarm"
        @update:model-value="v => $emit('update:alarm', v)"
      />
    </div>

    <div class="mm-ctrl__spacer" />

    <div class="mm-ctrl__item">
      <span class="mm-ctrl__lbl">Шток</span>
      <div class="mm-ctrl__btns">
        <YButton size="small" type="secondary" @click="$emit('up')">
          <template #left-icon
            ><YIcon height="14" name="arrow-up" width="14"
          /></template>
          Вверх
        </YButton>
        <YButton size="small" type="secondary" @click="$emit('down')">
          <template #left-icon
            ><YIcon height="14" name="arrow-down" width="14"
          /></template>
          Вниз
        </YButton>
      </div>
    </div>

    <div class="mm-ctrl__sep" />

    <div class="mm-ctrl__item">
      <span :class="['mm-bar__dot', { 'mm-bar__dot--on': isHydraulic }]" />
      <span :class="['mm-bar__status', { 'mm-bar__status--on': isHydraulic }]">
        Гидравлика
      </span>
      <YToggle
        class="mm-bar__toggle"
        :model-value="isHydraulic"
        @update:model-value="v => $emit('update:isHydraulic', v)"
      />
    </div>

    <div class="mm-ctrl__sep" />

    <div class="mm-ctrl__item">
      <YButton class="mm-stop" size="small" @click="$emit('stop')">
        <template #left-icon
          ><YIcon height="14" name="times" width="14"
        /></template>
        Аварийный СТОП
      </YButton>
    </div>
  </div>
</template>

<script setup lang="ts">
// Props
defineProps<{
  isOnline: boolean;
  timer: Date;
  alarm: Date;
  isHydraulic: boolean;
}>();

// Emits
defineEmits<{
  (e: 'update:isOnline', value: boolean): void;
  (e: 'update:timer', value: Date): void;
  (e: 'update:alarm', value: Date): void;
  (e: 'update:isHydraulic', value: boolean): void;
  (e: 'up'): void;
  (e: 'down'): void;
  (e: 'stop'): void;
}>();
</script>

<style scoped>
/* ══════════════════════════ CONTROL BAR (STICKY) ════════════════════════════ */
.mm-ctrl {
  position: sticky;
  bottom: 20px;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap; /* Allow wrapping on smaller screens */
  gap: 12px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(226, 232, 240, 0.8);
  border-radius: 12px;
  box-shadow:
    0 10px 25px -5px rgba(0, 0, 0, 0.1),
    0 8px 10px -6px rgba(0, 0, 0, 0.1);
  padding: 12px 16px;
  margin-top: 24px;
}

.mm-ctrl__spacer {
  flex: 1;
}

/* Base uniformity for all control panel items */
.mm-ctrl__item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 6px;
  height: 36px;
}
.mm-ctrl__item--online {
  width: 170px; /* fix width so toggle doesn't jump */
}

.mm-ctrl__lbl {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
  white-space: nowrap;
}

.mm-ctrl__btns {
  display: flex;
  align-items: center;
  gap: 6px;
}

.mm-ctrl__sep {
  width: 1px;
  height: 24px;
  background: linear-gradient(180deg, transparent, #cbd5e1, transparent);
  margin: 0 4px;
}

/* Online toggle styles */
.mm-bar__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #d1d5db;
  transition: background 0.3s;
  flex-shrink: 0;
}
.mm-bar__dot--on {
  background: #22c55e;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.18);
  animation: pulse-green 2s ease-in-out infinite;
}
@keyframes pulse-green {
  0%,
  100% {
    box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.18);
  }
  50% {
    box-shadow: 0 0 0 6px rgba(34, 197, 94, 0.06);
  }
}

.mm-bar__status {
  font-size: 12px;
  font-weight: 600;
  color: #94a3b8;
  transition: color 0.3s;
}
.mm-bar__status--on {
  color: #22c55e;
}

/* Small inline clock icons */
.mm-bar__clock-icon--timer {
  color: #6366f1;
}
.mm-bar__clock-icon--alarm {
  color: #f59e0b;
}
.mm-bar__picker {
  width: 110px;
}

@media (max-width: 900px) {
  .mm-ctrl {
    justify-content: center;
  }
  .mm-ctrl__spacer {
    display: none;
  }
  .mm-ctrl__sep {
    display: none;
  } /* Hide separators when wrapping occurs */
}
@media (max-width: 640px) {
  .mm-ctrl {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  .mm-ctrl__item {
    justify-content: center;
    width: 100% !important;
  }
}
</style>

<!-- Global overrides for the mm-stop and toggle buttons -->
<style>
.mm-stop .button-yui-kit,
.mm-stop button {
  background: #ef4444 !important;
  border-color: #ef4444 !important;
  color: #fff !important;
}
.mm-stop .button-yui-kit:hover,
.mm-stop button:hover {
  background: #dc2626 !important;
  border-color: #dc2626 !important;
}
.mm-bar__toggle [class*='toggle-yui-kit__track'] {
  background: #22c55e !important;
}
/* Scale toggles to be roughly 2x larger */
.mm-bar__toggle {
  transform: scale(1.6);
  transform-origin: left center;
  margin-left: 8px; /* space between label and scaled toggle */
}
</style>
