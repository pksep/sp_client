<template>
  <div
    ref="viewport"
    class="waterfall"
    data-testid="TimelineDayChart"
    @scroll.passive="scheduleDraw"
  >
    <div
      :style="{
        height: axisHeight + lanes.length * laneHeight + 'px',
        minHeight: '100%'
      }"
    >
      <div class="waterfall__plot" :style="{ height: height + 'px' }">
        <canvas
          ref="canvas"
          role="img"
          tabindex="0"
          aria-description="Выделите интервал перетаскиванием. Двойной щелчок снимает выделение. Стрелки перемещают указатель времени."
          aria-label="Шкала времени сеансов, событий и изменений переменных"
          @pointerdown="startSelection"
          @pointermove="movePointer"
          @pointerup="finishSelection"
          @dblclick.left.prevent="emit('resetRange')"
          @keydown.left.prevent="stepCursor(-1)"
          @keydown.right.prevent="stepCursor(1)"
          @pointercancel="cancelPointer"
          @lostpointercapture="cancelPointer"
          @pointerleave="tip = ''"
        />
        <div
          v-if="selection"
          class="waterfall__selection"
          data-testid="TimelineSelection"
          :style="{
            left: selection.left + 'px',
            width: selection.width + 'px'
          }"
        />
        <i
          v-if="showCursor && cursor >= from && cursor <= to"
          class="waterfall__cursor"
          :class="{ waterfall__cursor_pinned: pinned }"
          :style="{ left: x(cursor) + 'px' }"
        />
        <span
          v-if="tip"
          class="waterfall__tip"
          :style="{ left: tipX + 'px', top: tipY + 'px' }"
          >{{ tip }}</span
        >
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { markBounds, timeOnMark, timeOnSession, type TimelineLane } from '@/utils/report-timeline-chart';

const props = defineProps<{
  lanes: TimelineLane[];
  from: number;
  to: number;
  cursor: number;
  pinned: boolean;
  showCursor: boolean;
  selectedRange: { from: number; to: number } | null;
}>();
const emit = defineEmits<{
  seek: [time: number, mode: 'hover' | 'pinned', onMarker?: boolean];
  resetRange: [];
  escape: [];
  selectRange: [from: number, to: number];
}>();

interface TimeRange {
  from: number;
  to: number;
}

interface SelectionDrag {
  pointer: number;
  start: number;
  current: number;
}

const drag = ref<SelectionDrag | null>(null);
const draftSelection = computed(() => {
  const value = drag.value;
  if (!value || Math.abs(value.current - value.start) < 5) return null;

  return {
    left: Math.min(value.start, value.current),
    width: Math.abs(value.current - value.start)
  };
});
const selection = computed(() => {
  if (draftSelection.value) return draftSelection.value;
  if (!props.selectedRange) return null;

  const left = x(props.selectedRange.from);

  return { left, width: x(props.selectedRange.to) - left };
});
const viewport = ref<HTMLDivElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
const width = ref(0);
const height = ref(100);
const tip = ref('');
const tipX = ref(0);
const tipY = ref(0);
const axisHeight = 25;
const laneHeight = 23;
const gutter = computed(() =>
  Math.min(146, Math.max(88, Math.round(width.value * 0.11)))
);
const plotWidth = computed(() => Math.max(1, width.value - gutter.value - 5));
const markWidth = 9;
const days = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit'
});
const fullDates = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
});
const minutes = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit'
});
const seconds = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit'
});
let observer: ResizeObserver | undefined;
let frame = 0;

function x(time: number, range: TimeRange = props): number {
  return (
    gutter.value +
    (plotWidth.value * (time - range.from)) / Math.max(1, range.to - range.from)
  );
}

function markExtent([start, end]: [number, number], range: TimeRange = props): [number, number] | null {
  if (end < range.from || start >= range.to) return null;

  return markBounds(x(Math.max(start, range.from), range), x(Math.min(end, range.to), range), width.value, markWidth);
}

