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
        drag-ignore-from=".sensor-dashboard__interactive"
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
            'sensor-dashboard__wrapper--chart': getGaugeHasReadings(g.i)
          }"
        >
          <!-- Permanent Visible Header: Drag handle, Title & Remove btn -->
          <div class="sensor-dashboard__header">
            <div class="sensor-dashboard__title" :title="getGaugeLabel(g.i)">
              {{ getGaugeLabel(g.i) }}
            </div>
            <div
              v-if="getGaugeHasReadings(g.i)"
              class="sensor-dashboard__interval sensor-dashboard__interactive"
              @mousedown.stop
              @touchstart.stop
            >
              <select
                :id="`chart-interval-${g.i}`"
                aria-label="Интервал измерений"
                class="sensor-dashboard__interval-select sensor-dashboard__interactive"
                :value="getChartSamplingInterval(g.i)"
                @change="onSamplingIntervalChange(g.i, $event)"
              >
                <option
                  v-for="intervalMs in CHART_SAMPLING_INTERVALS"
                  :key="intervalMs"
                  :value="intervalMs"
                >
                  {{ getSamplingIntervalLabel(intervalMs) }}
                </option>
              </select>
            </div>
            <div class="sensor-dashboard__drag-icon">
              <YIcon height="18" name="move" width="18" />
            </div>
            <button
              class="sensor-dashboard__remove sensor-dashboard__interactive"
              type="button"
              @click.stop="removeGauge(g.i)"
            >
              <YIcon height="24" name="delete-small" width="24" />
            </button>
          </div>

          <div
            class="sensor-dashboard__gauge"
            :class="{
              'sensor-dashboard__gauge--chart': getGaugeHasReadings(g.i)
            }"
          >
            <div class="sensor-dashboard__chart-inner">
              <div class="sensor-dashboard__chart-body">
                <VChart
                  class="sensor-dashboard__echart"
                  autoresize
                  :option="
                    getGaugeIsChart(g.i)
                      ? makeLineOption(g.i)
                      : makeGaugeOption(
                          getGaugeVal(g.i),
                          getGaugeRange(g.i),
                          getGaugeUnit(g.i)
                        )
                  "
                />
              </div>
              <div
                class="sensor-dashboard__reading sensor-dashboard__interactive"
                role="table"
                @mousedown.stop
                @touchstart.stop
              >
                <div class="sensor-dashboard__reading-header" role="row">
                  <div
                    class="sensor-dashboard__reading-cell sensor-dashboard__reading-cell--heading"
                    role="columnheader"
                  >
                    Время
                  </div>
                  <div
                    class="sensor-dashboard__reading-cell sensor-dashboard__reading-cell--heading"
                    role="columnheader"
                  >
                    {{ getChartValueHeading(g.i) }}
                  </div>
                </div>
                <div
                  :ref="element => setChartReadingElement(g.i, element)"
                  class="sensor-dashboard__reading-rows"
                  role="rowgroup"
                  @scroll="onChartReadingScroll(g.i, $event)"
                >
                  <div
                    v-if="getChartReadingTotalHeight(g.i) === 0"
                    class="sensor-dashboard__reading-empty"
                  >
                    Нет данных
                  </div>
                  <div
                    v-else
                    class="sensor-dashboard__reading-spacer"
                    :style="{
                      height: `${getChartReadingTotalHeight(g.i)}px`
                    }"
                  >
                    <div
                      class="sensor-dashboard__reading-window"
                      :style="{
                        transform: `translateY(${getChartReadingWindowOffset(g.i)}px)`
                      }"
                    >
                      <div
                        v-for="row in getVisibleChartReadingRows(g.i)"
                        :key="row.key"
                        class="sensor-dashboard__reading-row"
                        role="row"
                      >
                        <div class="sensor-dashboard__reading-cell" role="cell">
                          {{ formatChartSampleTime(row.sample) }}
                        </div>
                        <div class="sensor-dashboard__reading-cell" role="cell">
                          {{ formatChartValue(row.sample.value) }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </GridItem>
    </GridLayout>
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  watch
} from 'vue';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { GaugeChart, LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { GridLayout, GridItem } from 'grid-layout-plus';
import type { EChartsOption } from 'echarts';

use([CanvasRenderer, GaugeChart, LineChart, GridComponent, TooltipComponent]);
import type { Socket } from 'socket.io-client';
import useSchedulesApi from '@/api/schedules';
import {
  createVariablesSocket,
  type VariableValueEvent
} from '@/api/variables-socket';
import { useSchedulesStore } from '@/stores/schedules';
import type { CycleStatus } from '@/stores/interfaces/cycle';
import type { ISchedule, ScheduleType } from '@/stores/interfaces/schedule';
import { getVariableUnitLabel } from '@/stores/interfaces/variable';
import { showMessage } from '@/utils';

export interface LayoutItem {
  x: number;
  y: number;
  w: number;
  h: number;
  i: string;
}

const props = withDefaults(
  defineProps<{
    layout: LayoutItem[];
    recordingKey?: number | string | null;
    recordingStatus?: CycleStatus;
    showLiveGaugeValuesOutsideRecording?: boolean;
  }>(),
  {
    recordingKey: null,
    recordingStatus: 'running',
    showLiveGaugeValuesOutsideRecording: false
  }
);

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
  elapsedMs: number;
  value: number;
}

