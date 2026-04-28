<template>
  <div class="mm-bot">
    <div class="mm-bot__col mm-col--settings mm-surface">
      <div class="mm-cell mm-cell--section-header span2">
        Выставление максимального давления
      </div>

      <div class="mm-cell mm-cell--subheader">
        Значение максимального давления
      </div>
      <div class="mm-cell mm-cell--subheader">
        Значение максимального усилия в тоннах
      </div>
      <div class="mm-cell mm-cell--editable">
        <button
          class="mm-pressure-link link"
          type="button"
          @click="startEdit('pressure')"
        >
          {{ state.maxPressure }} бар
        </button>
      </div>
      <div class="mm-cell mm-cell--editable">
        <button
          class="mm-pressure-link link"
          type="button"
          @click="startEdit('force')"
        >
          {{ state.maxForce }} т
        </button>
      </div>

      <div class="mm-cell mm-cell--subheader">
        Выставление погрешности в процентах
      </div>
      <div class="mm-cell mm-cell--subheader">Значение погрешности</div>
      <div class="mm-cell mm-cell--editable">
        <button
          class="mm-pressure-link link"
          type="button"
          @click="startEdit('tolerance')"
        >
          {{ state.toleranceValue }} %
        </button>
      </div>
      <div class="mm-cell mm-cell--editable">
        <button
          class="mm-pressure-link link"
          type="button"
          @click="startEdit('toleranceValue')"
        >
          {{ state.toleranceValue }} %
        </button>
      </div>

      <div class="mm-cell mm-cell--subheader">
        Верхний предел макс. давления
      </div>
      <div class="mm-cell mm-cell--subheader">Верхний предел макс. усилия</div>
      <div class="mm-cell mm-cell--editable">
        <button
          class="mm-pressure-link link"
          type="button"
          @click="startEdit('upperPressure')"
        >
          {{ state.upperLimitPressure }} бар
        </button>
      </div>
      <div class="mm-cell mm-cell--editable">
        <button
          class="mm-pressure-link link"
          type="button"
          @click="startEdit('upperForce')"
        >
          {{ state.upperLimitForce }} т
        </button>
      </div>

      <div class="mm-cell mm-cell--subheader">Нижний предел макс. давления</div>
      <div class="mm-cell mm-cell--subheader">Нижний предел макс. усилия</div>
      <div class="mm-cell mm-cell--editable">
        <button
          class="mm-pressure-link link"
          type="button"
          @click="startEdit('lowerPressure')"
        >
          {{ state.lowerLimitPressure }} бар
        </button>
      </div>
      <div class="mm-cell mm-cell--editable">
        <button
          class="mm-pressure-link link"
          type="button"
          @click="startEdit('lowerForce')"
        >
          {{ state.lowerLimitForce }} т
        </button>
      </div>
    </div>

    <div class="mm-bot__col mm-col--ctrl mm-surface">
      <div class="mm-cell mm-cell--header span2">Пульт управления</div>
      <div class="mm-cell mm-cell--subheader span2">Реальное время</div>
      <div class="mm-cell mm-cell--realtime span2">
        {{ formattedCurrentTime }}
      </div>

      <div class="mm-cell mm-cell--indicator span2">
        <span
          class="mm-lamp"
          :class="state.isOnline ? 'mm-lamp--on' : ''"
        ></span>
        <span
          :class="[
            'mm-network-status',
            { 'mm-network-status--online': state.isOnline }
          ]"
        >
          {{ state.isOnline ? 'В сети' : 'Не в сети' }}
        </span>
      </div>

      <div class="mm-cell mm-cell--manometer span2">
        {{ state.hydraulicPressure ?? '—' }} бар
      </div>

      <div class="mm-cell mm-cell--speed span2">
        <span class="mm-speed__value">{{
          state.pressureChangeSpeed ?? '—'
        }}</span>
        <span class="mm-speed__unit">бар/сек.</span>
      </div>

      <div class="mm-cell mm-cell--alarm span2" @click="$emit('stop')">
        <strong>АВАРИЯ</strong>
      </div>
    </div>

    <div class="mm-bot__col mm-col--right">
      <div class="mm-right-group mm-right-group--grid">
        <div class="mm-cell mm-cell--subheader span4">
          <span>Гидравлическая Станция</span>
        </div>
        <div class="mm-cell mm-cell--switch span4">
          <OnOffSwitch
            :model-value="state.isHydraulic"
            @update:model-value="v => $emit('update:isHydraulic', v)"
          />
        </div>
      </div>

      <div class="mm-right-group mm-right-group--grid">
        <div class="mm-cell mm-cell--subheader span4">
          <span>Управление Ванной</span>
        </div>
        <div class="mm-cell span2">
          <YButton size="small" type="secondary" @click="$emit('down')">
            <YIcon height="14" name="arrow-down" width="14" />
            Вниз
          </YButton>
        </div>
        <div class="mm-cell span2">
          <YButton size="small" type="secondary" @click="$emit('up')">
            <YIcon height="14" name="arrow-up" width="14" />
            Вверх
          </YButton>
        </div>
      </div>

      <div class="mm-right-group mm-right-group--grid">
        <div class="mm-cell mm-cell--subheader span4">
          <span>Управление Штоком</span>
        </div>
        <div class="mm-cell span2">
          <YButton size="small" type="secondary" @click="$emit('down')">
            <YIcon height="14" name="arrow-down" width="14" />
            Вниз
          </YButton>
        </div>
        <div class="mm-cell span2">
          <YButton size="small" type="secondary" @click="$emit('up')">
            <YIcon height="14" name="arrow-up" width="14" />
            Вверх
          </YButton>
        </div>
      </div>

      <div class="mm-right-group mm-right-group--grid">
        <div
          :class="[
            'mm-cell mm-cell--block-header span4',
            { 'mm-cell--block-header-alarm': isAlarmTriggered }
          ]"
        >
          <span class="mm-block-header__title">Будильник</span>
          <button
            class="mm-alarm-sound-btn"
            type="button"
            @click="$emit('update:alarmSoundEnabled', !state.alarmSoundEnabled)"
          >
            <span class="mm-alarm-sound-icon">{{
              state.alarmSoundEnabled ? '🔊' : '🔇'
            }}</span>
          </button>
        </div>

        <div class="mm-cell span2 mm-cell--time-picker">
          <ManualModeClockTimePicker
            class="mm-time-picker"
            hide-clear-button
            :disabled="!state.alarmEnabled"
            :model-value="alarmTimeDate || new Date()"
            @update:model-value="v => $emit('update:alarmTime', v)"
          />
        </div>
        <div class="mm-cell span2 mm-cell--alarm-toggle">
          <OnOffSwitch
            :model-value="state.alarmEnabled"
            @update:model-value="v => $emit('update:alarmEnabled', v)"
          />
        </div>
      </div>

      <div class="mm-right-group mm-right-group--grid">
        <div
          :class="[
            'mm-cell mm-cell--block-header span4',
            { 'mm-cell--block-header-alarm': isTimerTriggered }
          ]"
        >
          <span class="mm-block-header__title">Таймер</span>
          <button
            class="mm-alarm-sound-btn"
            type="button"
            @click="$emit('update:timerSoundEnabled', !state.timerSoundEnabled)"
          >
            <span class="mm-alarm-sound-icon">{{
              state.timerSoundEnabled ? '🔊' : '🔇'
            }}</span>
          </button>
        </div>

        <div class="mm-cell span2 mm-cell--time-picker">
          <ManualModeClockTimePicker
            v-if="isTimerPickerOpen"
            class="mm-time-picker"
            hide-clear-button
            :disabled="!state.timerEnabled"
            :model-value="
              timerTimeDate || new Date(new Date().setHours(0, 0, 0, 0))
            "
            @update:model-value="handleTimerTimeChange"
          />
          <button
            v-else
            class="mm-timer-display"
            type="button"
            :disabled="isTimerTriggered"
            @click="isTimerPickerOpen = true"
          >
            {{ formattedTimerCountdown }}
          </button>
        </div>
        <div class="mm-cell span2 mm-cell--alarm-toggle">
          <OnOffSwitch
            :model-value="state.timerEnabled"
            @update:model-value="v => $emit('update:timerEnabled', v)"
          />
        </div>
      </div>
    </div>
  </div>

  <YDialog
    v-if="editModal.show"
    class="operations-modal"
    width="420px"
    :open="editModal.open"
    @close="cancelEdit"
  >
    <div class="operations-modal__content">
      <h3 class="operations-modal__title">Редактирование параметра</h3>

      <div class="operations-modal__field">
        <div class="operations-modal__label">
          {{
            editModal.target === 'pressure'
              ? 'Значение максимального давления'
              : editModal.target === 'force'
                ? 'Значение максимального усилия в тоннах'
                : editModal.target === 'tolerance'
                  ? 'Погрешность'
                  : editModal.target === 'toleranceValue'
                    ? 'Значение погрешности, %'
                    : editModal.target === 'upperPressure'
                      ? 'Верхний предел макс. давления'
                      : editModal.target === 'upperForce'
                        ? 'Верхний предел макс. усилия'
                        : editModal.target === 'lowerPressure'
                          ? 'Нижний предел макс. давления'
                          : 'Нижний предел макс. усилия'
          }}
        </div>
        <YInputNumber
          v-model="editModal.value"
          class="minor table-input operations-modal__value-input"
          size="small"
          :min="0"
        />
      </div>

      <div class="operations-modal__buttons">
        <YButton type="outline" @click="cancelEdit">Отменить</YButton>
        <YButton @click="confirmEdit">Сохранить</YButton>
      </div>
    </div>
  </YDialog>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue';
