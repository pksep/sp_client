<template>
  <div class="sensor-dashboard" data-testid="SensorDashboard">
    <!-- Dashboard Toolbar -->
    <div class="sensor-dashboard__tool">
      <YDropdown
        :key="dropdownKey"
        class="sensor-dashboard__dropdown"
        :default-option="dropdownOptions[0]"
        :options="dropdownOptions"
        @change="onDropdownChange"
      />
    </div>

    <div v-if="localLayout.length === 0" class="sensor-dashboard__empty">
      Нет активных графиков. Добавьте их через выпадающий список.
    </div>

    <!-- Customizable Drag, Drop & Resize Gauge grid using grid-layout-plus -->
    <GridLayout
      v-if="localLayout.length > 0"
      v-model:layout="localLayout"
      class="sensor-dashboard__grid"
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
        drag-allow-from=".sensor-dashboard__header"
        drag-ignore-from=".sensor-dashboard__remove"
        :h="g.h"
        :i="g.i"
        :min-h="getGaugeMinHeight(g.i)"
        :min-w="getGaugeMinWidth(g.i)"
        :w="g.w"
        :x="g.x"
        :y="g.y"
      >
        <div
          class="sensor-dashboard__wrapper"
          :class="{
            'sensor-dashboard__wrapper--chart': getGaugeIsChart(g.i)
          }"
        >
          <!-- Permanent Visible Header: Drag handle, Title & Remove btn -->
          <div class="sensor-dashboard__header">
            <div class="sensor-dashboard__title" :title="getGaugeLabel(g.i)">
              {{ getGaugeLabel(g.i) }}
            </div>
            <div class="sensor-dashboard__drag-icon">
              <YIcon height="18" name="move" width="18" />
            </div>
            <button
              class="sensor-dashboard__remove"
              type="button"
              @click.stop="removeGauge(g.i)"
            >
              <YIcon height="24" name="delete-small" width="24" />
            </button>
          </div>

          <div
            class="sensor-dashboard__gauge"
            :class="{
              'sensor-dashboard__gauge--chart': getGaugeIsChart(g.i)
            }"
          >
            <!-- Standard Gauge -->
            <div
              v-if="!getGaugeIsChart(g.i)"
              class="sensor-dashboard__gauge-inner"
            >
              <VueUiGauge
                style="width: 100%; height: 100%"
                :config="makeGaugeCfg(getGaugeUnit(g.i))"
                :dataset="makeGaugeDs(getGaugeVal(g.i), getGaugeRange(g.i))"
              />
            </div>
            <!-- Chart -->
            <div v-else class="sensor-dashboard__chart-inner">
              <div class="sensor-dashboard__chart-body">
                <VueUiStackline
                  :config="makeStackCfg(g.i)"
                  :dataset="makeStackDs(g.i)"
                />
              </div>
            </div>
          </div>
        </div>
      </GridItem>
    </GridLayout>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onBeforeUnmount, onMounted, watch } from 'vue';
import { VueUiGauge, VueUiStackline } from 'vue-data-ui';
import { GridLayout, GridItem } from 'grid-layout-plus';
import type { Socket } from 'socket.io-client';
import useSchedulesApi from '@/api/schedules';
import {
  createVariablesSocket,
  type VariableValueEvent
} from '@/api/variables-socket';
import { useSchedulesStore } from '@/stores/schedules';
import type { ISchedule, ScheduleType } from '@/stores/interfaces/schedule';
import { showMessage } from '@/utils';

export interface LayoutItem {
  x: number;
  y: number;
  w: number;
  h: number;
  i: string;
}

const props = defineProps<{
  layout: LayoutItem[];
}>();

const emit = defineEmits<{
  (e: 'update:layout', value: LayoutItem[]): void;
}>();

interface GaugeItem {
  id: string;
  label: string;
  value: number;
  range: number;
  unit: string;
  isChart?: boolean;
  schedule?: ISchedule;
}

