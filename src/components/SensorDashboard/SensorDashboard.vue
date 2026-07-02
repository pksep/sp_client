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
              <VChart
                class="sensor-dashboard__echart"
                autoresize
                :option="
                  makeGaugeOption(
                    getGaugeVal(g.i),
                    getGaugeRange(g.i),
                    getGaugeUnit(g.i)
                  )
                "
              />
            </div>
            <!-- Chart -->
            <div v-else class="sensor-dashboard__chart-inner">
              <div class="sensor-dashboard__chart-body">
                <VChart
                  class="sensor-dashboard__echart"
                  autoresize
                  :option="makeLineOption(g.i)"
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
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { GaugeChart, LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { GridLayout, GridItem } from 'grid-layout-plus';

use([CanvasRenderer, GaugeChart, LineChart, GridComponent, TooltipComponent]);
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
// Грид-лейаут держим в локальном ref. НЕЛЬЗЯ биндить v-model:layout на computed,
// который пересоздаёт массив при каждом ре-рендере: значения датчиков стримятся
// по сокету раз в секунду, и свежий массив, прилетающий в GridLayout, сбрасывал
// бы текущий ресайз обратно к размеру из props.layout. Синхронизируем с
// родителем только при реальном изменении состава/координат/размеров (watch ниже).
const localLayout = ref<LayoutItem[]>([]);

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
  schedulesStore.allSchedules
    .filter(schedule => supportedScheduleTypes.includes(schedule.type))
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

const roundOneDecimal = (value: number) => Math.round(value * 10) / 10;

const makeGaugeOption = (value: number, range: number, unit: string) => ({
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
          `${roundOneDecimal(current)}${unit ? ` ${unit}` : ''}`
      },
      data: [{ value }]
    }
  ]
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

const makeLineOption = (id: string) => {
  const gauge = getGauge(id);
  const schedule = gauge?.schedule;
  const color = schedule ? scheduleTypeColors[schedule.type] : '#6366f1';
  const labels = getChartLabels(id);
  const series = getChartSeries(id);
  const scale = getChartScale(id);
  const lastIndex = labels.length - 1;

  return {
    // Без анимации: живые данные раз/сек иначе держат график в непрерывной
    // перерисовке (60fps) и грузят CPU.
    animation: false,
    grid: { top: 14, right: 16, bottom: 30, left: 54 },
    tooltip: {
      trigger: 'axis' as const,
      valueFormatter: (value: number | string) =>
        `${Number(value).toFixed(1)} бар/сек.`
    },
    xAxis: {
      type: 'category' as const,
      data: labels,
      boundaryGap: false,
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
        interval: (index: number) => index === 0 || index === lastIndex
      },
      splitLine: { show: true, lineStyle: { color: '#e2e8f0' } }
    },
    yAxis: {
      type: 'value' as const,
      min: scale.min,
      max: scale.max,
      name: 'бар/сек.',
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
        data: series,
        showSymbol: true,
        symbol: 'circle',
        symbolSize: 8,
        smooth: false,
        lineStyle: { width: 3, color },
        itemStyle: { color }
      }
    ]
  };
};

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

const isSameLayout = (a: LayoutItem[], b: LayoutItem[]) =>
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
