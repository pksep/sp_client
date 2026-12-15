import { formatProcessValue } from '../../utils/format-process-value';

export interface GaugeReading {
  value: number;
  stale: boolean;
}

// Пакет содержит только успешно прочитанные переменные.
// Последний замер нужен прибору, но не должен попадать в историю повторно.
export function updateGaugeReadings(
  previous: Record<number, GaugeReading>,
  variableIds: readonly number[],
  packet: Record<number, number>
): Record<number, GaugeReading> {
  const next: Record<number, GaugeReading> = {};

  for (const id of variableIds) {
    const value = packet[id];
    const last = previous[id];

    if (Number.isFinite(value)) {
      next[id] = { value, stale: false };
    } else if (last) {
      next[id] = last.stale ? last : { ...last, stale: true };
    }
  }

  return next;
}

// Таблица показывает начало каждого изменения, график получает все замеры.
export function distinctChartRows<T extends { value: number }>(
  samples: readonly T[]
): T[] {
  let previous: string | undefined;

  return samples.filter(sample => {
    const display = formatChartValue(sample.value);
    const changed = display !== previous;
    previous = display;

    return changed;
  });
}

export function formatChartValue(value: number): string {
  if (value !== 0 && Math.abs(value) < 0.001) {
    return String(Number(value.toPrecision(3)));
  }

  return formatProcessValue(value);
}