interface ChartSample {
  label: string;
  value: number;
}

const schedulesApi = useSchedulesApi();
const schedulesStore = useSchedulesStore();
const localLayout = computed({
  get: () => normalizeLayout(removeUnavailableWidgets(props.layout)),
  set: val =>
    emit('update:layout', normalizeLayout(removeUnavailableWidgets(val)))
});

const dropdownKey = ref(0);
const CHART_DEFAULT_WIDTH = 12;
const CHART_DEFAULT_HEIGHT = 6;
const CHART_MIN_WIDTH = 8;
const CHART_MIN_HEIGHT = 6;
const GAUGE_DEFAULT_WIDTH = 4;
const GAUGE_DEFAULT_HEIGHT = 4;
const GAUGE_MIN_WIDTH = 3;
const GAUGE_MIN_HEIGHT = 3;
const STREAM_INTERVAL_MS = 1000;
const MAX_CHART_POINTS = 60;
const supportedScheduleTypes: ScheduleType[] = ['linear', 'step'];
const variableValues = ref<Record<number, number>>({});
const chartSamples = ref<Record<number, ChartSample[]>>({});
let variablesSocket: Socket | null = null;

const scheduleGauges = computed<GaugeItem[]>(() =>
  supportedScheduleTypes
    .map(type => schedulesStore.allSchedules.find(item => item.type === type))
    .filter((schedule): schedule is ISchedule => Boolean(schedule))
    .map(schedule => ({
      id: `schedule:${schedule.id}`,
      label: schedule.name,
      value: getScheduleGaugeValue(schedule),
      range: getScheduleGaugeRange(schedule),
      unit: getScheduleUnit(schedule.type),
      isChart: schedule.type !== 'step',
      schedule
    }))
);

const allGauges = computed<GaugeItem[]>(() => [...scheduleGauges.value]);

const availableGauges = computed(() => {
  const used = localLayout.value.map(l => l.i);
  return allGauges.value.filter(g => !used.includes(g.id));
});

const dropdownOptions = computed(() => {
  return [
    'Добавить график',
    ...availableGauges.value.map(g => getGaugeOptionLabel(g))
  ];
});

const onDropdownChange = (selectedLabel: string) => {
  if (selectedLabel === 'Добавить график') return;
  const gauge = allGauges.value.find(
    g => getGaugeOptionLabel(g) === selectedLabel
  );
  if (gauge) {
    const { w, h } = getDefaultLayoutSize(gauge);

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
    dropdownKey.value++;
  }
};

const removeGauge = (id: string) => {
  const modified = localLayout.value.filter(l => l.i !== id);
  emit('update:layout', modified);
};

const getGaugeOptionLabel = (gauge: GaugeItem) => gauge.label;
const getGauge = (id: string) => allGauges.value.find(g => g.id === id);
const getGaugeLabel = (id: string) => {
  const gauge = getGauge(id);
  if (gauge) return gauge.label;
  if (id.startsWith('schedule:'))
    return `График ${id.replace('schedule:', '')}`;
  return '';
};
const getGaugeVal = (id: string) => getGauge(id)?.value || 0;
const getGaugeRange = (id: string) => getGauge(id)?.range || 100;
const getGaugeIsChart = (id: string) => getGauge(id)?.isChart || false;
const getGaugeUnit = (id: string) => getGauge(id)?.unit || '';
const getGaugeMinWidth = (id: string) =>
  getGaugeIsChart(id) ? CHART_MIN_WIDTH : GAUGE_MIN_WIDTH;
const getGaugeMinHeight = (id: string) =>
  getGaugeIsChart(id) ? CHART_MIN_HEIGHT : GAUGE_MIN_HEIGHT;
