<template>
  <section class="history" data-testid="MonitoringHistory">
    <div class="history__controls">
      <label
        >Дата
        <input type="date" :value="date" @change="setDate" />
      </label>
      <label
        >С
        <input
          type="time"
          step="1"
          :value="clock(range.from)"
          @change="changeTime($event, 'from')"
        />
      </label>
      <label
        >До
        <input
          type="time"
          step="1"
          :value="clock(range.to)"
          @change="changeTime($event, 'to')"
        />
      </label>
      <button type="button" :disabled="!selection" @click="reset">
        За сутки
      </button>
      <span v-if="instant" data-testid="Monitor-Instant"
        >На момент {{ clock(instant) }}</span
      >
      <span v-else-if="busy" role="status">Загрузка…</span>
      <button v-if="failed" type="button" @click="emit('retry')">
        Повторить
      </button>
    </div>
    <TimelineWaterfall
      class="history__timeline"
      :lanes="lanes"
      :from="day.from"
      :to="day.to"
      :cursor="instant ?? hover ?? range.from"
      :pinned="!!selection"
      :show-cursor="instant != null || hover != null"
      :selected-range="instant == null ? selection : null"
      @seek="seek"
      @select-range="select"
      @reset-range="reset"
      @escape="reset"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { TimelineLane } from '@/utils/report-timeline-chart';
import { showMessage } from '@/utils';
import TimelineWaterfall from '../Storage/TimelineWaterfall.vue';
import type { MonitorRange } from './useMonitorHistory';

const props = defineProps<{
  date: string;
  day: MonitorRange;
  selection: MonitorRange | null;
  lanes: TimelineLane[];
  busy: boolean;
  failed: boolean;
}>();

const emit = defineEmits<{
  date: [value: string];
  select: [value: MonitorRange | null];
  retry: [];
}>();

const range = computed(() => props.selection ?? props.day);
const instant = computed(() =>
  props.selection && props.selection.to - props.selection.from === 1000
    ? props.selection.from
    : null
);
const hover = ref<number>();
const previousRange = ref<MonitorRange | null>(null);

watch(
  () => props.date,
  () => {
    hover.value = undefined;
    previousRange.value = null;
  }
);

function clock(time: number): string {
  return new Date(time).toTimeString().slice(0, 8);
}

function setDate(event: Event): void {
  if (!(event.target instanceof HTMLInputElement)) return;
  if (event.target.value && event.target.validity.valid)
    emit('date', event.target.value);
  else event.target.value = props.date;
}

function changeTime(event: Event, field: keyof MonitorRange): void {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;

  const next = {
    ...range.value,
    [field]: Date.parse(props.date + 'T' + input.value)
  };
  if (field === 'to' && next.to === props.day.from) next.to = props.day.to;
  if (!(next.from < next.to)) {
    input.value = clock(range.value[field]);
    showMessage('', 'Конец периода должен быть позже начала', 'w');
    return;
  }

  select(next.from, next.to);
}

function reset(): void {
  hover.value = undefined;
  previousRange.value = null;
  emit('select', null);
}

function select(from: number, to: number): void {
  hover.value = undefined;
  previousRange.value = null;
  const start = Math.floor(from / 1000) * 1000;

  emit('select', {
    from: start,
    to: Math.min(
      props.day.to,
      Math.max(start + 1000, Math.round(to / 1000) * 1000)
    )
  });
}

function seek(
  time: number,
  mode: 'pinned' | 'hover',
  onMarker?: boolean
): void {
  if (mode === 'hover') {
    hover.value = time;
    return;
  }
  hover.value = undefined;
  if (instant.value != null && onMarker) {
    emit('select', previousRange.value);
    return;
  }
  if (instant.value == null) previousRange.value = props.selection;
  const from = Math.max(
    props.day.from,
    Math.min(props.day.to - 1000, Math.floor(time / 1000) * 1000)
  );

  emit('select', { from, to: from + 1000 });
}
</script>

<style scoped>
.history {
  display: grid;
  gap: 8px;
  min-width: 0;
}
.history__controls,
.history__controls label {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 15px;
}
.history__controls {
  gap: 8px 18px;
}
.history__controls input,
.history__controls button {
  color: #174379;
  border: 1px solid #bed3e9;
  background: var(--blue10, #eaf4ff);
  border-radius: 6px;
  min-height: 36px;
  font: inherit;
  font-variant-numeric: tabular-nums;
  padding: 4px 10px;
}
.history__controls button:enabled {
  cursor: pointer;
}
.history__controls button:disabled {
  opacity: 0.6;
}
.history__timeline {
  height: clamp(144px, 23vh, 260px);
}
</style>
