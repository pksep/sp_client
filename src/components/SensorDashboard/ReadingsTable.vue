<template>
  <div
    class="readings sensor-dashboard__interactive"
    :class="{ 'readings--standalone': standalone }"
    role="table"
    :aria-label="label"
    @mousedown.stop
    @touchstart.stop
  >
    <div class="readings-header" role="row">
      <div class="readings-cell readings-cell--heading" role="columnheader">
        Время
      </div>
      <div class="readings-cell readings-cell--heading" role="columnheader">
        {{ heading }}
      </div>
    </div>
    <div
      ref="viewport"
      class="readings-rows"
      role="rowgroup"
      @scroll="onScroll"
    >
      <div
        class="readings-spacer"
        :style="{ height: changes.length * rowHeight + 'px' }"
      >
        <div
          class="readings-window"
          :style="{ transform: 'translateY(' + offset * rowHeight + 'px)' }"
        >
          <div
            v-for="sample in rows"
            :key="sample.elapsedMs"
            class="readings-row"
            role="row"
          >
            <div class="readings-cell" role="cell">
              {{ (sample.elapsedMs / 1000).toFixed(3) }} с
            </div>
            <div class="readings-cell" role="cell">
              {{ formatChartValue(sample.value) }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { distinctChartRows, formatChartValue } from './sensor-readings';

export interface ChartSample {
  elapsedMs: number;
  value: number;
}

const props = defineProps<{
  samples: readonly ChartSample[];
  heading: string;
  label: string;
  standalone: boolean;
}>();

const rowHeight = 24;
const overscan = 4;
const viewport = ref<HTMLElement | null>(null);
const scrollTop = ref(0);
const height = ref(240);
let followLatest = true;
let observer: ResizeObserver | undefined;

const changes = computed(() => distinctChartRows(props.samples));
const visible = computed(() => Math.ceil(height.value / rowHeight));
const offset = computed(() =>
  Math.max(
    0,
    Math.min(
      Math.floor(scrollTop.value / rowHeight),
      changes.value.length - visible.value
    ) - overscan
  )
);
const rows = computed(() =>
  changes.value.slice(offset.value, offset.value + visible.value + overscan * 2)
);

function onScroll(): void {
  const box = viewport.value;
  if (!box) return;

  scrollTop.value = box.scrollTop;
  followLatest = box.scrollHeight - box.clientHeight - box.scrollTop <= 2;
}

function refresh(): void {
  const box = viewport.value;
  if (!box) return;

  if (!props.samples.length) followLatest = true;
  height.value = box.clientHeight;
  if (followLatest) box.scrollTop = box.scrollHeight;

  scrollTop.value = box.scrollTop;
}

watch(() => props.samples, refresh, { flush: 'post' });

onMounted((): void => {
  if (!viewport.value) return;

  observer = new ResizeObserver(refresh);
  observer.observe(viewport.value);
  refresh();
});

onBeforeUnmount((): void => observer?.disconnect());
</script>

<style scoped>
.readings {
  display: flex;
  flex-direction: column;
  align-self: stretch;
  flex: 0 0 clamp(132px, 34%, 190px);
  width: clamp(132px, 34%, 190px);
  margin: 8px 8px 8px 0;
  min-height: 0;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #fff;
  box-sizing: border-box;
}

.readings-header,
.readings-row {
  display: grid;
  grid-template-columns: minmax(56px, 40%) minmax(0, 1fr);
}

.readings-header {
  flex: 0 0 auto;
  border-bottom: 1px solid #e2e8f0;
}

.readings-rows {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
}

.readings-spacer {
  position: relative;
  width: 100%;
}

.readings-window {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
}

.readings-row {
  height: 24px;
  border-bottom: 1px solid #e2e8f0;
  box-sizing: border-box;
}

.readings-cell {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 0;
  padding: 0 6px;
  color: #1f2937;
  font-size: 11px;
  line-height: 1.2;
  text-align: right;
  overflow-wrap: anywhere;
  box-sizing: border-box;
}

.readings-row .readings-cell:nth-child(2),
.readings-header .readings-cell:nth-child(2) {
  border-left: 1px solid #e2e8f0;
}

.readings-cell--heading {
  min-height: 28px;
  padding: 5px 6px;
  color: #64748b;
  font-weight: 600;
  justify-content: center;
  text-align: center;
  background: var(--blue10, #eaf4ff);
}

.readings--standalone {
  flex: 1;
  width: auto;
  margin-left: 8px;
  font-variant-numeric: tabular-nums;
}

.readings--standalone .readings-cell {
  font-size: 13px;
  justify-content: center;
  text-align: center;
}

.readings--standalone .readings-header,
.readings--standalone .readings-row {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
</style>