const getDefaultLayoutSize = (gauge: { isChart?: boolean }) => ({
  w: gauge.isChart ? CHART_DEFAULT_WIDTH : GAUGE_DEFAULT_WIDTH,
  h: gauge.isChart ? CHART_DEFAULT_HEIGHT : GAUGE_DEFAULT_HEIGHT
});
const removeUnavailableWidgets = (layout: LayoutItem[]) =>
  layout.filter(item => allGauges.value.some(gauge => gauge.id === item.i));
const normalizeLayout = (layout: LayoutItem[]) =>
  layout.map(item => ({
    ...item,
    w: Math.max(item.w, getGaugeMinWidth(item.i)),
    h: Math.max(item.h, getGaugeMinHeight(item.i))
  }));

const makeGaugeDs = (value: number, range: number) => ({
  value,
  series: [
    { from: -range, to: 0, color: '#f87171' },
    { from: 0, to: range, color: '#4ade80' }
  ]
});

const makeGaugeCfg = (unit: string) => ({
  userOptions: { show: false },
  style: {
    chart: {
      color: '#CCCCCC',
      animation: { use: true, speed: 1, acceleration: 1 },
      layout: {
        markers: { color: '#CCCCCC', fontSizeRatio: 1.2 },
        pointer: {
          stroke: '#2A2A2A',
          circle: { color: '#6A6A6A' }
        }
      },
      legend: {
        show: true,
        fontSize: 76,
        bold: true,
        suffix: unit ? ` ${unit}` : '',
        roundingValue: 1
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
const defaultStackSeries = [0];

const scheduleTypeColors: Record<ScheduleType, string> = {
  linear: '#6366f1',
  step: '#0f766e'
};

const getScheduleUnit = (type: ScheduleType) => {
  if (type === 'step') return '';
  return 'лин.';
};

const getScheduleRuntimeValue = (schedule: ISchedule) => {
  if (!schedule.variableId) return null;

  const value = variableValues.value[schedule.variableId];
  return Number.isFinite(value) ? value : null;
};

const toFiniteNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null;

  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : null;
};

const getScheduleBounds = (schedule?: ISchedule) => {
  if (!schedule?.variable) return null;

  const min = toFiniteNumber(schedule.variable.minValue);
  const max = toFiniteNumber(schedule.variable.maxValue);

  if (min === null && max === null) return null;

  const resolvedMin = min ?? max ?? 0;
  const resolvedMax = max ?? min ?? 0;

  return {
    min: Math.min(resolvedMin, resolvedMax),
    max: Math.max(resolvedMin, resolvedMax)
  };
};

const getSchedulePoints = (schedule?: ISchedule) => {
  const points = schedule?.data?.points;
  if (!Array.isArray(points)) return [];

  return points.filter(
    point =>
      Array.isArray(point) &&
      point.length >= 2 &&
      Number.isFinite(Number(point[0])) &&
      Number.isFinite(Number(point[1]))
  ) as Array<[number, number]>;
};

const getScheduleGaugeValue = (schedule: ISchedule) => {
  const runtimeValue = getScheduleRuntimeValue(schedule);
  if (runtimeValue !== null) return runtimeValue;

  const points = getSchedulePoints(schedule);
  if (!points.length) return 0;
  return Number(points[points.length - 1][1]);
};

const getScheduleGaugeRange = (schedule: ISchedule) => {
  const points = getSchedulePoints(schedule);
  const runtimeValue = getScheduleRuntimeValue(schedule);
  const bounds = getScheduleBounds(schedule);
  const configuredBounds = [
    bounds?.min,
    bounds?.max,
    runtimeValue
  ].filter((value): value is number => Number.isFinite(value));

  if (!points.length && !configuredBounds.length) return 100;

  return Math.max(
    1,
    ...points.map(point => Math.abs(Number(point[1]))),
    ...configuredBounds.map(value => Math.abs(value))
  );
};

const makeStepPoints = (points: Array<[number, number]>) => {
  if (points.length <= 1) return points;

  const stepPoints: Array<[number, number]> = [points[0]];
  for (let index = 1; index < points.length; index++) {
    const [x, y] = points[index];
    stepPoints.push([x, points[index - 1][1]], [x, y]);
  }

  return stepPoints;
};

const getChartPoints = (id: string) => {
  const schedule = getGauge(id)?.schedule;
  const runtimeSamples = schedule ? chartSamples.value[schedule.id] ?? [] : [];
  if (runtimeSamples.length) {
    return runtimeSamples.map(
      (sample, index) => [index, sample.value] as [number, number]
    );
  }

  const points = getSchedulePoints(schedule);
  const rawPoints = points.length
    ? points
    : defaultStackSeries.map(
        (value, index) => [index, value] as [number, number]
      );

  return schedule?.type === 'step' ? makeStepPoints(rawPoints) : rawPoints;
};

const getChartSeries = (id: string) => {
  return getChartPoints(id).map(point => Number(point[1]));
};

const getChartLabels = (id: string) => {
  const schedule = getGauge(id)?.schedule;
  const runtimeSamples = schedule ? chartSamples.value[schedule.id] ?? [] : [];
  if (runtimeSamples.length) return runtimeSamples.map(sample => sample.label);

  return getChartPoints(id).map(point => String(point[0]));
};

const getChartScale = (id: string) => {
  const schedule = getGauge(id)?.schedule;
  const bounds = getScheduleBounds(schedule);
  const seriesValues = getChartSeries(id).filter(Number.isFinite);
  const values = [
    ...seriesValues,
    bounds?.min,
    bounds?.max,
    0
  ].filter((value): value is number => Number.isFinite(value));
  if (!values.length) return { min: 0, max: 1 };

  const min = Math.min(...values);
  const max = Math.max(...values);
  const hasVariableBounds = Boolean(bounds);
  const padding =
    min === max ? 1 : hasVariableBounds ? 0 : Math.max((max - min) * 0.15, 1);

  return {
    min: Math.floor(min - padding),
    max: Math.ceil(max + padding)
  };
};

const makeStackDs = (id: string) => {
  const gauge = getGauge(id);
  const schedule = gauge?.schedule;

  return [
    {
      name: gauge?.label || 'График',
      series: getChartSeries(id),
      color: schedule ? scheduleTypeColors[schedule.type] : '#6366f1'
    }
  ];
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const makeStackCfg = (id: string): any => ({
  userOptions: { show: false },
  responsive: true,
  style: {
    chart: {
      color: '#1f2937',
      backgroundColor: '#ffffff',
      padding: {
        top: 10,
        right: 14,
        bottom: 16,
        left: 48
      },
      zoom: { show: false },
      lines: {
        strokeWidth: 3,
        dot: {
          radius: 4
        },
        dataLabels: {
          show: false,
          fontSize: 18,
          bold: true,
          color: '#1f2937',
          suffix: ' бар/сек.',
          rounding: 1,
          hideEmptyValues: false
        }
      },
      grid: {
        scale: {
          ticks: 5,
          scaleMin: getChartScale(id).min,
          scaleMax: getChartScale(id).max
        },
        x: {
          showAxis: true,
          showHorizontalLines: true,
          linesColor: '#e2e8f0',
          axisColor: '#94a3b8',
          axisName: {
            show: true,
            text: 'с',
            fontSize: 14,
            color: '#475569',
            bold: true,
            offsetY: 6
          },
          timeLabels: {
            show: true,
            values: getChartLabels(id),
            fontSize: 14,
            color: '#475569',
            bold: true,
            rotation: 0,
            autoRotate: {
              enable: false
            },
            showOnlyFirstAndLast: true
          }
        },
        y: {
          showAxis: true,
          showVerticalLines: true,
          linesColor: '#e2e8f0',
          axisColor: '#94a3b8',
          axisName: {
            show: true,
            text: 'бар/сек.',
            fontSize: 14,
            color: '#475569',
            bold: true,
            offsetX: 14
          },
          axisLabels: {
            show: true,
            fontSize: 18,
            color: '#475569',
            bold: true,
            rounding: 1,
            formatter: ({ value }: { value: number }) => value.toFixed(1)
          }
        }
      },
      tooltip: {
        show: true,
        showValue: true,
        roundingValue: 1
      }
    }
  },
  customPalette: [
    getGauge(id)?.schedule
      ? scheduleTypeColors[getGauge(id)?.schedule?.type ?? 'linear']
      : '#6366f1'
  ],
  useCssAnimation: true,
  table: { show: false },
  legend: { show: false }
});

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const loadSchedules = async () => {
  try {
    const schedules = await schedulesApi.fetchSchedules();
    schedulesStore.setSchedules(schedules);
    dropdownKey.value++;
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось загрузить графики'),
      'e'
    );
  }
};

const getActiveVariableIds = () => {
  return Array.from(
    new Set(
      localLayout.value
        .map(item => getGauge(item.i)?.schedule?.variableId)
        .filter((variableId): variableId is number =>
          Number.isFinite(variableId)
        )
    )
  );
};

const getCurrentTimeLabel = () => {
  return new Date().toLocaleTimeString('ru-RU', {
    minute: '2-digit',
    second: '2-digit'
  });
};

const appendChartSample = (scheduleId: number, sample: ChartSample) => {
  const currentSamples = chartSamples.value[scheduleId] ?? [];
  chartSamples.value = {
    ...chartSamples.value,
    [scheduleId]: [...currentSamples, sample].slice(-MAX_CHART_POINTS)
  };
};

const handleVariableValues = (values: VariableValueEvent[]) => {
  const nextVariableValues = { ...variableValues.value };
  const timeLabel = getCurrentTimeLabel();

  values.forEach(item => {
    nextVariableValues[item.variableId] = item.value;

    schedulesStore.allSchedules
      .filter(schedule => schedule.variableId === item.variableId)
      .forEach(schedule =>
        appendChartSample(schedule.id, {
          label: timeLabel,
          value: item.value
        })
      );
  });

  variableValues.value = nextVariableValues;
};

const connectVariablesSocket = () => {
  if (variablesSocket) return;

  variablesSocket = createVariablesSocket();
  variablesSocket.on('variables:values', handleVariableValues);
  variablesSocket.on('variables:error', error => {
    console.error('[SensorDashboard] variables socket error', error);
  });
  variablesSocket.connect();
};

const subscribeToActiveVariables = () => {
  const variableIds = getActiveVariableIds();
  if (!variableIds.length) {
    variablesSocket?.emit('variables:unsubscribe');
    return;
  }

  connectVariablesSocket();
  variablesSocket?.emit('variables:subscribe', {
    variableIds,
    intervalMs: STREAM_INTERVAL_MS
  });
};

const disconnectVariablesSocket = () => {
  if (!variablesSocket) return;

  variablesSocket.emit('variables:unsubscribe');
  variablesSocket.off('variables:values', handleVariableValues);
  variablesSocket.disconnect();
  variablesSocket = null;
};

onMounted(loadSchedules);

watch(
  () => getActiveVariableIds().join(','),
  () => subscribeToActiveVariables(),
  { immediate: true }
);

onBeforeUnmount(disconnectVariablesSocket);
</script>

<style scoped>
/* ══════════════════════════ ROOT ════════════════════════════════════════════ */
.sensor-dashboard {
  --sensor-grid-offset-x: 8px;
  flex: 1;
  min-width: 0;
  width: stretch;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

@media (max-width: 1050px) {
  .sensor-dashboard {
    width: 100%;
    flex-basis: 100%;
  }
}

/* ══════════════════════════ GAUGE GRID DRAGGABLE ════════════════════════════ */
.sensor-dashboard__tool {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 8px;
}

.sensor-dashboard__dropdown {
  --width: 250px;
  width: 250px;
}

.sensor-dashboard__dropdown :deep(.select-list-yui-kit__list) {
  max-height: 250px;
  overflow-y: auto;
}

.sensor-dashboard__empty {
  padding: 24px;
  text-align: center;
  color: #94a3b8;
  font-size: 13px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px dashed #cbd5e1;
  margin-bottom: 12px;
}

.sensor-dashboard__grid {
  min-height: 100px;
  margin-left: calc(var(--sensor-grid-offset-x) * -1);
}

.sensor-dashboard__grid :deep(.vgl-layout) {
  min-height: 100px;
}

.sensor-dashboard__wrapper {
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

.sensor-dashboard__wrapper--chart {
  background: var(--white, #fff);
}

.sensor-dashboard__wrapper:hover {
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
}

.sensor-dashboard__gauge {
  display: flex;
  flex-direction: column;
  flex: 1; /* take remaining height under header */
  min-height: 0;
}

.sensor-dashboard__gauge--chart {
  overflow: hidden;
}

.sensor-dashboard__header {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 34px;
  padding: 6px 10px;
  cursor: grab;
  background: white;
}

.sensor-dashboard__header:active {
  cursor: grabbing;
}

.sensor-dashboard__wrapper--chart .sensor-dashboard__header {
  color: #1f2937;
  border-bottom: 1px solid #f1f5f9;
}

.sensor-dashboard__title {
  flex: 1;
  min-width: 0;
  display: block;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.2;
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.sensor-dashboard__drag-icon,
.sensor-dashboard__remove {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  color: #64748b;
  background: transparent;
  border: none;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition:
    opacity 0.15s ease,
    visibility 0.15s ease;
}

.sensor-dashboard__wrapper:hover .sensor-dashboard__drag-icon,
.sensor-dashboard__wrapper:hover .sensor-dashboard__remove,
.sensor-dashboard__wrapper:focus-within .sensor-dashboard__drag-icon,
.sensor-dashboard__wrapper:focus-within .sensor-dashboard__remove {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.sensor-dashboard__drag-icon {
  cursor: grab;
}

.sensor-dashboard__drag-icon:active {
  cursor: grabbing;
}

.sensor-dashboard__remove {
  cursor: pointer;
  margin-left: -4px;
}

.sensor-dashboard__remove:hover {
  color: #ef4444;
}

.sensor-dashboard__gauge-inner {
  flex: 1;
  min-height: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* ══════════════════════════ CHART ═══════════════════════════════════════════ */
.sensor-dashboard__chart-inner {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 0 2px 2px;
  box-sizing: border-box;
}

.sensor-dashboard__chart-body {
  flex: 1;
  min-height: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  padding: 2px;
}

.sensor-dashboard__chart-body :deep(svg) {
  overflow: visible;
}

/* Hide auxiliary vue-data-ui controls below charts */
.sensor-dashboard__chart-body :deep(details),
.sensor-dashboard__chart-body :deep(.vue-data-ui-table-data),
.sensor-dashboard__chart-body :deep([class*='vue-ui-accordion']),
.sensor-dashboard__chart-body :deep([class*='vue-data-ui-legend']),
.sensor-dashboard__chart-body :deep([class*='legend']) {
  display: none !important;
}

/* Hide zoom slider */
.sensor-dashboard__chart-body :deep([class*='vue-ui-zoom']),
.sensor-dashboard__chart-body :deep([class*='zoom-bar']) {
  display: none !important;
}

/* ══════════════════════════ RESPONSIVE ══════════════════════════════════════ */
@media (max-width: 1300px) {
  .sensor-dashboard__gauge {
    flex-basis: calc(50% - 3px);
  }
}

@media (max-width: 1050px) {
  .sensor-dashboard__gauge {
    flex-basis: calc(33.33% - 4px);
  }
}

@media (max-width: 640px) {
  .sensor-dashboard__gauge {
    flex-basis: calc(50% - 3px);
  }
}
</style>
