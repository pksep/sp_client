<template>
  <div
    ref="strip"
    aria-label="Время мониторинга"
    class="time-strip"
    data-testid="MonitoringHistory"
    role="slider"
    tabindex="0"
    :aria-valuemax="duration / 1000 - 1"
    :aria-valuemin="0"
    :aria-valuenow="((shown?.from ?? day.from) - day.from) / 1000"
    :aria-valuetext="description"
    @dblclick="reset"
    @keydown="step"
    @lostpointercapture="cancel"
    @pointercancel="cancel"
    @pointerdown="begin"
    @pointerleave="hover = undefined"
    @pointermove="move"
    @pointerup="finish"
  >
    <div class="time-strip__track" data-testid="Monitor-TimeStrip">
      <div
        v-for="tick in ticks"
        :key="tick"
        class="time-strip__tick"
        :class="{ 'time-strip__tick--last': tick === day.to }"
        :style="{ left: position(tick) }"
      >
        <span>{{ tickLabel(tick) }}</span>
      </div>
      <div
        v-if="shown"
        class="time-strip__selection"
        :aria-current="current && !preview ? 'time' : undefined"
        :class="{ 'time-strip__selection--point': instant }"
        :data-testid="instant ? 'Monitor-Instant' : 'Monitor-Range'"
        :style="{
          left: position(shown.from),
          right: instant ? undefined : `calc(100% - ${position(shown.to)})`
        }"
      >
        <template v-if="!instant">
          <i class="time-strip__handle" />
          <i class="time-strip__handle time-strip__handle--end" />
        </template>
      </div>
    </div>
    <output
      v-if="shown"
      data-testid="Monitor-SelectionTime"
      class="time-strip__time"
      :style="{ left: labelPosition }"
      aria-live="off"
      >{{ description }}</output
    >
    <span
      v-if="hover != null && (!instant || hover !== shown?.from)"
      class="time-strip__hint"
      :style="{ left: `clamp(54px, ${position(hover)}, 100% - 54px)` }"
    >
      {{ clock(hover) }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { MonitorRange } from './useMonitorHistory';

const props = defineProps<{
  day: MonitorRange;
  current: boolean;
  selection: MonitorRange | null;
}>();

const emit = defineEmits<{
  select: [value: MonitorRange | null];
  shift: [seconds: number];
}>();

const strip = ref<HTMLElement>();
const preview = ref<MonitorRange>();
const hover = ref<number>();
const duration = computed(() => props.day.to - props.day.from);
const shown = computed(() => preview.value ?? props.selection);
const instant = computed(
  () => shown.value && shown.value.to - shown.value.from === 1000
);
const description = computed(() => {
  const range = shown.value;
  if (!range) return multiple.value ? 'Весь период' : 'За сутки';

  return instant.value
    ? clock(range.from)
    : clock(range.from) + ' – ' + clock(range.to);
});

const hour = 3600000;
const multiple = computed(() => duration.value > 25 * hour);
const labelPosition = computed((): string => {
  const range = shown.value;
  if (!range) return '50%';

  const center = instant.value ? range.from : (range.from + range.to) / 2;
  const width = instant.value
    ? multiple.value
      ? 60
      : 39
    : multiple.value
      ? 124
      : 82;

  return `clamp(${width}px, ${position(center)}, 100% - ${width}px)`;
});

const ticks = computed(() => {
  const values = [];
  const step = multiple.value
    ? Math.ceil(duration.value / (10 * 24 * hour)) * 24 * hour
    : 2 * hour;
  for (let at = props.day.from; at < props.day.to - step / 2; at += step) {
    values.push(at);
  }
  values.push(props.day.to);

  return values;
});

const date = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit'
});

function tickLabel(at: number): string {
  return multiple.value ? date.format(at) : clock(at).slice(0, 5);
}

type Gesture = {
  id: number;
  x: number;
  anchor: number;
  range: MonitorRange | null;
  mode: 'draw' | 'move' | 'from' | 'to';
  box: DOMRect;
};

let drag: Gesture | undefined;

watch(() => props.day.from, cancel);

function clock(at: number): string {
  if (multiple.value)
    return date.format(at) + ' ' + new Date(at).toTimeString().slice(0, 8);

  return at === props.day.to
    ? '24:00:00'
    : new Date(at).toTimeString().slice(0, 8);
}

function position(at: number): string {
  return (100 * (at - props.day.from)) / duration.value + '%';
}

function timeAt(x: number, box: DOMRect): number {
  const offset = ((x - box.left) * duration.value) / box.width;
  const nearest = Math.round(offset / hour) * hour;
  const snap = Math.abs(offset - nearest) < (3 * duration.value) / box.width;
  const value = snap ? nearest : Math.round(offset / 1000) * 1000;

  return props.day.from + Math.max(0, Math.min(duration.value, value));
}

function interval(from: number, to: number): MonitorRange {
  const start = Math.min(from, to, props.day.to - 1000);

  return { from: start, to: Math.max(from, to, start + 1000) };
}

function shift(range: MonitorRange, delta: number): MonitorRange {
  const offset = Math.max(
    props.day.from - range.from,
    Math.min(props.day.to - range.to, delta)
  );

  return { from: range.from + offset, to: range.to + offset };
}