interface ChartSampleBuffer {
  samples: ChartSample[];
  start: number;
}

interface ChartReadingRow {
  key: string;
  sample: ChartSample;
}

interface ChartReadingWindowBounds {
  start: number;
  end: number;
}

type ChartSamplingInterval = 100 | 1000 | 10000;

const CHART_SAMPLING_INTERVALS: ChartSamplingInterval[] = [100, 1000, 10000];

const CHART_SAMPLING_INTERVAL_LABELS: Record<ChartSamplingInterval, string> = {
  100: '100 мс',
  1000: '1 сек',
  10000: '10 сек'
};

const schedulesApi = useSchedulesApi();
const schedulesStore = useSchedulesStore();
// Грид-лейаут держим в локальном ref. НЕЛЬЗЯ биндить v-model:layout на computed,
// который пересоздаёт массив при каждом ре-рендере: значения датчиков стримятся
// по сокету раз в секунду, и свежий массив, прилетающий в GridLayout, сбрасывал
// бы текущий ресайз обратно к размеру из props.layout. Синхронизируем с
// родителем только при реальном изменении состава/координат/размеров (watch ниже).
const localLayout = ref<LayoutItem[]>([]);

const dropdownKey = ref(0);
const CHART_DEFAULT_WIDTH = 6;
const CHART_DEFAULT_HEIGHT = 5;
const CHART_MIN_WIDTH = 6;
const CHART_MIN_HEIGHT = 4;
const GAUGE_DEFAULT_WIDTH = 4;
const GAUGE_DEFAULT_HEIGHT = 4;
const GAUGE_MIN_WIDTH = 3;
const GAUGE_MIN_HEIGHT = 3;
const DEFAULT_CHART_SAMPLING_INTERVAL_MS: ChartSamplingInterval = 100;
const CHART_VISIBLE_WINDOW_MS = 60000;
const CHART_RENDER_INTERVAL_MS = 200;
const CHART_READING_ROW_HEIGHT_PX = 24;
const CHART_READING_BOTTOM_TOLERANCE_PX = 2;
const CHART_READING_OVERSCAN_ROWS = 4;
const DEFAULT_CHART_READING_VIEWPORT_HEIGHT_PX = 240;
const CHART_INTERVALS_STORAGE_KEY = 'sensor-dashboard-chart-intervals-v1';
const supportedScheduleTypes: ScheduleType[] = ['linear', 'step'];
const variableValues = ref<Record<number, number>>({});
const chartSamples = ref<Record<number, ChartSample[]>>({});
const chartReadingScrollTops = ref<Record<string, number>>({});
const chartReadingViewportHeights = ref<Record<string, number>>({});
const chartSamplingIntervals = ref<Record<number, ChartSamplingInterval>>({});
const chartSampleBuffers = new Map<number, ChartSampleBuffer>();
const chartReadingElements = new Map<string, HTMLElement>();
const chartReadingFollowLatest = new Map<string, boolean>();
const nextChartSampleAtMs = new Map<number, number>();
let chartRenderTimer: ReturnType<typeof setTimeout> | null = null;
let pendingVariableValues: Record<number, number> | null = null;
let completedRecordingElapsedMs = 0;
let recordingSegmentStartedAtMs: number | null = null;
let variablesSocket: Socket | null = null;

const scheduleGauges = computed<GaugeItem[]>(() =>
  schedulesStore.allSchedules
    .filter(schedule => supportedScheduleTypes.includes(schedule.type))
    .map(schedule => ({
      id: `schedule:${schedule.id}`,
      label: schedule.name,
      value: getScheduleGaugeValue(schedule),
      range: getScheduleGaugeRange(schedule),
      unit: getScheduleUnit(schedule),
      isChart: schedule.type === 'linear',
      schedule
    }))
);

const allGauges = computed<GaugeItem[]>(() => [...scheduleGauges.value]);

const availableGauges = computed<GaugeItem[]>(() => {
  const used = localLayout.value.map(l => l.i);
  return allGauges.value.filter(g => !used.includes(g.id));
});

const dropdownOptions = computed<string[]>(() => {
  return [
    'Добавить график',
    ...availableGauges.value.map(g => getGaugeOptionLabel(g))
  ];
});