import {
  Button as YButton,
  Dialog as YDialog,
  Icon as YIcon,
  InputNumber as YInputNumber
} from '@pksep/yui';
import alarmClockSound from '@/assets/audio/alarm-clock.ogg';
import timerSound from '@/assets/audio/timer.ogg';
import OnOffSwitch from '@/UI/OnOffSwitch/OnOffSwitch.vue';
import ManualModeClockTimePicker from './ManualModeClockTimePicker.vue';

const props = defineProps<{
  state: {
    maxPressure: number;
    maxForce: number;
    toleranceValue: number;
    upperLimitPressure: number;
    upperLimitForce: number;
    lowerLimitPressure: number;
    lowerLimitForce: number;
    isOnline: boolean;
    hydraulicPressure?: number | null;
    pressureChangeSpeed?: number | null;
    isHydraulic: boolean;
    alarmTime: Date | string | number;
    alarmEnabled: boolean;
    alarmSoundEnabled: boolean;
    timerTime: Date | string | number;
    timerEnabled: boolean;
    timerSoundEnabled: boolean;
  };
}>();

const emit = defineEmits<{
  (e: 'stop'): void;
  (e: 'up'): void;
  (e: 'down'): void;
  (e: 'update:maxPressure', v: number): void;
  (e: 'update:maxForce', v: number): void;
  (e: 'update:toleranceValue', v: number): void;
  (e: 'update:upperLimitPressure', v: number): void;
  (e: 'update:upperLimitForce', v: number): void;
  (e: 'update:lowerLimitPressure', v: number): void;
  (e: 'update:lowerLimitForce', v: number): void;
  (e: 'update:isHydraulic', v: boolean): void;
  (e: 'update:alarmTime', v: Date | string | number): void;
  (e: 'update:alarmEnabled', v: boolean): void;
  (e: 'update:alarmSoundEnabled', v: boolean): void;
  (e: 'update:timerTime', v: Date | string | number): void;
  (e: 'update:timerEnabled', v: boolean): void;
  (e: 'update:timerSoundEnabled', v: boolean): void;
}>();