function timeAt(pixel: number): number {
  const fraction = Math.max(
    0,
    Math.min(1, (pixel - gutter.value) / plotWidth.value)
  );

  return Math.round(props.from + fraction * (props.to - props.from));
}

function startSelection(event: PointerEvent): void {
  const el = canvas.value;
  if (!el || !event.isPrimary || event.button !== 0) return;

  width.value = el.clientWidth;
  const start = event.clientX - el.getBoundingClientRect().left;
  if (start < gutter.value || start > gutter.value + plotWidth.value) return;

  tip.value = '';
  drag.value = { pointer: event.pointerId, start, current: start };
  el.setPointerCapture(event.pointerId);
}

function updateEndpoint(event: PointerEvent): void {
  const el = canvas.value;
  if (!el || !drag.value) return;

  const px = event.clientX - el.getBoundingClientRect().left;
  drag.value.current = Math.max(
    gutter.value,
    Math.min(gutter.value + plotWidth.value, px)
  );
}

function movePointer(event: PointerEvent): void {
  if (drag.value?.pointer === event.pointerId) updateEndpoint(event);
  else if (!drag.value && !event.buttons) point(event, 'hover');
}

function clearSelection(): void {
  const pointer = drag.value?.pointer;
  drag.value = null;
  if (pointer !== undefined && canvas.value?.hasPointerCapture(pointer))
    canvas.value.releasePointerCapture(pointer);
}

function cancelPointer(event: PointerEvent): void {
  if (drag.value?.pointer === event.pointerId) clearSelection();
}

function cancelOnEscape(event: KeyboardEvent): void {
  if (event.key !== 'Escape') return;

  if (drag.value) {
    event.preventDefault();
    clearSelection();
  } else if (event.target === canvas.value) {
    event.preventDefault();
    emit('escape');
  }
}

function finishSelection(event: PointerEvent): void {
  if (drag.value?.pointer !== event.pointerId) return;

  updateEndpoint(event);
  const area = draftSelection.value;
  clearSelection();
  if (!area) {
    point(event, 'pinned');
    return;
  }

  const from = timeAt(area.left);
  const to = timeAt(area.left + area.width);
  if (to > from) emit('selectRange', from, to);
}

function stepCursor(direction: number): void {
  const step = props.to - props.from < 60_000 ? 1 : 1000;
  emit('seek', props.cursor + direction * step, 'pinned');
}

function point(event: MouseEvent, mode: 'hover' | 'pinned'): void {
  const bounds = canvas.value?.getBoundingClientRect();
  if (!bounds || !viewport.value) return;

  width.value = viewport.value.clientWidth;
  const px = event.clientX - bounds.left;
  const py = event.clientY - bounds.top;
  const index =
    py < axisHeight
      ? -1
      : Math.floor((py - axisHeight + viewport.value.scrollTop) / laneHeight);
  const lane = props.lanes[index];
  const at = timeAt(px);
  const mark =
    lane && !lane.intervals && px >= gutter.value
      ? timeOnMark(
          lane.marks,
          at,
          markWidth, px, markExtent
        )
      : undefined;
  const item = lane?.items?.find(item => {
    const bounds = markExtent([item.start, item.end]);
    return bounds && px >= bounds[0] && px < bounds[1];
  });
  tip.value =
    px < gutter.value
      ? lane?.name ?? ''
      : item
        ? item.label
        : mark !== undefined && lane
          ? lane.name + ' · ' + seconds.format(mark)
          : '';
  tipX.value = Math.max(3, Math.min(px + 10, width.value - 188));
  tipY.value = Math.max(2, Math.min(py + 9, height.value - 27));
  if (px < gutter.value || (mode === 'hover' && props.pinned)) return;

  const sessionTime = mode === 'pinned' && mark === undefined
    ? timeOnSession(item?.sessionId !== undefined && lane ? [lane] : props.lanes, at, px, markExtent)
    : undefined;
  const recordedTime = mark ?? sessionTime;
  const onMarker =
    !lane?.alarm &&
    (recordedTime === undefined
      ? Math.abs(px - x(props.cursor)) <= 3
      : recordedTime === props.cursor);
  emit('seek', recordedTime ?? at, mode, onMarker);
}