const onDropdownChange = (selectedLabel: string): void => {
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

const removeGauge = (id: string): void => {
  const modified = localLayout.value.filter(l => l.i !== id);
  emit('update:layout', modified);
};

const getGaugeOptionLabel = (gauge: GaugeItem): string => gauge.label;
const getGauge = (id: string): GaugeItem | undefined =>
  allGauges.value.find(gauge => gauge.id === id);
const getGaugeLabel = (id: string): string => {
  const gauge = getGauge(id);
  if (gauge) return gauge.label;
  if (id.startsWith('schedule:'))
    return `График ${id.replace('schedule:', '')}`;
  return '';
};
const getGaugeVal = (id: string): number => getGauge(id)?.value || 0;
const getGaugeRange = (id: string): number => getGauge(id)?.range || 100;
const getGaugeIsChart = (id: string): boolean => getGauge(id)?.isChart || false;
const getGaugeHasReadings = (id: string): boolean =>
  Boolean(getGauge(id)?.schedule);
const getGaugeUnit = (id: string): string => getGauge(id)?.unit || '';
const getGaugeMinWidth = (id: string): number =>
  getGaugeHasReadings(id) ? CHART_MIN_WIDTH : GAUGE_MIN_WIDTH;
const getGaugeMinHeight = (id: string): number =>
  getGaugeHasReadings(id) ? CHART_MIN_HEIGHT : GAUGE_MIN_HEIGHT;
const getDefaultLayoutSize = (
  gauge: Pick<GaugeItem, 'schedule'>
): { w: number; h: number } => ({
  w: gauge.schedule ? CHART_DEFAULT_WIDTH : GAUGE_DEFAULT_WIDTH,
  h: gauge.schedule ? CHART_DEFAULT_HEIGHT : GAUGE_DEFAULT_HEIGHT
});
const removeUnavailableWidgets = (layout: LayoutItem[]): LayoutItem[] =>
  layout.filter(item => allGauges.value.some(gauge => gauge.id === item.i));
const normalizeLayout = (layout: LayoutItem[]): LayoutItem[] =>
  layout.map(item => ({
    ...item,
    w: Math.max(item.w, getGaugeMinWidth(item.i)),
    h: Math.max(item.h, getGaugeMinHeight(item.i))
  }));

const roundOneDecimal = (value: number): number => Math.round(value * 10) / 10;

const formatGaugeValue = (value: number): string => {
  if (!Number.isFinite(value)) return '0';

  const roundedValue = Math.round((value + Number.EPSILON) * 1000) / 1000;
  return String(Object.is(roundedValue, -0) ? 0 : roundedValue);
};

const makeGaugeOption = (
  value: number,
  range: number,
  unit: string
): EChartsOption => ({
  // Анимация выключена: данные обновляются раз/сек, и при включённой анимации
  // график анимируется непрерывно (60fps) — это и грузило CPU до ~70%.
  animation: false,
  series: [
    {
      type: 'gauge',
      min: -range,
      max: range,
      splitNumber: 2,
      radius: '92%',
      center: ['50%', '56%'],
      progress: { show: false },
      axisLine: {
        lineStyle: {
          width: 12,
          color: [
            [0.5, '#f87171'],
            [1, '#4ade80']
          ] as Array<[number, string]>
        }
      },
      axisTick: {
        splitNumber: 5,
        lineStyle: { color: '#CCCCCC', width: 1 }
      },
      splitLine: {
        length: 12,
        lineStyle: { color: '#CCCCCC', width: 2 }
      },
      axisLabel: {
        distance: 14,
        color: '#9CA3AF',
        fontSize: 10,
        formatter: (tick: number) => String(roundOneDecimal(tick))
      },
      pointer: {
        length: '62%',
        width: 5,
        itemStyle: { color: '#2A2A2A' }
      },
      anchor: {
        show: true,
        size: 14,
        itemStyle: { color: '#6A6A6A' }
      },
      title: { show: false },
      detail: {
        valueAnimation: false,
        offsetCenter: [0, '74%'],
        color: '#374151',
        fontSize: 22,
        fontWeight: 'bold' as const,
        formatter: (current: number) =>
          `${formatGaugeValue(current)}${unit ? ` ${unit}` : ''}`
      },
      data: [{ value }]
    }
  ]
});

const scheduleTypeColors: Record<ScheduleType, string> = {
  linear: '#6366f1',
  step: '#0f766e'
};

const getScheduleUnit = (schedule: ISchedule): string =>
  getVariableUnitLabel(schedule.variable?.unit);

const getScheduleRuntimeValue = (schedule: ISchedule): number | null => {
  if (!schedule.variableId) return null;

  const value = variableValues.value[schedule.variableId];
  return Number.isFinite(value) ? value : null;
};

const toFiniteNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null;

  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : null;
};

