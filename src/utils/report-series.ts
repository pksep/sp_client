import type { TimelinePoint } from '@/api/reports-timeline';

export interface ReadingPoint {
  at: number;
  value: number | null;
  previous: number | null;
  connected: boolean;
}

export interface DisplayReadingPoint extends ReadingPoint {
  previous: number;
  value: number;
}

export function resolveReadingPoints(
  points: readonly ReadingPoint[],
  initialValue: number
): DisplayReadingPoint[] {
  let lastValue = initialValue;

  return points.map((point): DisplayReadingPoint => {
    const previous = point.previous ?? lastValue;
    lastValue = point.value ?? previous;

    return { ...point, previous, value: lastValue };
  });
}

export function readingChanges(
  points: readonly ReadingPoint[],
  initial: number | null,
  format: (value: number) => string
): DisplayReadingPoint[] {
  const changes: DisplayReadingPoint[] = [];
  let last = initial;

  for (const point of points) {
    const previous = point.previous ?? last;
    const value = point.value;

    if (
      previous !== null &&
      value !== null &&
      previous !== value &&
      format(previous) !== format(value)
    ) {
      changes.push({ ...point, previous, value });
    }
    last = value ?? previous;
  }

  return changes;
}

export function groupReadingPoints(
  points: readonly TimelinePoint[]
): Map<number, ReadingPoint[]> {
  const groups = new Map<number, ReadingPoint[]>();
  for (const item of points) {
    const at = Date.parse(item.at);
    if (!Number.isFinite(at)) continue;

    let group = groups.get(item.variableId);
    if (!group) {
      group = [];
      groups.set(item.variableId, group);
    }
    group.push({
      at,
      value: item.value,
      previous: item.previous,
      connected: item.connected
    });
  }
  for (const group of groups.values()) group.sort((a, b) => a.at - b.at);

  return groups;
}

export interface SeriesShape {
  path: string;
  min: number | null;
  max: number | null;
}

export function seriesShape(
  points: readonly ReadingPoint[],
  width: number,
  height: number
): SeriesShape {
  let min = Infinity;
  let max = -Infinity;
  for (const p of points) {
    for (const value of [p.value, p.previous]) {
      if (value === null) continue;
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
  }
  if (!Number.isFinite(min)) return { path: '', min: null, max: null };

  const start = points[0].at;
  const end = points[points.length - 1].at;
  const x = (at: number): number =>
    end === start
      ? width / 2
      : Math.round(3 + ((at - start) / (end - start)) * (width - 6));
  const y = (val: number): number =>
    max === min
      ? height / 2
      : Math.round(3 + ((max - val) / (max - min)) * (height - 6));
  const commands: string[] = [];
  let last: ReadingPoint | undefined;
  let lastX: number | undefined;
  let lastY: number | undefined;
  for (const p of points) {
    if (p.value === null) {
      last = undefined;
      continue;
    }
    const px = x(p.at);
    const py = y(p.value);
    if (
      !last ||
      !p.connected ||
      (p.previous !== null && p.previous !== last.value)
    ) {
      const before = p.previous === null ? py : y(p.previous);
      commands.push('M' + px + ' ' + before + 'v0');
      if (py !== before) commands.push('V' + py);
    } else if (px !== lastX || py !== lastY) {
      commands.push('H' + px);
      if (py !== lastY) commands.push('V' + py);
    }
    last = p;
    lastX = px;
    lastY = py;
  }

  return { path: commands.join(' '), min, max };
}

export function periodTrendPath(
  points: readonly ReadingPoint[],
  from: number,
  to: number,
  before: number | null,
  after: number | null
): string {
  const first = points[0];
  const last = points[points.length - 1];
  const bounded = [...points];
  if (!first || first.at > from) {
    bounded.unshift({ at: from, previous: null, value: before, connected: false });
    if (first && before !== null && (first.previous ?? first.value) === before)
      bounded[1] = { ...first, connected: true };
  }
  if (!last || last.at < to) {
    bounded.push({ at: to, previous: null, value: after, connected: after !== null && (last ? last.value : before) === after });
  }

  return seriesShape(bounded, 100, 24).path;
}

const reportDateTime = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit'
});

export function sampleTime(at: number): string {
  return reportDateTime.format(at);
}