const editModal = reactive({
  show: false,
  open: false,
  target: null as
    | 'pressure'
    | 'force'
    | 'tolerance'
    | 'toleranceValue'
    | 'upperPressure'
    | 'upperForce'
    | 'lowerPressure'
    | 'lowerForce'
    | null,
  value: 0
});

const currentTime = ref(new Date());
const currentTimeInterval = window.setInterval(() => {
  currentTime.value = new Date();
}, 1000);

const formattedCurrentTime = computed(() =>
  currentTime.value.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
);

const normalizeAlarmTime = (value: Date | string | number): Date | null => {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const normalizedDate = new Date(value);

  if (!Number.isNaN(normalizedDate.getTime())) return normalizedDate;

  return null;
};

const alarmTimeDate = computed(() => normalizeAlarmTime(props.state.alarmTime));
const timerTimeDate = computed(() => normalizeAlarmTime(props.state.timerTime));
const lastAlarmTriggeredKey = ref<string | null>(null);

const currentMinuteKey = computed(
  () =>
    `${currentTime.value.getFullYear()}-${currentTime.value.getMonth()}-${currentTime.value.getDate()}-${currentTime.value.getHours()}-${currentTime.value.getMinutes()}`
);

const isAlarmTriggered = computed(() => {
  if (!props.state.alarmEnabled || !alarmTimeDate.value) return false;

  return (
    currentTime.value.getHours() === alarmTimeDate.value.getHours() &&
    currentTime.value.getMinutes() === alarmTimeDate.value.getMinutes() &&
    lastAlarmTriggeredKey.value !== currentMinuteKey.value
  );
});