const getScheduleBounds = (
  schedule?: ISchedule
): { min: number; max: number } | null => {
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

const getSchedulePoints = (schedule?: ISchedule): Array<[number, number]> => {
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

const getScheduleGaugeValue = (schedule: ISchedule): number => {
  const runtimeValue = getScheduleRuntimeValue(schedule);
  if (runtimeValue !== null) return runtimeValue;

  const points = getSchedulePoints(schedule);
  if (!points.length) return 0;
  return Number(points[points.length - 1][1]);
};

const getScheduleGaugeRange = (schedule: ISchedule): number => {
  const points = getSchedulePoints(schedule);
  const runtimeValue = getScheduleRuntimeValue(schedule);
  const bounds = getScheduleBounds(schedule);
  const configuredBounds = [bounds?.min, bounds?.max, runtimeValue].filter(
    (value): value is number => Number.isFinite(value)
  );

  if (!points.length && !configuredBounds.length) return 100;

  return Math.max(
    1,
    ...points.map(point => Math.abs(Number(point[1]))),
    ...configuredBounds.map(value => Math.abs(value))
  );
};

const getChartPoints = (id: string): Array<[number, number]> => {
  const schedule = getGauge(id)?.schedule;
  const runtimeSamples = schedule ? chartSamples.value[schedule.id] ?? [] : [];
  if (runtimeSamples.length) {
    return runtimeSamples.map(sample => [
      sample.elapsedMs / 1000,
      sample.value
    ]);
  }

  return [];
};

const getChartSeries = (id: string): number[] => {
  return getChartPoints(id).map(point => Number(point[1]));
};

const getChartScale = (id: string): { min: number; max: number } => {
  const schedule = getGauge(id)?.schedule;
  const bounds = getScheduleBounds(schedule);
  const seriesValues = getChartSeries(id).filter(Number.isFinite);
  const values = [...seriesValues, bounds?.min, bounds?.max, 0].filter(
    (value): value is number => Number.isFinite(value)
  );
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

const formatAxisSeconds = (seconds: number): string => {
  if (Math.abs(seconds) < 1) return seconds.toFixed(3);
  if (Math.abs(seconds) < 10) return seconds.toFixed(2);

  return seconds.toFixed(1);
};

const formatChartValue = (value: number): string => {
  if (!Number.isFinite(value)) return '—';

  return Number.isInteger(value) ? String(value) : value.toFixed(2);
};

const makeLineOption = (id: string): EChartsOption => {
  const gauge = getGauge(id);
  const schedule = gauge?.schedule;
  const color = schedule ? scheduleTypeColors[schedule.type] : '#6366f1';
  const points = getChartPoints(id);
  const scale = getChartScale(id);
  const unit = gauge?.unit || '';

  return {
    // При шаге 10 мс анимация создала бы непрерывную перерисовку и лишнюю
    // нагрузку на панель оператора.
    animation: false,
    grid: { top: 14, right: 16, bottom: 30, left: 54 },
    tooltip: {
      trigger: 'axis' as const,
      valueFormatter: (value: number | string | Array<number | string>) => {
        const measuredValue = Array.isArray(value) ? value[1] : value;
        const formattedValue = formatChartValue(Number(measuredValue));

        return unit ? `${formattedValue} ${unit}` : formattedValue;
      }
    },
    xAxis: {
      type: 'value' as const,
      name: 'с',
      nameLocation: 'middle' as const,
      nameGap: 20,
      nameTextStyle: {
        color: '#475569',
        fontWeight: 'bold' as const,
        fontSize: 13
      },
      axisLine: { lineStyle: { color: '#94a3b8' } },
      axisTick: { show: false },
      axisLabel: {
        color: '#475569',
        fontWeight: 'bold' as const,
        fontSize: 12,
        formatter: (value: number) => formatAxisSeconds(value)
      },
      splitLine: { show: true, lineStyle: { color: '#e2e8f0' } }
    },
    yAxis: {
      type: 'value' as const,
      min: scale.min,
      max: scale.max,
      name: unit,
      nameTextStyle: {
        color: '#475569',
        fontWeight: 'bold' as const,
        fontSize: 13,
        align: 'left' as const
      },
      axisLine: { show: true, lineStyle: { color: '#94a3b8' } },
      axisLabel: {
        color: '#475569',
        fontWeight: 'bold' as const,
        fontSize: 12,
        formatter: (value: number) => value.toFixed(1)
      },
      splitLine: { lineStyle: { color: '#e2e8f0' } }
    },
    series: [
      {
        name: gauge?.label || 'График',
        type: 'line' as const,
        data: points,
        showSymbol: points.length <= 100,
        symbol: 'circle',
        symbolSize: 6,
        smooth: false,
        lineStyle: { width: 3, color },
        itemStyle: { color }
      }
    ]
  };
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const loadSchedules = async (): Promise<void> => {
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

const isChartSamplingInterval = (
  value: unknown
): value is ChartSamplingInterval =>
  typeof value === 'number' &&
  CHART_SAMPLING_INTERVALS.includes(value as ChartSamplingInterval);

const loadChartSamplingIntervals = (): void => {
  const savedIntervals = localStorage.getItem(CHART_INTERVALS_STORAGE_KEY);
  if (!savedIntervals) return;

  try {
    const parsedIntervals: unknown = JSON.parse(savedIntervals);
    if (
      !parsedIntervals ||
      typeof parsedIntervals !== 'object' ||
      Array.isArray(parsedIntervals)
    ) {
      return;
    }

    const validIntervals = Object.entries(parsedIntervals).reduce<
      Record<number, ChartSamplingInterval>
    >((result, [scheduleId, intervalMs]) => {
      const numericScheduleId = Number(scheduleId);
      if (
        Number.isInteger(numericScheduleId) &&
        isChartSamplingInterval(intervalMs)
      ) {
        result[numericScheduleId] = intervalMs;
      }

      return result;
    }, {});

    chartSamplingIntervals.value = validIntervals;
  } catch {
    chartSamplingIntervals.value = {};
  }
};

const persistChartSamplingIntervals = (): void => {
  localStorage.setItem(
    CHART_INTERVALS_STORAGE_KEY,
    JSON.stringify(chartSamplingIntervals.value)
  );
};

const getChartSamplingInterval = (id: string): ChartSamplingInterval => {
  const scheduleId = getGauge(id)?.schedule?.id;
  if (!scheduleId) return DEFAULT_CHART_SAMPLING_INTERVAL_MS;

  return (
    chartSamplingIntervals.value[scheduleId] ??
    DEFAULT_CHART_SAMPLING_INTERVAL_MS
  );
};

const getSamplingIntervalLabel = (intervalMs: ChartSamplingInterval): string =>
  CHART_SAMPLING_INTERVAL_LABELS[intervalMs];

const onSamplingIntervalChange = (id: string, event: Event): void => {
  const scheduleId = getGauge(id)?.schedule?.id;
  const target = event.target;
  if (!scheduleId || !(target instanceof HTMLSelectElement)) return;

  const intervalMs = Number(target.value);
  if (!isChartSamplingInterval(intervalMs)) return;

  chartSamplingIntervals.value = {
    ...chartSamplingIntervals.value,
    [scheduleId]: intervalMs
  };
  nextChartSampleAtMs.delete(scheduleId);
  persistChartSamplingIntervals();
};

const getChartSamples = (id: string): ChartSample[] => {
  const scheduleId = getGauge(id)?.schedule?.id;
  if (!scheduleId) return [];

  return chartSamples.value[scheduleId] ?? [];
};

const getChartValueHeading = (id: string): string => {
  const variableName = getGauge(id)?.schedule?.variable?.name ?? 'Значение';
  const unit = getGaugeUnit(id);
  return unit ? `${variableName}, ${unit}` : variableName;
};

const formatChartSampleTime = (sample: ChartSample): string =>
  `${(sample.elapsedMs / 1000).toFixed(3)} с`;

const updateChartReadingPosition = (id: string, element: HTMLElement): void => {
  const distanceToBottom =
    element.scrollHeight - element.scrollTop - element.clientHeight;

  chartReadingFollowLatest.set(
    id,
    distanceToBottom <= CHART_READING_BOTTOM_TOLERANCE_PX
  );

  if (chartReadingScrollTops.value[id] !== element.scrollTop) {
    chartReadingScrollTops.value = {
      ...chartReadingScrollTops.value,
      [id]: element.scrollTop
    };
  }

  if (chartReadingViewportHeights.value[id] !== element.clientHeight) {
    chartReadingViewportHeights.value = {
      ...chartReadingViewportHeights.value,
      [id]: element.clientHeight
    };
  }
};

const setChartReadingElement = (id: string, element: unknown): void => {
  if (!(element instanceof HTMLElement)) {
    chartReadingElements.delete(id);
    return;
  }

  if (chartReadingElements.get(id) === element) return;

  chartReadingElements.set(id, element);
  if (chartReadingFollowLatest.get(id) === false) return;

  element.scrollTop = element.scrollHeight;
  updateChartReadingPosition(id, element);
};

const onChartReadingScroll = (id: string, event: Event): void => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  updateChartReadingPosition(id, target);
};

const getChartReadingWindowBounds = (id: string): ChartReadingWindowBounds => {
  const samples = getChartSamples(id);
  const scrollTop = chartReadingScrollTops.value[id] ?? 0;
  const viewportHeight =
    chartReadingViewportHeights.value[id] ??
    DEFAULT_CHART_READING_VIEWPORT_HEIGHT_PX;
  const visibleRowCount = Math.ceil(
    viewportHeight / CHART_READING_ROW_HEIGHT_PX
  );
  const firstVisibleRow = Math.min(
    Math.floor(scrollTop / CHART_READING_ROW_HEIGHT_PX),
    Math.max(0, samples.length - visibleRowCount)
  );
  const start = Math.max(0, firstVisibleRow - CHART_READING_OVERSCAN_ROWS);
  const end = Math.min(
    samples.length,
    firstVisibleRow + visibleRowCount + CHART_READING_OVERSCAN_ROWS
  );

  return { start, end };
};

const getChartReadingTotalHeight = (id: string): number =>
  getChartSamples(id).length * CHART_READING_ROW_HEIGHT_PX;

const getChartReadingWindowOffset = (id: string): number =>
  getChartReadingWindowBounds(id).start * CHART_READING_ROW_HEIGHT_PX;

const getVisibleChartReadingRows = (id: string): ChartReadingRow[] => {
  const samples = getChartSamples(id);
  const { start, end } = getChartReadingWindowBounds(id);

  return Array.from({ length: end - start }, (_, offset) => {
    const sampleIndex = start + offset;
    const sample = samples[sampleIndex];

    return {
      key: String(sample.elapsedMs),
      sample
    };
  });
};

const getActiveVariableIds = (): number[] => {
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

const getActiveGaugeVariableIds = (): number[] => {
  return Array.from(
    new Set(
      localLayout.value
        .map(item => getGauge(item.i)?.schedule)
        .filter(schedule => schedule?.type === 'step')
        .map(schedule => schedule?.variableId)
        .filter((variableId): variableId is number =>
          Number.isFinite(variableId)
        )
    )
  );
};

const getActiveChartSchedules = (): ISchedule[] => {
  return localLayout.value
    .map(item => getGauge(item.i)?.schedule)
    .filter(
      (schedule): schedule is ISchedule =>
        Boolean(schedule) && Number.isFinite(schedule.variableId)
    );
};

const getScheduleSamplingInterval = (
  scheduleId: number
): ChartSamplingInterval =>
  chartSamplingIntervals.value[scheduleId] ??
  DEFAULT_CHART_SAMPLING_INTERVAL_MS;

const getActiveStreamIntervalMs = (): number => {
  const intervals = localLayout.value
    .map(item => getGauge(item.i))
    .filter(gauge => Number.isFinite(gauge?.schedule?.variableId))
    .flatMap(gauge =>
      gauge?.schedule ? [getScheduleSamplingInterval(gauge.schedule.id)] : []
    );

  return intervals.length
    ? Math.min(...intervals)
    : DEFAULT_CHART_SAMPLING_INTERVAL_MS;
};

const getRecordingElapsedMs = (): number => {
  if (recordingSegmentStartedAtMs === null) {
    return completedRecordingElapsedMs;
  }

  return (
    completedRecordingElapsedMs +
    Math.max(0, performance.now() - recordingSegmentStartedAtMs)
  );
};

const resetChartReadingPositions = (): void => {
  chartReadingScrollTops.value = {};
  chartReadingFollowLatest.clear();
};

const startNewRecording = (): void => {
  clearChartRenderTimer();
  chartSampleBuffers.clear();
  chartSamples.value = {};
  resetChartReadingPositions();
  nextChartSampleAtMs.clear();
  completedRecordingElapsedMs = 0;
  recordingSegmentStartedAtMs = performance.now();
};

const resumeRecording = (): void => {
  if (recordingSegmentStartedAtMs !== null) return;

  recordingSegmentStartedAtMs = performance.now();
};

const stopRecording = (): number => {
  completedRecordingElapsedMs = getRecordingElapsedMs();
  recordingSegmentStartedAtMs = null;

  return completedRecordingElapsedMs;
};

const resetRecording = (): void => {
  clearChartRenderTimer();
  chartSampleBuffers.clear();
  chartSamples.value = {};
  resetChartReadingPositions();
  nextChartSampleAtMs.clear();
  completedRecordingElapsedMs = 0;
  recordingSegmentStartedAtMs = null;
};

const appendChartSample = (scheduleId: number, sample: ChartSample): void => {
  const buffer = chartSampleBuffers.get(scheduleId) ?? {
    samples: [],
    start: 0
  };
  const previousSample = buffer.samples.at(-1);
  const intervalMs = getScheduleSamplingInterval(scheduleId);
  const maxPoints = Math.max(
    2,
    Math.ceil(CHART_VISIBLE_WINDOW_MS / intervalMs) + 1
  );

  if (previousSample && sample.elapsedMs <= previousSample.elapsedMs) {
    buffer.samples[buffer.samples.length - 1] = sample;
  } else {
    buffer.samples.push(sample);
  }

  buffer.start = Math.max(buffer.start, buffer.samples.length - maxPoints);
  if (buffer.start >= maxPoints) {
    buffer.samples.splice(0, buffer.start);
    buffer.start = 0;
  }

  chartSampleBuffers.set(scheduleId, buffer);
  scheduleChartRender();
};

const clearChartRenderTimer = (): void => {
  if (chartRenderTimer !== null) clearTimeout(chartRenderTimer);
  chartRenderTimer = null;
  pendingVariableValues = null;
};

const flushChartRender = (): void => {
  if (chartRenderTimer !== null) clearTimeout(chartRenderTimer);
  chartRenderTimer = null;

  chartSamples.value = Object.fromEntries(
    Array.from(chartSampleBuffers, ([scheduleId, buffer]) => [
      scheduleId,
      buffer.samples.slice(buffer.start)
    ])
  );

  void nextTick(() => {
    chartReadingElements.forEach((element, id) => {
      if (chartReadingFollowLatest.get(id) === false) return;

      element.scrollTop = element.scrollHeight;
      updateChartReadingPosition(id, element);
    });
  });

  if (pendingVariableValues) {
    variableValues.value = pendingVariableValues;
    pendingVariableValues = null;
  }
};

const scheduleChartRender = (): void => {
  if (chartRenderTimer !== null) return;

  chartRenderTimer = setTimeout(flushChartRender, CHART_RENDER_INTERVAL_MS);
};

const getChartSampleValue = (
  schedule: ISchedule,
  observedValue: number,
  elapsedMs: number
): number => {
  const isDemoLine =
    schedule.type === 'linear' &&
    schedule.name.startsWith('Демо 60 сек') &&
    schedule.variable?.name.startsWith('Демо:');
  if (!isDemoLine) return observedValue;

  const previousSample = chartSampleBuffers.get(schedule.id)?.samples.at(-1);
  if (!previousSample) return observedValue;

  const intervalMs = Math.max(0, elapsedMs - previousSample.elapsedMs);
  const transition = 1 - Math.exp(-intervalMs / 700);

  return (
    previousSample.value + (observedValue - previousSample.value) * transition
  );
};

const appendCurrentValuesAt = (elapsedMs: number): void => {
  getActiveChartSchedules().forEach(schedule => {
    if (!schedule.variableId) return;

    const value = (pendingVariableValues ?? variableValues.value)[
      schedule.variableId
    ];
    if (!Number.isFinite(value)) return;

    appendChartSample(schedule.id, {
      elapsedMs,
      value: getChartSampleValue(schedule, value, elapsedMs)
    });
    nextChartSampleAtMs.set(
      schedule.id,
      elapsedMs + getScheduleSamplingInterval(schedule.id)
    );
  });
};

const handleVariableValues = (values: VariableValueEvent[]): void => {
  if (props.recordingStatus !== 'running') {
    if (!props.showLiveGaugeValuesOutsideRecording) return;

    const gaugeVariableIds = new Set(getActiveGaugeVariableIds());
    const nextGaugeValues = pendingVariableValues ?? {
      ...variableValues.value
    };
    let hasGaugeValues = false;

    values.forEach(item => {
      if (!gaugeVariableIds.has(item.variableId)) return;

      nextGaugeValues[item.variableId] = item.value;
      hasGaugeValues = true;
    });

    if (hasGaugeValues) {
      pendingVariableValues = nextGaugeValues;
      scheduleChartRender();
    }
    return;
  }

  const nextVariableValues = pendingVariableValues ?? {
    ...variableValues.value
  };
  const elapsedMs = getRecordingElapsedMs();
  const schedulesByVariableId = new Map<number, ISchedule[]>();

  getActiveChartSchedules().forEach(schedule => {
    if (!schedule.variableId) return;

    const schedules = schedulesByVariableId.get(schedule.variableId) ?? [];
    schedules.push(schedule);
    schedulesByVariableId.set(schedule.variableId, schedules);
  });

  values.forEach(item => {
    nextVariableValues[item.variableId] = item.value;

    const schedules = schedulesByVariableId.get(item.variableId) ?? [];
    schedules.forEach(schedule => {
      const nextSampleAtMs = nextChartSampleAtMs.get(schedule.id) ?? 0;
      if (elapsedMs + 0.5 < nextSampleAtMs) return;

      appendChartSample(schedule.id, {
        elapsedMs,
        value: getChartSampleValue(schedule, item.value, elapsedMs)
      });
      nextChartSampleAtMs.set(
        schedule.id,
        elapsedMs + getScheduleSamplingInterval(schedule.id)
      );
    });
  });

  pendingVariableValues = nextVariableValues;
  scheduleChartRender();
};

const connectVariablesSocket = (): void => {
  if (variablesSocket) return;

  variablesSocket = createVariablesSocket();
  variablesSocket.on('variables:values', handleVariableValues);
  variablesSocket.on('variables:error', (error: unknown) => {
    console.error('[SensorDashboard] variables socket error', error);
  });
  variablesSocket.connect();
};

const getSubscribedVariableIds = (): number[] => {
  if (props.recordingStatus === 'running') return getActiveVariableIds();
  if (props.showLiveGaugeValuesOutsideRecording)
    return getActiveGaugeVariableIds();

  return [];
};

const getSubscriptionIntervalMs = (): number => {
  if (props.recordingStatus === 'running') return getActiveStreamIntervalMs();

  return DEFAULT_CHART_SAMPLING_INTERVAL_MS;
};

const subscribeToActiveVariables = (): void => {
  const variableIds = getSubscribedVariableIds();
  if (!variableIds.length) {
    variablesSocket?.emit('variables:unsubscribe');
    return;
  }

  connectVariablesSocket();
  variablesSocket?.emit('variables:subscribe', {
    variableIds,
    intervalMs: getSubscriptionIntervalMs()
  });
};

const disconnectVariablesSocket = (): void => {
  if (!variablesSocket) return;

  variablesSocket.emit('variables:unsubscribe');
  variablesSocket.off('variables:values', handleVariableValues);
  variablesSocket.disconnect();
  variablesSocket = null;
};

const isSameLayout = (a: LayoutItem[], b: LayoutItem[]): boolean =>
  a.length === b.length &&
  a.every(
    (item, index) =>
      item.i === b[index].i &&
      item.x === b[index].x &&
      item.y === b[index].y &&
      item.w === b[index].w &&
      item.h === b[index].h
  );

// Родитель → грид: обновляем локальный лейаут ТОЛЬКО когда реально изменился
// состав/координаты/размеры. Ре-рендеры от стриминга значений не трогают сетку.
watch(
  () => normalizeLayout(removeUnavailableWidgets(props.layout)),
  next => {
    if (!isSameLayout(next, localLayout.value)) localLayout.value = next;
  },
  { deep: true, immediate: true }
);

// Грид → родитель: пользователь перетащил/сменил размер — отдаём наверх.
watch(
  localLayout,
  next => {
    const normalized = normalizeLayout(removeUnavailableWidgets(next));
    const fromProps = normalizeLayout(removeUnavailableWidgets(props.layout));
    if (!isSameLayout(normalized, fromProps)) emit('update:layout', normalized);
  },
  { deep: true }
);

watch(
  () => [props.recordingStatus, props.recordingKey] as const,
  ([recordingStatus, recordingKey], previousState) => {
    const previousStatus = previousState?.[0];
    const previousKey = previousState?.[1];
    const recordingKeyChanged =
      previousState !== undefined && recordingKey !== previousKey;

    if (previousStatus === 'running' && recordingStatus !== 'running') {
      appendCurrentValuesAt(stopRecording());
      flushChartRender();
    }

    if (recordingKeyChanged) resetRecording();

    if (recordingStatus !== 'running') return;

    if (previousStatus === 'paused' && !recordingKeyChanged) {
      resumeRecording();
      return;
    }

    if (previousStatus !== 'running' || recordingKeyChanged) {
      startNewRecording();
    }
  },
  { immediate: true }
);

onMounted((): void => {
  loadChartSamplingIntervals();
  void loadSchedules();
});

watch(
  () =>
    [
      props.recordingStatus,
      props.showLiveGaugeValuesOutsideRecording,
      getSubscribedVariableIds().join(','),
      getSubscriptionIntervalMs()
    ].join('|'),
  () => subscribeToActiveVariables(),
  { immediate: true }
);

onBeforeUnmount((): void => {
  clearChartRenderTimer();
  disconnectVariablesSocket();
});
</script>

<style scoped>
/* ══════════════════════════ ROOT ════════════════════════════════════════════ */
.sensor-dashboard {
  --sensor-grid-offset-x: 8px;
  flex: 1;
  min-width: 0;
  min-height: 0;
  /* Растягиваемся на всю высоту контейнера (родитель — flex со
     align-items: flex-start), чтобы сетка снизу могла скроллиться, а не
     обрезаться по нижнему краю. */
  align-self: stretch;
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
  flex: 0 0 auto;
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
  /* Сетка занимает оставшуюся высоту и скроллится вертикально, когда виджеты
     растянуты ниже видимой области (вместо обрезки нижним краем контейнера). */
  flex: 1 1 auto;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  margin-left: calc(var(--sensor-grid-offset-x) * -1);
}

.sensor-dashboard__grid :deep(.vgl-layout) {
  min-height: 100px;
}

.sensor-dashboard__grid {
  --vgl-resizer-size: 20px;
  --vgl-resizer-border-color: #475569;
  --vgl-resizer-border-width: 3px;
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
  border-bottom: 1px solid #e2e8f0;
}

.sensor-dashboard__header:active {
  cursor: grabbing;
}

.sensor-dashboard__wrapper--chart .sensor-dashboard__header {
  color: #1f2937;
}

.sensor-dashboard__title {
  flex: 1;
  min-width: 0;
  display: block;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.2;
  text-align: center;
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.sensor-dashboard__interval {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
  cursor: default;
}

.sensor-dashboard__interval-select {
  width: 92px;
  min-width: 92px;
  height: 28px;
  padding: 3px 6px;
  color-scheme: light;
  color: #334155;
  font-size: 12px;
  line-height: 1.2;
  background: #fff;
  border: 1px solid #cbd5e1;
  border-radius: 5px;
  outline: none;
  cursor: pointer;
}

.sensor-dashboard__interval-select option {
  color: #334155;
  background: #fff;
}

.sensor-dashboard__interval-select:focus {
  border-color: #94a3b8;
  box-shadow: 0 0 0 2px rgb(148 163 184 / 18%);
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
  align-items: stretch;
  gap: 6px;
  min-height: 0;
  padding: 0 2px 2px;
  box-sizing: border-box;
}

.sensor-dashboard__reading {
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

.sensor-dashboard__reading-header,
.sensor-dashboard__reading-row {
  display: grid;
  grid-template-columns: minmax(56px, 40%) minmax(0, 1fr);
}

.sensor-dashboard__reading-header {
  flex: 0 0 auto;
  border-bottom: 1px solid #e2e8f0;
}

.sensor-dashboard__reading-rows {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
}

.sensor-dashboard__reading-spacer {
  position: relative;
  width: 100%;
}

.sensor-dashboard__reading-window {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
}

.sensor-dashboard__reading-row {
  height: 24px;
  border-bottom: 1px solid #e2e8f0;
  box-sizing: border-box;
}

.sensor-dashboard__reading-empty {
  padding: 12px 6px;
  color: #94a3b8;
  font-size: 11px;
  text-align: center;
}

.sensor-dashboard__reading-cell {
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

.sensor-dashboard__reading-row .sensor-dashboard__reading-cell:nth-child(2),
.sensor-dashboard__reading-header .sensor-dashboard__reading-cell:nth-child(2) {
  border-left: 1px solid #e2e8f0;
}

.sensor-dashboard__reading-cell--heading {
  min-height: 28px;
  padding: 5px 6px;
  color: #64748b;
  font-weight: 600;
  justify-content: center;
  text-align: center;
  background: #f8fafc;
}

.sensor-dashboard__chart-body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  width: auto;
  height: 100%;
  overflow: visible;
  padding: 2px;
}

/* ECharts canvas fills its grid cell */
.sensor-dashboard__echart {
  width: 100%;
  height: 100%;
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
