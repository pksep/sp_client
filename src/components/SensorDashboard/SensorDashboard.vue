<template>
  <div class="sensor-dashboard" data-testid="SensorDashboard">
    <!-- Dashboard Toolbar -->
    <div class="sensor-dashboard__tool">
      <YDropdown
        :key="'chart-' + dropdownKey"
        class="sensor-dashboard__dropdown"
        :default-option="dropdownOptions[0]"
        :options="dropdownOptions"
        @change="onDropdownChange"
      />
      <YDropdown
        v-if="variables"
        :key="'variable-' + dropdownKey"
        class="sensor-dashboard__dropdown"
        data-testid="SensorDashboard-AddVariable"
        :default-option="variableOptions[0]"
        :options="variableOptions"
        @change="onVariableChange"
      />
    </div>

    <div
      v-if="!variables && localLayout.length === 0"
      class="sensor-dashboard__empty"
    >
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
          :data-widget="g.i"
          :class="{
            'sensor-dashboard__wrapper--variable': isVariableTable(g.i),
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
              :aria-label="'Удалить «' + getGaugeLabel(g.i) + '»'"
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
              <div
                v-if="!isVariableTable(g.i)"
                class="sensor-dashboard__chart-body"
              >
                <VChart
                  class="sensor-dashboard__echart"
                  autoresize
                  :option="
                    getGaugeIsChart(g.i)
                      ? makeLineOption(g.i)
                      : makeGaugeOption(
                          getGaugeVal(g.i),
                          getGaugeRange(g.i)
                        )
                  "
                />
                <output
                  v-if="!getGaugeIsChart(g.i)"
                  class="sensor-dashboard__reading"
                  :class="{ 'sensor-dashboard__reading--stale': getGauge(g.i)?.stale }"
                  aria-live="off"
                >
                  {{ getGaugeText(g.i) }}
                  <small v-if="getGauge(g.i)?.stale">Последний замер</small>
                </output>
              </div>
              <ReadingsTable
                :label="getGaugeLabel(g.i)"
                :heading="getChartValueHeading(g.i)"
                :samples="getChartSamples(g.i)"
                :standalone="isVariableTable(g.i)"
              />
            </div>
          </div>
        </div>
      </GridItem>
    </GridLayout>
  </div>
</template>

<script setup lang="ts">
import { ref, shallowRef, computed, onBeforeUnmount, onMounted, watch } from 'vue';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { GaugeChart } from 'echarts/charts';
import {
  formatChartValue,
  updateGaugeReadings,
  type GaugeReading
} from './sensor-readings';
import { sensorLineOption } from './sensor-line-option';
import ReadingsTable, { type ChartSample } from './ReadingsTable.vue';
import { GridLayout, GridItem } from 'grid-layout-plus';
import type { EChartsOption } from 'echarts';

use([GaugeChart]);
import type { Socket } from 'socket.io-client';
import useSchedulesApi from '@/api/schedules';
import {
  createVariablesSocket,
  type VariableValueEvent
} from '@/api/variables-socket';
import { useSchedulesStore } from '@/stores/schedules';
import type { CycleStatus } from '@/stores/interfaces/cycle';
import type { ISchedule, ScheduleType } from '@/stores/interfaces/schedule';
import {
  getVariableUnitLabel,
  type IVariable
} from '@/stores/interfaces/variable';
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
    variables?: IVariable[];
    variablesLoading?: boolean;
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
  value: number | null;
  stale?: boolean;
  range: number;
  unit: string;
  isChart?: boolean;
  schedule?: ISchedule;
  variableId?: number | null;
}

interface ChartSampleBuffer {
  samples: ChartSample[];
  start: number;
}

type ChartSamplingInterval = 500 | 1000 | 10000;

const CHART_SAMPLING_INTERVALS: ChartSamplingInterval[] = [500, 1000, 10000];