watch(
  [() => props.state.alarmEnabled, currentMinuteKey],
  ([enabled, minuteKey]) => {
    if (!enabled) {
      lastAlarmTriggeredKey.value = null;
      return;
    }

    if (lastAlarmTriggeredKey.value !== minuteKey) return;
  }
);

watch(isAlarmTriggered, triggered => {
  if (triggered) lastAlarmTriggeredKey.value = currentMinuteKey.value;
});

const timerDurationMs = computed(() => {
  if (!timerTimeDate.value) return 0;

  const timerDate = timerTimeDate.value;

  return (
    ((timerDate.getHours() * 60 + timerDate.getMinutes()) * 60 +
      timerDate.getSeconds()) *
      1000 +
    timerDate.getMilliseconds()
  );
});

const isTimerPickerOpen = ref(false);
const timerStartedAt = ref<number | null>(null);

watch(
  () => props.state.timerEnabled,
  enabled => {
    if (enabled) {
      timerStartedAt.value = currentTime.value.getTime();
      return;
    }

    timerStartedAt.value = null;
    emit('update:timerTime', new Date(new Date().setHours(0, 0, 0, 0)));
  }
);

watch(timerDurationMs, () => {
  if (props.state.timerEnabled)
    timerStartedAt.value = currentTime.value.getTime();
});

const handleTimerTimeChange = (value: Date | string | number) => {
  emit('update:timerTime', value);
  timerStartedAt.value = currentTime.value.getTime();
  isTimerPickerOpen.value = false;
};

const timerRemainingMs = computed(() => {
  if (!props.state.timerEnabled || timerStartedAt.value === null)
    return timerDurationMs.value;

  return Math.max(
    timerDurationMs.value -
      (currentTime.value.getTime() - timerStartedAt.value),
    0
  );
});