function begin(event: PointerEvent): void {
  const element = strip.value;
  if (!element || !event.isPrimary || event.button !== 0 || drag) return;

  const box = element.getBoundingClientRect();
  const x = event.clientX;
  const anchor = timeAt(x, box);
  const range = props.selection;
  let mode: Gesture['mode'] = 'draw';
  if (range) {
    const tolerance = (9 * duration.value) / box.width;
    const start = Math.abs(range.from - anchor);
    const end = Math.abs(range.to - anchor);
    if (Math.min(start, end) <= tolerance) {
      mode =
        range.to - range.from === 1000 ? 'move' : start <= end ? 'from' : 'to';
    } else if (range.from < anchor && anchor < range.to) {
      mode = 'move';
    }
  }

  element.focus({ preventScroll: true });
  element.setPointerCapture(event.pointerId);
  drag = { id: event.pointerId, x, anchor, range, mode, box };
  hover.value = anchor;
}

function move(event: PointerEvent): void {
  if (!event.isPrimary || !strip.value) return;

  const at = timeAt(
    event.clientX,
    drag?.box ?? strip.value.getBoundingClientRect()
  );
  hover.value = at;
  if (!drag || drag.id !== event.pointerId) return;
  if (!preview.value && Math.abs(event.clientX - drag.x) < 3) return;

  const { range } = drag;
  if (range && drag.mode === 'move') {
    preview.value = shift(range, at - drag.anchor);
  } else if (range && drag.mode !== 'draw') {
    preview.value = interval(drag.mode === 'from' ? range.to : range.from, at);
  } else {
    preview.value = interval(drag.anchor, at);
  }
}

function finish(event: PointerEvent): void {
  if (drag?.id !== event.pointerId) return;

  move(event);
  const range = preview.value ?? interval(drag.anchor, drag.anchor);
  cancel();
  emit(
    'select',
    range.from === props.day.from && range.to === props.day.to ? null : range
  );
}

function cancel(): void {
  drag = undefined;
  preview.value = undefined;
  hover.value = undefined;
}

function reset(): void {
  cancel();
  emit('select', null);
}

function step(event: KeyboardEvent): void {
  const { key } = event;
  if (key === 'Escape') return reset();
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return;

  event.preventDefault();
  cancel();
  if (key.startsWith('Arrow') && !event.shiftKey && props.selection) {
    emit('shift', (key === 'ArrowLeft' ? -1 : 1) * (event.ctrlKey ? 60 : 1));
    return;
  }

  const range = props.selection ?? interval(props.day.from, props.day.from);
  const direction = key === 'ArrowLeft' ? -1 : 1;
  const delta =
    key === 'Home'
      ? -duration.value
      : key === 'End'
        ? duration.value
        : direction * (event.ctrlKey ? 60000 : 1000);

  emit(
    'select',
    event.shiftKey
      ? interval(
          range.from,
          Math.max(props.day.from, Math.min(props.day.to, range.to + delta))
        )
      : shift(range, delta)
  );
}
</script>

<style scoped>
.time-strip {
  position: relative;
  flex: none;
  height: 60px;
  cursor: crosshair;
  touch-action: pan-y;
  user-select: none;
  color: var(--text-secondary);
  line-height: 16px;
  font-variant-numeric: tabular-nums;
}
.time-strip:focus-visible {
  outline: 2px solid var(--link-color);
  outline-offset: 3px;
}
.time-strip__track {
  position: absolute;
  inset: 5px 0 auto;
  height: 9px;
  background: var(--surface-brand);
  border-radius: 6px;
}
.time-strip__tick {
  position: absolute;
  top: 0;
  bottom: -3px;
  border-left: 1px solid var(--primary-color);
}
.time-strip__tick span,
.time-strip__hint {
  position: absolute;
  transform: translateX(-50%);
  top: 16px;
  font-size: 12px;
}
.time-strip__tick:first-child span {
  transform: none;
}
.time-strip__tick--last span {
  transform: translateX(-100%);
}
.time-strip__selection {
  position: absolute;
  inset-block: 0;
  background: var(--primary-color);
  cursor: grab;
}
.time-strip__selection--point {
  inset-block: 50% auto;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  background: var(--link-color);
}
.time-strip__handle {
  position: absolute;
  top: -5px;
  left: -4px;
  width: 8px;
  height: 19px;
  border-radius: 4px;
  background: var(--link-color);
  cursor: ew-resize;
}
.time-strip__handle--end {
  left: auto;
  right: -4px;
}
.time-strip__time {
  position: absolute;
  top: 38px;
  transform: translateX(-50%);
  pointer-events: none;
  font-weight: 600;
  font-size: 13px;
  white-space: nowrap;
  color: var(--link-color);
}
.time-strip__hint {
  top: 19px;
  white-space: nowrap;
  pointer-events: none;
  padding: 1px 5px;
  background: var(--link-color);
  color: var(--text-white);
  border-radius: 4px;
}
@media (max-width: 720px) {
  .time-strip__tick:nth-child(even):not(.time-strip__tick--last) span {
    display: none;
  }
}
</style>