const CHART_SAMPLING_INTERVAL_LABELS: Record<ChartSamplingInterval, string> = {
  500: '500 мс',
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
const DEFAULT_CHART_SAMPLING_INTERVAL_MS: ChartSamplingInterval = 500;
const CHART_VISIBLE_WINDOW_MS = 60000;
const CHART_RENDER_INTERVAL_MS = 200;
const CHART_INTERVALS_STORAGE_KEY = 'sensor-dashboard-chart-intervals-v1';
const supportedScheduleTypes: ScheduleType[] = ['linear', 'step'];
const gaugeReadings = shallowRef<Record<number, GaugeReading>>({});
const chartSamples = ref<Record<string, ChartSample[]>>({});
const chartSamplingIntervals = ref<Record<string, ChartSamplingInterval>>({});
const chartSampleBuffers = new Map<string, ChartSampleBuffer>();
const nextChartSampleAtMs = new Map<string, number>();
let chartRenderTimer: ReturnType<typeof setTimeout> | null = null;
let pendingGaugeReadings: Record<number, GaugeReading> | null = null;
let lastRecordingPacket: Record<number, number> = {};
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
      stale:
        schedule.variableId != null &&
        gaugeReadings.value[schedule.variableId]?.stale,
      range: getScheduleGaugeRange(schedule),
      unit: getScheduleUnit(schedule),
      isChart: schedule.type === 'linear',
      variableId: schedule.variableId,
      schedule
    }))
);

const isVariableTable = (id: string): boolean => id.startsWith('variable:');

const variableGauges = computed<GaugeItem[]>(() => {
  const variables = props.variables ?? [];
  const names = new Set<string>();
  const repeated = new Set<string>();

  for (const variable of variables) {
    if (names.has(variable.name)) repeated.add(variable.name);
    names.add(variable.name);
  }

  return variables.map(variable => ({
    id: 'variable:' + variable.id,
    label: repeated.has(variable.name)
      ? variable.name + ' · №' + variable.id
      : variable.name,
    variableId: variable.id,
    value: null,
    range: 0,
    unit: getVariableUnitLabel(variable.unit)
  }));
});

const gaugeIndex = computed(
  () =>
    new Map(
      [...scheduleGauges.value, ...variableGauges.value].map(item => [
        item.id,
        item
      ])
    )
);

const usedIds = computed(() => new Set(localLayout.value.map(item => item.i)));

const availableOptions = (title: string, gauges: GaugeItem[]): string[] => [
  title,
  ...gauges.filter(item => !usedIds.value.has(item.id)).map(item => item.label)
];

const dropdownOptions = computed(() =>
  availableOptions('Добавить график', scheduleGauges.value)
);
const variableOptions = computed(() =>
  availableOptions('Добавить переменную', variableGauges.value)
);

const onDropdownChange = (label: string): void => {
  if (label !== dropdownOptions.value[0]) addGauge(scheduleGauges.value, label);
};

const onVariableChange = (label: string): void => {
  if (label !== variableOptions.value[0]) addGauge(variableGauges.value, label);
};