function draw(): void {
  const el = canvas.value;
  const box = viewport.value;
  if (!el || !box || !box.clientWidth) return;
  width.value = box.clientWidth;
  height.value = box.clientHeight;
  paint(el, box, height.value, box.scrollTop, window.devicePixelRatio || 1);
}

function paint(
  el: HTMLCanvasElement,
  box: HTMLElement,
  h: number,
  scrollTop: number,
  dpr: number,
  range: TimeRange = props,
  lanes: TimelineLane[] = props.lanes
): void {
  const ctx = el.getContext('2d');
  if (!ctx) return;

  const w = width.value;
  const pixelWidth = Math.round(w * dpr);
  const pixelHeight = Math.round(h * dpr);
  if (el.width !== pixelWidth) el.width = pixelWidth;
  if (el.height !== pixelHeight) el.height = pixelHeight;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.font = '12px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  const style = getComputedStyle(box);
  const gridColor = style.getPropertyValue('--chart-grid').trim();
  const labelColor = style.getPropertyValue('--chart-label').trim();
  const { from, to } = range;
  const span = to - from;
  const target = span / Math.max(1, Math.floor(plotWidth.value / 95));
  const interval =
    [
      1000,
      2000,
      5000,
      10000,
      15000,
      30000,
      60000,
      120000,
      300000,
      600000,
      900000,
      1800000,
      3600000,
      7200000,
      10800000,
      21600000,
      43200000,
      86400000,
      2 * 86400000,
      7 * 86400000,
      14 * 86400000,
      30 * 86400000,
      90 * 86400000,
      365 * 86400000
    ].find(step => step >= target) ?? span;
  const midnight = new Date(from).setHours(0, 0, 0, 0);
  const ticks = [from];
  for (
    let at =
      midnight +
      (Math.floor((from - midnight) / interval) + 1) * interval;
    at < to;
    at += interval
  ) {
    if (x(at, range) - x(from, range) >= 85 && x(to, range) - x(at, range) >= 85)
      ticks.push(at);
  }
  ticks.push(to);
  const firstDay = new Date(from);
  const lastDay = new Date(to - 1);
  const multiDay = firstDay.toDateString() !== lastDay.toDateString();
  const dateFormat =
    firstDay.getFullYear() === lastDay.getFullYear() ? days : fullDates;
  const endAtMidnight = new Date(to).setHours(0, 0, 0, 0) === to;
  for (const at of ticks) {
    const px = Math.round(x(at, range));
    ctx.fillStyle = gridColor;
    ctx.fillRect(px, 0, 1, h);
    ctx.fillStyle = labelColor;
    const first = at === from;
    ctx.textAlign = first ? 'left' : at === to ? 'right' : 'center';
    const time =
      at === to && endAtMidnight && span >= 23 * 3600000
        ? '24:00'
        : (span >= 3600000 ? minutes : seconds).format(at);
    const showTime = interval < 86400000 || first || at === to;
    const tickLabel = multiDay
      ? dateFormat.format(time === '24:00' ? at - 1 : at) +
        (showTime ? ' ' + time : '')
      : time;
    ctx.fillText(tickLabel, px + (first ? 4 : at === to ? -4 : 0), 12);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, axisHeight, w, h - axisHeight);
  ctx.clip();
  ctx.textAlign = 'left';
  const firstLane = Math.max(0, Math.floor(scrollTop / laneHeight));
  const lastLane = Math.min(lanes.length, Math.ceil((scrollTop + h - axisHeight) / laneHeight));
  for (let index = firstLane; index < lastLane; index++) {
    const lane = lanes[index];
    const y = axisHeight + (index + 0.5) * laneHeight - scrollTop;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, axisHeight, gutter.value - 5, h - axisHeight);
    ctx.clip();
    ctx.fillStyle = labelColor;
    ctx.fillText(lane.name, 8, y);
    ctx.restore();
    ctx.fillStyle = lane.color;
    for (const [start, end] of lane.marks) {
      const extent = markExtent([start, end], range);
      if (!extent) continue;

      const [left, right] = extent;
      ctx.fillRect(
        left,
        Math.round(y) - (lane.alarm ? 5 : 2),
        right - left,
        lane.alarm ? 10 : 4
      );
    }
  }
  ctx.restore();
}