const formatDuration = (durationMs: number) => {
  const totalSeconds = Math.ceil(durationMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map(value => String(value).padStart(2, '0'))
    .join(':');
};

const formattedTimerCountdown = computed(() =>
  formatDuration(timerRemainingMs.value)
);

const isTimerTriggered = computed(() => {
  if (!props.state.timerEnabled || timerStartedAt.value === null) return false;

  return timerDurationMs.value > 0 && timerRemainingMs.value === 0;
});

const alarmAudio = new Audio(alarmClockSound);
alarmAudio.loop = true;

const timerAudio = new Audio(timerSound);
timerAudio.loop = true;

const stopAudio = (audio: HTMLAudioElement) => {
  audio.pause();
  audio.currentTime = 0;
};

const playAudio = async (audio: HTMLAudioElement, label: string) => {
  audio.currentTime = 0;

  try {
    await audio.play();
  } catch (error) {
    console.error(`${label} playback failed`, error);
  }
};

watch(
  [isAlarmTriggered, () => props.state.alarmSoundEnabled],
  async ([triggered, soundEnabled]) => {
    if (!triggered || !soundEnabled) {
      stopAudio(alarmAudio);
      return;
    }

    await playAudio(alarmAudio, 'Alarm audio');
  }
);

watch(
  [isTimerTriggered, () => props.state.timerSoundEnabled],
  async ([triggered, soundEnabled]) => {
    if (!triggered || !soundEnabled) {
      stopAudio(timerAudio);
      return;
    }

    await playAudio(timerAudio, 'Timer audio');
  }
);

onBeforeUnmount(() => {
  window.clearInterval(currentTimeInterval);
  stopAudio(alarmAudio);
  stopAudio(timerAudio);
});

const startEdit = (
  target:
    | 'pressure'
    | 'force'
    | 'tolerance'
    | 'toleranceValue'
    | 'upperPressure'
    | 'upperForce'
    | 'lowerPressure'
    | 'lowerForce'
) => {
  editModal.target = target;

  if (target === 'pressure') editModal.value = props.state.maxPressure;
  else if (target === 'force') editModal.value = props.state.maxForce;
  else if (target === 'tolerance') editModal.value = props.state.toleranceValue;
  else if (target === 'toleranceValue')
    editModal.value = props.state.toleranceValue;
  else if (target === 'upperPressure')
    editModal.value = props.state.upperLimitPressure;
  else if (target === 'upperForce')
    editModal.value = props.state.upperLimitForce;
  else if (target === 'lowerPressure')
    editModal.value = props.state.lowerLimitPressure;
  else editModal.value = props.state.lowerLimitForce;

  editModal.show = true;
  setTimeout(() => {
    editModal.open = true;
  }, 10);
};

const cancelEdit = () => {
  editModal.open = false;
  setTimeout(() => {
    editModal.show = false;
    editModal.target = null;
  }, 300);
};

const confirmEdit = () => {
  if (editModal.target === 'pressure')
    emit('update:maxPressure', editModal.value);
  else if (editModal.target === 'force')
    emit('update:maxForce', editModal.value);
  else if (editModal.target === 'tolerance')
    emit('update:toleranceValue', editModal.value);
  else if (editModal.target === 'toleranceValue')
    emit('update:toleranceValue', editModal.value);
  else if (editModal.target === 'upperPressure')
    emit('update:upperLimitPressure', editModal.value);
  else if (editModal.target === 'upperForce')
    emit('update:upperLimitForce', editModal.value);
  else if (editModal.target === 'lowerPressure')
    emit('update:lowerLimitPressure', editModal.value);
  else if (editModal.target === 'lowerForce')
    emit('update:lowerLimitForce', editModal.value);
  cancelEdit();
};
</script>

<style scoped>
.mm-bot {
  display: grid;
  grid-template-columns: 300px 1fr 1fr;
  gap: 8px;
}

.mm-bot__col {
  display: grid;
  padding: 0;
  overflow: hidden;
  min-width: 0;
}

.mm-surface {
  border: 1px solid #cfd8e3;
  background: linear-gradient(180deg, #ffffff, #f8fafc);
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.06),
    0 8px 20px rgba(15, 23, 42, 0.05);
}

.mm-col--settings {
  grid-template-columns: 1fr 1fr;
}

.mm-col--settings > .mm-cell:not(.span2):nth-child(odd) {
  border-right: 1px solid #dbe4f0;
}

.mm-col--ctrl {
  grid-template-columns: 1fr 1fr;
}

.mm-col--right {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 300px;
}

.mm-right-group {
  overflow: hidden;
  border: 1px solid #cfd8e3;
  background: linear-gradient(180deg, #ffffff, #f8fafc);
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.06),
    0 8px 20px rgba(15, 23, 42, 0.05);
}

.mm-right-group--grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
}

.span2 {
  grid-column: span 2;
}

.span3 {
  grid-column: span 3;
}

.span4 {
  grid-column: 1 / -1;
}

.mm-cell {
  padding: 5px 7px;
  font-size: 11px;
  color: #1e293b;
  border-bottom: 1px solid #dbe4f0;
  border-right: 1px solid #dbe4f0;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  line-height: 1.3;
  gap: 6px;
  background: #fff;
}

.mm-cell--header {
  background: #ecf0f5;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.2;
  border-right: none;
  justify-content: center;
  text-align: center;
}

.mm-cell--subheader {
  background: #ecf0f5;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.2;
  border-right: none;
  justify-content: center;
  text-align: center;
  padding: 6px 10px;
}

.mm-col--settings > .mm-cell.mm-cell--subheader:not(.span2) {
  border-right: 1px solid #dbe4f0;
}

.mm-cell--switch {
  padding: 0;
  border-bottom: none;
  border-right: none;
  min-height: 0;
  align-items: stretch;
}

.mm-cell--section-header {
  background: #ecf0f5;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.2;
  justify-content: center;
  text-align: center;
  padding: 6px 10px;
  border-right: none;
}

.mm-cell--editable {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0;
}

