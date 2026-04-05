<template>
  <div class="mm-right">
    <!-- Dashboard Toolbar -->
    <div class="mm-dashboard-tool">
      <YDropdown
        :key="dropdownKey"
        class="mm-select-dropdown"
        :default-option="dropdownOptions[0]"
        :options="dropdownOptions"
        @change="onDropdownChange"
      />
    </div>

    <div v-if="layout.length === 0" class="mm-empty-gauges">
      Нет активных датчиков. Добавьте их через выпадающий список.
    </div>

    <!-- Customizable Drag, Drop & Resize Gauge grid using grid-layout-plus -->
    <GridLayout
      v-if="layout.length > 0"
      v-model:layout="localLayout"
      class="mm-gauges-gridlayout"
      :col-num="12"
      :is-draggable="true"
      :is-resizable="true"
      :row-height="65"
      :use-css-transforms="true"
      :vertical-compact="true"
    >
      <GridItem
        v-for="g in localLayout"
        :key="g.i"
        drag-allow-from=".mm-gauge-header"
        drag-ignore-from=".mm-gauge-remove"
        :h="g.h"
        :i="g.i"
        :min-h="3"
        :min-w="3"
        :w="g.w"
        :x="g.x"
        :y="g.y"
      >
        <div
          class="mm-gauge-wrapper"
          :class="{ 'mm-gauge-wrapper--chart': getGaugeIsChart(g.i) }"
        >
          <!-- Permanent Visbible Header: Drag handle, Title & Remove btn -->
          <div class="mm-gauge-header mm-gauge-drag">
            <div class="mm-gauge-drag-icon">
              <YIcon height="16" name="apps" width="16" />
            </div>
            <div class="mm-gauge-title" :title="getGaugeLabel(g.i)">
              {{ getGaugeLabel(g.i) }}
            </div>
            <div class="mm-gauge-remove" @click.stop="removeGauge(g.i)">
              <YIcon height="16" name="times" width="16" />
            </div>
          </div>

          <div
            class="mm-gauge"
            :class="{ 'mm-gauge--chart': getGaugeIsChart(g.i) }"
          >
            <!-- Standard Gauge -->
            <div v-if="!getGaugeIsChart(g.i)" class="mm-gauge-inner">
              <VueUiGauge
                style="width: 100%; height: 100%"
                :config="makeGaugeCfg(getGaugeLabel(g.i))"
                :dataset="makeGaugeDs(getGaugeVal(g.i), getGaugeRange(g.i))"
              />
            </div>
            <!-- Stackline Chart -->
            <div v-else class="mm-chart-inner">
              <div class="mm-chart__body">
                <VueUiStackline :config="stackCfg" :dataset="stackDs" />
              </div>
            </div>
          </div>
        </div>
      </GridItem>
    </GridLayout>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { VueUiGauge, VueUiStackline } from 'vue-data-ui';
import { GridLayout, GridItem } from 'grid-layout-plus';

const props = defineProps<{
  layout: { x: number; y: number; w: number; h: number; i: string }[];
}>();

const emit = defineEmits<{
  (e: 'update:layout', value: typeof props.layout): void;
}>();

const localLayout = computed({
  get: () => props.layout,
  set: val => emit('update:layout', val)
});

const dropdownKey = ref(0);

// ─── All gauges unified ──────────────────────────────────────────────────────
const allGauges = [
  { id: 'g1', label: 'Максимальное давление', value: 42, range: 100 },
  { id: 'g2', label: 'Давл. гидравлики', value: 40, range: 100 },
  { id: 'g3', label: 'Воздух рег. клапан', value: 70, range: 100 },
  { id: 'g4', label: 'Давл. воздуха', value: 40, range: 100 },
  { id: 'g5', label: 'Давл. в сети', value: 70, range: 100 },
  { id: 'g6', label: 'Поршневая полость', value: 40, range: 100 },
  { id: 'g7', label: 'Штоковая полость', value: 40, range: 100 },
  {
    id: 'chart1',
    label: 'Скорость изменения давления',
    value: 0,
    range: 0,
    isChart: true
  }
];

const availableGauges = computed(() => {
  const used = localLayout.value.map(l => l.i);
  return allGauges.filter(g => !used.includes(g.id));
});

const dropdownOptions = computed(() => {
  return ['Добавить датчик', ...availableGauges.value.map(g => g.label)];
});

const onDropdownChange = (selectedLabel: string) => {
  if (selectedLabel === 'Добавить датчик') return;
  const gauge = allGauges.find(g => g.label === selectedLabel);
  if (gauge) {
    const w = gauge.isChart ? 12 : 4;
    const h = gauge.isChart ? 5 : 4;

    // Find the first available top-left slot that fits (w, h)
    let foundX = 0;
    let foundY = 0;
    let found = false;

    while (!found) {
      foundX = 0;
      while (foundX <= 12 - w) {
        const candidate = { x: foundX, y: foundY, w, h };
        // Check intersection with all existing grid items
        const hasCollision = localLayout.value.some(
          item =>
            !(
              item.x + item.w <= candidate.x ||
              candidate.x + candidate.w <= item.x ||
              item.y + item.h <= candidate.y ||
              candidate.y + candidate.h <= item.y
            )
        );

        if (!hasCollision) {
          found = true;
          break;
        }
        foundX++;
      }
      if (!found) foundY++;
    }

    const modified = [
      ...localLayout.value,
      { x: foundX, y: foundY, w, h, i: gauge.id }
    ];
    emit('update:layout', modified);
    dropdownKey.value++; // Force re-render of YDropdown to reset to "Добавить датчик"
  }
};

