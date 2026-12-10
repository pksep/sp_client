import type { EChartsOption } from 'echarts';
import { use } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import { GridComponent, TooltipComponent } from 'echarts/components';

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent]);

const historyClock = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit'
});

const formatAxisSeconds = (seconds: number): string => {
  if (Math.abs(seconds) < 1) return seconds.toFixed(3);
  if (Math.abs(seconds) < 10) return seconds.toFixed(2);

  return seconds.toFixed(1);
};

export const formatChartValue = (value: number): string => {
  if (!Number.isFinite(value)) return '-';

  return Number.isInteger(value) ? String(value) : value.toFixed(2);
};

interface SensorLineOptions {
  name: string;
  color: string;
  points: Array<[number, number | '-']>;
  scale: { min: number; max: number };
  unit: string;
  historical?: boolean;
}

export function sensorLineOption({
  name,
  color,
  points,
  scale,
  unit,
  historical
}: SensorLineOptions): EChartsOption {
  return {
    // При шаге 10 мс анимация создала бы непрерывную перерисовку и лишнюю
    // нагрузку на панель оператора.
    animation: false,
    grid: { top: 14, right: 16, bottom: 30, left: 54 },
    tooltip: {
      trigger: 'axis' as const,
      valueFormatter: value => {
        const measuredValue = Array.isArray(value) ? value[1] : value;
        const formattedValue = formatChartValue(Number(measuredValue));

        return unit ? `${formattedValue} ${unit}` : formattedValue;
      }
    },
    xAxis: {
      type: historical ? 'time' : 'value',
      name: historical ? 'Время' : 'с',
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
        hideOverlap: true,
        formatter: (value: number) =>
          historical ? historyClock.format(value) : formatAxisSeconds(value)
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
        name,
        step: historical ? 'end' : false,
        connectNulls: false,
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
}