.mm-pressure-link {
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  width: 100%;
  height: 100%;
  min-height: 100%;
  padding: 12px 4px;
  border: none;
  box-sizing: border-box;
  background: transparent;
  font-family: inherit;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.2;
  color: var(--link-color, var(--primary-color, #2563eb)) !important;
  cursor: pointer;
  text-align: center;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.mm-cell--subrow {
  background: #fafafa;
  font-size: 11px;
  border-right: none;
}

.mm-cell--block-header {
  position: relative;
  background: #ecf0f5;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.2;
  border-right: none;
  justify-content: center;
  text-align: center;
}

.mm-block-header__title {
  display: block;
  width: 100%;
  text-align: center;
}

.mm-alarm-sound-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.mm-alarm-sound-icon {
  font-size: 18px;
  line-height: 1;
}

.mm-cell--block-header-alarm {
  animation: mm-alarm-blink 1s steps(1, end) infinite;
}

.mm-cell--timer-value {
  font-size: 20px;
  font-weight: 700;
  color: var(--primary-color, #2563eb);
}

.mm-timer-display {
  width: 100%;
  border: none;
  background: transparent;
  font: inherit;
  font-size: 20px;
  font-weight: 700;
  color: var(--primary-color, #2563eb);
  cursor: pointer;
}

.mm-timer-display:disabled {
  cursor: default;
  opacity: 0.6;
}

@keyframes mm-alarm-blink {
  0%,
  50% {
    background: #fb923c;
    color: #fff;
  }
  51%,
  100% {
    background: #ecf0f5;
    color: #1f2937;
  }
}

.mm-cell--label {
  font-size: 11px;
  color: #374151;
}

.fw {
  font-weight: 600;
}

.mm-cell--realtime {
  font-size: 24px;
  font-weight: 700;
  color: var(--primary-color, #2563eb);
  padding: 12px 8px;
}

.mm-cell--indicator {
  display: inline-flex;
  gap: 10px;
  justify-content: center;
  align-items: center;
  flex-wrap: nowrap;
}

.mm-network-status {
  flex: 0 0 auto;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.1;
  text-align: left;
  white-space: nowrap;
}

.mm-network-status--online {
  color: #16a34a;
}

.mm-lamp {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #d1d5db;
  flex-shrink: 0;
}

.mm-lamp--on {
  background: #22c55e;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.2);
}

.mm-cell--manometer {
  min-height: 70px;
  font-size: 24px;
  font-weight: 700;
  color: var(--primary-color, #2563eb);
  border-right: none;
}

.mm-cell--speed {
  min-height: 50px;
  flex-direction: column;
  border-right: none;
  gap: 4px;
}

.mm-speed__value {
  font-size: 24px;
  font-weight: 700;
  line-height: 1;
  color: var(--primary-color, #2563eb);
}

.mm-speed__unit {
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--primary-color, #2563eb);
}

.mm-cell--alarm {
  background: #ef4444;
  color: #fff;
  font-size: 15px;
  min-height: 60px;
  cursor: pointer;
  border-right: none;
  border-bottom: none;
  transition: background 0.2s;
}

.mm-cell--alarm:hover {
  background: #dc2626;
}

.mm-cell--alarm:active {
  background: #b91c1c;
}

.mm-toggle-lbl {
  font-size: 11px;
  color: #374151;
}

.mm-cell--time-picker {
  padding: 8px;
}

.mm-cell--alarm-toggle {
  gap: 10px;
}

.mm-time-picker {
  width: 100%;
}

.operations-modal {
  width: 420px;
  max-width: calc(100vw - 32px);
  background: #fff;
}

.operations-modal__content {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.operations-modal__title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

.operations-modal__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.operations-modal__label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

.operations-modal__value-input {
  width: 261px;
  max-width: 100%;
  height: 32px !important;
  margin-left: 0;
  font-size: 14px;
  --background: var(--background-light-color) !important;
}

.operations-modal__value-input :deep(.input-yui-kit__input) {
  font-size: 14px !important;
}

:deep(fieldset.input-yui-kit.small.operations-modal__value-input) {
  height: 32px !important;
}

:deep(
    fieldset.input-yui-kit.small.operations-modal__value-input
      input.input-yui-kit__input
  ) {
  padding: 6.5px !important;
  padding-right: 0 !important;
}

.operations-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 4px;
}

@media (max-width: 1180px) {
  .mm-bot {
    grid-template-columns: 300px minmax(0, 1fr);
  }

  .mm-col--right {
    width: auto;
    grid-column: 1 / -1;
  }
}

@media (max-width: 860px) {
  .mm-bot {
    grid-template-columns: 1fr;
  }

  .mm-col--settings,
  .mm-col--ctrl,
  .mm-col--right {
    width: auto;
  }
}
</style>