function printImages(range: TimeRange = props, lanes: TimelineLane[] = props.lanes): string[] {
  const box = viewport.value;
  if (!box || !width.value) return [];
  const images: string[] = [];
  const rowsPerImage = 17;
  for (let start = 0; start < lanes.length; start += rowsPerImage) {
    const image = document.createElement('canvas');
    const h =
      axisHeight +
      Math.min(rowsPerImage, lanes.length - start) * laneHeight;
    paint(image, box, h, start * laneHeight, 1.5, range, lanes);
    const ctx = image.getContext('2d');
    if (ctx && props.selectedRange && props.showCursor) {
      ctx.fillStyle = 'rgba(42, 106, 207, 0.12)';
      ctx.fillRect(
        x(props.selectedRange.from),
        0,
        x(props.selectedRange.to) - x(props.selectedRange.from),
        h
      );
    }
    if (ctx && props.showCursor) {
      ctx.fillStyle = '#286acf';
      ctx.fillRect(x(props.cursor), 0, 1, h);
    }
    images.push(image.toDataURL('image/png'));
  }

  return images;
}

defineExpose({ printImages });

function scheduleDraw(): void {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(draw);
}

watch([() => props.from, () => props.to], clearSelection);

watch(() => [props.lanes, props.from, props.to], scheduleDraw, {
  flush: 'post'
});
onMounted((): void => {
  window.addEventListener('keydown', cancelOnEscape);
  observer = new ResizeObserver(scheduleDraw);
  if (viewport.value) observer.observe(viewport.value);
  draw();
});
onUnmounted((): void => {
  window.removeEventListener('keydown', cancelOnEscape);
  observer?.disconnect();
  cancelAnimationFrame(frame);
});
</script>

<style scoped>
.waterfall {
  position: relative;
  flex: none;
  box-sizing: border-box;
  height: 360px;
  overflow: auto;
  min-width: 0;
  --chart-grid: var(--border-table, #e1e5ec);
  --chart-label: var(--text-primary, #273449);
  background: var(--surface-overlay, #fff);
  border: 1px solid var(--chart-grid);
  border-radius: 4px;
}
.waterfall__plot {
  position: sticky;
  top: 0;
  width: 100%;
  overflow: hidden;
}
canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: crosshair;
  touch-action: pan-y;
  user-select: none;
}
canvas:focus-visible {
  outline: 2px solid var(--text-brand, #3468bf);
  outline-offset: -2px;
}
.waterfall__selection {
  position: absolute;
  inset-block: 0;
  pointer-events: none;
  background: color-mix(in srgb, var(--text-brand, #3468bf) 18%, transparent);
  border-inline: 1px solid var(--text-brand, #3468bf);
  box-sizing: border-box;
}
.waterfall__cursor {
  position: absolute;
  top: 0;
  bottom: 0;
  pointer-events: none;
  border-left: 1px dashed var(--text-secondary, #64748b);
}
.waterfall__cursor_pinned {
  border-left: 2px solid var(--text-brand, #3468bf);
}
.waterfall__tip {
  position: absolute;
  pointer-events: none;
  background: var(--surface-overlay, #fff);
  color: var(--chart-label);
  border: 1px solid var(--chart-grid);
  padding: 3px 6px;
  border-radius: 3px;
  max-width: 180px;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