const addGauge = (items: GaugeItem[], label: string): void => {
  const gauge = items.find(
    item => item.label === label && !usedIds.value.has(item.id)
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
  chartSampleBuffers.delete(id);
  nextChartSampleAtMs.delete(id);
  delete chartSamples.value[id];

  const modified = localLayout.value.filter(l => l.i !== id);
  emit('update:layout', modified);
};

const getGauge = (id: string): GaugeItem | undefined =>
  gaugeIndex.value.get(id);
const getGaugeLabel = (id: string): string => {
  const gauge = getGauge(id);
  if (gauge) return gauge.label;
  if (id.startsWith('schedule:'))
    return `График ${id.replace('schedule:', '')}`;
  return '';
};
const getGaugeVal = (id: string): number | null => getGauge(id)?.value ?? null;

const getGaugeText = (id: string): string => {
  const reading = getGauge(id);
  if (reading?.value == null) return '-';

  const unit = reading.unit ? ' ' + reading.unit : '';

  return formatChartValue(reading.value) + unit;
};

const getGaugeRange = (id: string): number => getGauge(id)?.range || 100;
const getGaugeIsChart = (id: string): boolean => getGauge(id)?.isChart || false;
const getGaugeHasReadings = (id: string): boolean =>
  Boolean(getGauge(id)?.schedule) || isVariableTable(id);
const getGaugeUnit = (id: string): string => getGauge(id)?.unit || '';
const getGaugeMinWidth = (id: string): number =>
  isVariableTable(id)
    ? 4
    : getGaugeHasReadings(id)
      ? CHART_MIN_WIDTH
      : GAUGE_MIN_WIDTH;
const getGaugeMinHeight = (id: string): number =>
  isVariableTable(id)
    ? 3
    : getGaugeHasReadings(id)
      ? CHART_MIN_HEIGHT
      : GAUGE_MIN_HEIGHT;
const getDefaultLayoutSize = (
  gauge: Pick<GaugeItem, 'schedule' | 'id'>
): { w: number; h: number } => ({
  w: isVariableTable(gauge.id)
    ? 5
    : gauge.schedule
      ? CHART_DEFAULT_WIDTH
      : GAUGE_DEFAULT_WIDTH,
  h: gauge.schedule ? CHART_DEFAULT_HEIGHT : GAUGE_DEFAULT_HEIGHT
});
const removeUnavailableWidgets = (layout: LayoutItem[]): LayoutItem[] =>
  layout.filter(item => gaugeIndex.value.has(item.i));
const normalizeLayout = (layout: LayoutItem[]): LayoutItem[] =>
  layout.map(item => ({
    ...item,
    w: Math.max(item.w, getGaugeMinWidth(item.i)),
    h: Math.max(item.h, getGaugeMinHeight(item.i))
  }));

const roundOneDecimal = (value: number): number => Math.round(value * 10) / 10;

const makeGaugeOption = (
  value: number | null,
  range: number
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
        show: value !== null,
        length: '62%',
        width: 5,
        itemStyle: { color: '#2A2A2A' }
      },
      anchor: {
        show: value !== null,
        size: 14,
        itemStyle: { color: '#6A6A6A' }
      },
      title: { show: false },
      detail: { show: false },
      data: value === null ? [] : [{ value }]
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

  return gaugeReadings.value[schedule.variableId]?.value ?? null;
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

const getScheduleGaugeValue = (schedule: ISchedule): number | null => {
  if (schedule.variableId != null) return getScheduleRuntimeValue(schedule);

  return toFiniteNumber(getSchedulePoints(schedule).at(-1)?.[1]);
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
  const runtimeSamples = getChartSamples(id);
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

const makeLineOption = (id: string): EChartsOption => {
  const gauge = getGauge(id);
  return sensorLineOption({
    name: gauge?.label || 'График',
    color: gauge?.schedule
      ? scheduleTypeColors[gauge.schedule.type]
      : '#6366f1',
    points: getChartPoints(id),
    scale: getChartScale(id),
    unit: gauge?.unit || ''
  });
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const schedulesLoading = ref(true);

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
  } finally {
    schedulesLoading.value = false;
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

    const validIntervals: Record<string, ChartSamplingInterval> = {};
    for (const [key, interval] of Object.entries(parsedIntervals)) {
      if (
        !isChartSamplingInterval(interval) ||
        !/^(?:variable:)?\d+$/.test(key)
      )
        continue;

      validIntervals[key] = interval;
    }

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

// Сохраняем числовые ключи существующих графиков в настройках интервалов.
const intervalKey = (id: string): string => id.replace(/^schedule:/, '');

const getChartSamplingInterval = (id: string): ChartSamplingInterval =>
  chartSamplingIntervals.value[intervalKey(id)] ??
  DEFAULT_CHART_SAMPLING_INTERVAL_MS;

const getSamplingIntervalLabel = (intervalMs: ChartSamplingInterval): string =>
  CHART_SAMPLING_INTERVAL_LABELS[intervalMs];

const onSamplingIntervalChange = (id: string, event: Event): void => {
  const target = event.target;
  if (!getGauge(id) || !(target instanceof HTMLSelectElement)) return;

  const intervalMs = Number(target.value);
  if (!isChartSamplingInterval(intervalMs)) return;

  chartSamplingIntervals.value = {
    ...chartSamplingIntervals.value,
    [intervalKey(id)]: intervalMs
  };
  nextChartSampleAtMs.delete(id);
  persistChartSamplingIntervals();
};

const getChartSamples = (id: string): ChartSample[] =>
  chartSamples.value[id] ?? [];

const getChartValueHeading = (id: string): string => {
  const variableName = getGauge(id)?.schedule?.variable?.name ?? 'Значение';
  const unit = getGaugeUnit(id);
  return unit ? `${variableName}, ${unit}` : variableName;
};

interface ReadingSource {
  id: string;
  variableId: number;
  schedule?: ISchedule;
}

const activeSources = computed<ReadingSource[]>(() =>
  localLayout.value.flatMap(item => {
    const gauge = getGauge(item.i);
    const variableId = gauge?.variableId;
    if (typeof variableId !== 'number' || !Number.isFinite(variableId))
      return [];

    return [{ id: item.i, variableId, schedule: gauge?.schedule }];
  })
);

const getActiveVariableIds = (): number[] => [
  ...new Set(activeSources.value.map(source => source.variableId))
];

const activeGaugeVariableIds = computed(() => [
  ...new Set(
    activeSources.value
      .filter(source => source.schedule?.type === 'step')
      .map(source => source.variableId)
  )
]);

const getActiveStreamIntervalMs = (): number => {
  const intervals = activeSources.value.map(source =>
    getChartSamplingInterval(source.id)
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

const startNewRecording = (): void => {
  clearChartRenderTimer();
  chartSampleBuffers.clear();
  chartSamples.value = {};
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
  nextChartSampleAtMs.clear();
  completedRecordingElapsedMs = 0;
  recordingSegmentStartedAtMs = null;
};

const appendChartSample = (id: string, sample: ChartSample): void => {
  const buffer = chartSampleBuffers.get(id) ?? {
    samples: [],
    start: 0
  };
  const previousSample = buffer.samples.at(-1);
  const intervalMs = getChartSamplingInterval(id);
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

  chartSampleBuffers.set(id, buffer);
  scheduleChartRender();
};

const clearChartRenderTimer = (): void => {
  if (chartRenderTimer !== null) clearTimeout(chartRenderTimer);
  chartRenderTimer = null;
  pendingGaugeReadings = null;
  lastRecordingPacket = {};
};

const flushChartRender = (): void => {
  if (chartRenderTimer !== null) clearTimeout(chartRenderTimer);
  chartRenderTimer = null;

  chartSamples.value = Object.fromEntries(
    Array.from(chartSampleBuffers, ([id, buffer]) => [
      id,
      buffer.samples.slice(buffer.start)
    ])
  );

  if (pendingGaugeReadings) {
    gaugeReadings.value = pendingGaugeReadings;
    pendingGaugeReadings = null;
  }
};

const scheduleChartRender = (): void => {
  if (chartRenderTimer !== null) return;

  chartRenderTimer = setTimeout(flushChartRender, CHART_RENDER_INTERVAL_MS);
};

const getChartSampleValue = (
  source: ReadingSource,
  observedValue: number,
  elapsedMs: number
): number => {
  const schedule = source.schedule;
  const isDemoLine =
    schedule?.type === 'linear' &&
    schedule.name.startsWith('Демо 60 сек') &&
    schedule.variable?.name.startsWith('Демо:');
  if (!isDemoLine) return observedValue;

  const previousSample = chartSampleBuffers.get(source.id)?.samples.at(-1);
  if (!previousSample) return observedValue;

  const intervalMs = Math.max(0, elapsedMs - previousSample.elapsedMs);
  const transition = 1 - Math.exp(-intervalMs / 700);

  return (
    previousSample.value + (observedValue - previousSample.value) * transition
  );
};

const collectReadings = (
  values: Record<number, number>,
  elapsedMs: number,
  final = false
): void => {
  const streamInterval = getActiveStreamIntervalMs();

  for (const source of activeSources.value) {
    // При мгновенной аварии в новом цикле ещё может не быть ни одного замера.
    if (final && !chartSampleBuffers.has(source.id)) continue;

    const value = values[source.variableId];
    if (!Number.isFinite(value)) continue;

    const interval = getChartSamplingInterval(source.id);
    const next = nextChartSampleAtMs.get(source.id) ?? 0;
    // Самый быстрый график получает каждый новый замер даже при неравномерной доставке.
    if (!final && interval > streamInterval && elapsedMs + 0.5 < next) continue;

    appendChartSample(source.id, {
      elapsedMs,
      value: getChartSampleValue(source, value, elapsedMs)
    });
    nextChartSampleAtMs.set(source.id, elapsedMs + interval);
  }
};

const handleVariableValues = (values: VariableValueEvent[]): void => {
  const recording = props.recordingStatus === 'running';
  if (!recording && !props.showLiveGaugeValuesOutsideRecording) return;

  const packet: Record<number, number> = {};
  for (const item of values) {
    if (Number.isFinite(item.value)) packet[item.variableId] = item.value;
  }

  if (recording) {
    lastRecordingPacket = packet;
    collectReadings(packet, getRecordingElapsedMs());
  }

  if (activeGaugeVariableIds.value.length) {
    pendingGaugeReadings = updateGaugeReadings(
      pendingGaugeReadings ?? gaugeReadings.value,
      activeGaugeVariableIds.value,
      packet
    );
    scheduleChartRender();
  }
};

const markDisconnected = (): void => handleVariableValues([]);

const connectVariablesSocket = (): void => {
  if (variablesSocket) return;

  variablesSocket = createVariablesSocket();
  variablesSocket.on('connect', subscribeToActiveVariables);
  variablesSocket.on('disconnect', markDisconnected);
  variablesSocket.on('variables:values', handleVariableValues);
  variablesSocket.on('variables:error', (error: unknown) => {
    console.error('[SensorDashboard] variables socket error', error);
  });
  variablesSocket.connect();
};

const getSubscribedVariableIds = (): number[] => {
  if (props.recordingStatus === 'running') return getActiveVariableIds();
  if (props.showLiveGaugeValuesOutsideRecording)
    return activeGaugeVariableIds.value;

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
  if (!variablesSocket?.connected) return;

  variablesSocket.emit('variables:subscribe', {
    variableIds,
    intervalMs: getSubscriptionIntervalMs()
  });
};

const disconnectVariablesSocket = (): void => {
  if (!variablesSocket) return;

  variablesSocket.emit('variables:unsubscribe');
  variablesSocket.off('connect', subscribeToActiveVariables);
  variablesSocket.off('disconnect', markDisconnected);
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

// Пока один список загружается, сетка могла сдвинуть оставшиеся блоки
// и сохранить раскладку без таблиц или графиков из второго списка.
const restoredLayout = computed((): LayoutItem[] => {
  const waiting = props.layout.some(item =>
    isVariableTable(item.i) ? props.variablesLoading : schedulesLoading.value
  );
  if (waiting) return [];

  return normalizeLayout(removeUnavailableWidgets(props.layout));
});

watch(
  restoredLayout,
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
    if (!isSameLayout(normalized, restoredLayout.value)) {
      emit('update:layout', normalized);
    }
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
      collectReadings(lastRecordingPacket, stopRecording(), true);
      flushChartRender();
    }

    if (recordingKeyChanged) {
      resetRecording();
      if (recordingKey != null) gaugeReadings.value = {};
    }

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
  flex-wrap: wrap;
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
  background: var(--blue10, #eaf4ff);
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

.sensor-dashboard__wrapper--variable {
  container-type: inline-size;
}

.sensor-dashboard__wrapper--variable .sensor-dashboard__header {
  gap: 5px;
  padding-inline: 8px;
}

.sensor-dashboard__wrapper--variable .sensor-dashboard__remove,
.sensor-dashboard__wrapper--variable .sensor-dashboard__drag-icon {
  visibility: visible;
  opacity: 1;
  pointer-events: auto;
}

@container (max-width: 325px) {
  .sensor-dashboard__wrapper--variable .sensor-dashboard__header {
    flex-wrap: wrap;
  }
  .sensor-dashboard__wrapper--variable .sensor-dashboard__title {
    flex-basis: 100%;
  }
  .sensor-dashboard__wrapper--variable .sensor-dashboard__interval {
    margin-right: auto;
  }
}

.sensor-dashboard__chart-body {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  width: auto;
  height: 100%;
  overflow: visible;
  padding: 2px;
}

.sensor-dashboard__reading {
  position: absolute;
  inset-inline: 0;
  bottom: 4%;
  text-align: center;
  font-size: 22px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
  color: #374151;
  pointer-events: none;
}

.sensor-dashboard__reading--stale {
  color: #92400e;
}

.sensor-dashboard__reading small {
  display: block;
  font-size: 12px;
  font-weight: 500;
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
