import type { EChartsOption, LineSeriesOption } from 'echarts';
import type { TimelineOverview, TimelineWindow } from '@/api/reports-timeline';
import {
  ARCHIVE_READING_MAX_AGE_MS,
  replayTimeline
} from './timeline-readings';

type Point = [number, number | null];

export function reportChartOption(
  from: number,
  to: number,
  cursor: number,
  formatTime: (time: number) => string,
  series: LineSeriesOption[]
): EChartsOption {
  return {
    animation: false,
    grid: { top: 14, right: 20, bottom: 28, left: 46 },
    tooltip: { trigger: 'axis', confine: true, renderMode: 'richText' },
    xAxis: {
      type: 'time',
      min: from,
      max: to,
      splitNumber: 5,
      axisTick: { show: false },
      axisLabel: { formatter: formatTime, hideOverlap: true },
      axisLine: { lineStyle: { color: '#94a3b8' } },
      splitLine: { show: true, lineStyle: { color: '#e2e8f0' } },
      axisPointer: {
        show: true,
        value: cursor,
        status: 'show',
        snap: false,
        label: { show: false }
      }
    },
    yAxis: [
      {
        type: 'value',
        scale: true,
        splitNumber: 3,
        splitLine: { lineStyle: { color: '#e2e8f0' } }
      },
      { type: 'value', min: 0, max: 1, show: false }
    ],
    series
  };
}

function stepSeries(
  name: string,
  data: Point[],
  color: string
): LineSeriesOption {
  return {
    name,
    type: 'line',
    step: 'end',
    showSymbol: false,
    connectNulls: false,
    lineStyle: { width: 2, color },
    itemStyle: { color },
    data
  };
}

export function overviewSeries(
  overview: TimelineOverview | null,
  from: number,
  until: number
): LineSeriesOption[] {
  if (!overview || until <= from) return [];

  const buckets = new Map(overview.buckets.map(item => [item.bucket, item]));
  const changes: Point[] = [];
  const actions: Point[] = [];
  for (
    let time = from, index = 0;
    time < until;
    time += overview.bucketMs, index++
  ) {
    const bucket = buckets.get(index);
    changes.push([time, bucket?.variables ?? 0]);
    actions.push([time, bucket?.actions ?? 0]);
  }
  changes.push([until, changes[changes.length - 1][1]]);
  actions.push([until, actions[actions.length - 1][1]]);

  const boundaries = new Map<number, number>([[from, 0]]);
  for (const session of overview.sessions) {
    const start = Math.max(Date.parse(session.startedAt), from);
    const end = session.endedAt ? Date.parse(session.endedAt) : Infinity;
    if (start >= until || end <= start) continue;

    boundaries.set(start, (boundaries.get(start) ?? 0) + 1);
    if (end <= until) boundaries.set(end, (boundaries.get(end) ?? 0) - 1);
  }

  const sessions: Point[] = [];
  let count = 0;
  for (const [time, delta] of [...boundaries].sort(([a], [b]) => a - b)) {
    count += delta;
    sessions.push([time, count]);
  }
  sessions.push([until, count]);

  return [
    stepSeries('Изменения переменных', changes, '#6366f1'),
    stepSeries('Действия', actions, '#b45309'),
    stepSeries('Сеансы', sessions, '#0f766e')
  ];
}

export function readingSeries(
  window: TimelineWindow,
  id: number,
  name: string,
  from: number,
  until: number
): LineSeriesOption {
  const singleVariable: TimelineWindow = {
    ...window,
    variables: window.variables.filter(variable => variable.id === id),
    frames: window.frames.map(frame => ({
      ...frame,
      changes: frame.changes.filter(change => change.id === id)
    })),
    legacySamples: window.legacySamples.filter(
      sample => sample.variableId === id
    )
  };
  const times = new Set<number>([from, until]);

  function addReadingBoundaries(recordedAt: string, maxAge: number): void {
    const time = Date.parse(recordedAt);
    const expires = time + maxAge + 1;
    // Если показание пропало, линия заканчивается на последнем известном значении.
    for (const boundary of [time - 1, time, expires - 1, expires]) {
      if (from <= boundary && boundary <= until) times.add(boundary);
    }
  }

  for (const frame of singleVariable.frames) {
    addReadingBoundaries(frame.recordedAt, window.maxReadingAgeMs);
  }
  for (const sample of singleVariable.legacySamples) {
    addReadingBoundaries(sample.recordedAt, ARCHIVE_READING_MAX_AGE_MS);
  }

  const points: Point[] =
    until < from
      ? []
      : [...times]
          .sort((a, b) => a - b)
          .map(time => [
            time,
            replayTimeline(singleVariable, time)[0]?.value ?? null
          ]);

  return {
    ...stepSeries(name, points, '#6366f1'),
    showSymbol: true,
    symbol: 'circle',
    symbolSize: 3
  };
}

export function markerSeries(
  name: string,
  times: number[],
  verticalPosition: number,
  color: string
): LineSeriesOption {
  return {
    name,
    type: 'line',
    yAxisIndex: 1,
    data: times.map(time => [time, verticalPosition]),
    symbol: 'circle',
    symbolSize: 6,
    lineStyle: { opacity: 0 },
    itemStyle: { color },
    tooltip: { valueFormatter: (): string => name }
  };
}