const removeGauge = (id: string) => {
  const modified = localLayout.value.filter(l => l.i !== id);
  emit('update:layout', modified);
};

const getGaugeLabel = (id: string) =>
  allGauges.find(g => g.id === id)?.label || '';
const getGaugeVal = (id: string) =>
  allGauges.find(g => g.id === id)?.value || 0;
const getGaugeRange = (id: string) =>
  allGauges.find(g => g.id === id)?.range || 100;
const getGaugeIsChart = (id: string) =>
  allGauges.find(g => g.id === id)?.isChart || false;

const makeGaugeDs = (value: number, range: number) => ({
  value,
  series: [
    { from: -range, to: 0, color: '#f87171' },
    { from: 0, to: range, color: '#4ade80' }
  ]
});

const makeGaugeCfg = () => ({
  userOptions: { show: false },
  style: {
    chart: {
      color: '#CCCCCC',
      animation: { use: true, speed: 1, acceleration: 1 },
      layout: {
        markers: { color: '#CCCCCC' },
        pointer: {
          stroke: '#2A2A2A',
          circle: { color: '#6A6A6A' }
        }
      },
      title: {
        text: '',
        color: '#CCCCCC',
        fontSize: 12,
        bold: true,
        textAlign: 'center' as const
      }
    }
  }
});

// ─── Stackline chart ──────────────────────────────────────────────────────────
const stackDs = [
  {
    name: 'Давление',
    series: [
      0, 0, 200, 400, 600, 750, 900, 1000, 1500, 1900, 1800, 1750, 1400, 800,
      200, 0
    ],
    color: '#6366f1'
  }
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const stackCfg: any = {
  userOptions: { show: false },
  style: { chart: { zoom: { show: false } } },
  customPalette: ['#6366f1'],
  useCssAnimation: true,
  table: { show: false },
  legend: { show: false }
};
</script>

<style scoped>
/* ══════════════════════════ RIGHT PANEL 60% ═════════════════════════════════ */
.mm-right {
  flex: 1;
  min-width: 0;
  width: stretch;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

@media (max-width: 1050px) {
  .mm-right {
    width: 100%;
    flex-basis: 100%;
  }
}

/* ══════════════════════════ GAUGE GRID DRAGGABLE ════════════════════════════ */
.mm-dashboard-tool {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 8px;
}
.mm-select-dropdown {
  --width: 250px;
  width: 250px;
}
.mm-select-dropdown :deep(.select-list-yui-kit__list) {
  max-height: 250px;
  overflow-y: auto;
}
.mm-empty-gauges {
  padding: 24px;
  text-align: center;
  color: #94a3b8;
  font-size: 13px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px dashed #cbd5e1;
  margin-bottom: 12px;
}

.mm-gauges-gridlayout {
  min-height: 100px;
}

.mm-gauge-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.2s;
  user-select: none;
}
.mm-gauge-wrapper--chart {
  background: var(--white, #fff);
}
.mm-gauge-wrapper:hover {
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
}

.mm-gauge {
  display: flex;
  flex-direction: column;
  flex: 1; /* take remaining height under header */
}

.mm-gauge-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  font-size: 13px;
  font-weight: 600;
  cursor: grab;
  background: white;
}
.mm-gauge-header:active {
  cursor: grabbing;
}

.mm-gauge-wrapper--chart .mm-gauge-header {
  color: #1e293b;
  border-bottom: 1px solid #f1f5f9;
}

.mm-gauge-title {
  flex: 1;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding: 0 8px;
}

.mm-gauge-drag-icon,
.mm-gauge-remove {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.15s;
  color: #94a3b8;
}

.mm-gauge-drag-icon:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}

.mm-gauge-remove {
  cursor: pointer;
}
.mm-gauge-remove:hover {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.15);
}

.mm-gauge-inner {
  flex: 1;
  min-height: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* ══════════════════════════ CHART ═══════════════════════════════════════════ */
.mm-chart-inner {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.mm-chart__head {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px 5px;
  border-bottom: 1px solid #f1f5f9;
}

.mm-chart__body {
  padding: 6px 8px 4px;
}

/* Hide the VueUiStackline data table, legend, and zoom below the chart */
.mm-chart__body :deep(details),
.mm-chart__body :deep(.vue-data-ui-table-data),
.mm-chart__body :deep([class*='vue-ui-accordion']),
.mm-chart__body :deep([class*='vue-data-ui-legend']),
.mm-chart__body :deep([class*='legend']) {
  display: none !important;
}
/* Hide zoom slider */
.mm-chart__body :deep([class*='vue-ui-zoom']),
.mm-chart__body :deep([class*='zoom-bar']) {
  display: none !important;
}

/* ══════════════════════════ RESPONSIVE ══════════════════════════════════════ */
@media (max-width: 1300px) {
  .mm-gauge {
    flex-basis: calc(50% - 3px);
  }
  .mm-gauge--main {
    flex-basis: 100%;
  }
}
@media (max-width: 1050px) {
  .mm-gauge {
    flex-basis: calc(33.33% - 4px);
  }
  .mm-gauge--main {
    flex-basis: calc(66.66% - 4px);
  }
}
@media (max-width: 640px) {
  .mm-gauge {
    flex-basis: calc(50% - 3px);
  }
  .mm-gauge--main {
    flex-basis: 100%;
  }
}
</style>
