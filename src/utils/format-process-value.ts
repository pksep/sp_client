const rounded = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 3,
  useGrouping: false
});

export const readingNumbers = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 3
});

export function formatReadingValue(value: number, unit: string): string {
  const text = readingNumbers.format(value);

  return (text === '-0' ? '0' : text) + (unit === 'tons' ? ' т' : '');
}

/** Только для вывода. Порог и показания для сравнения остаются исходными. */
export function formatProcessValue(value: number): string {
  if (!Number.isFinite(value)) return '-';

  const text = rounded.format(value);

  return text === '-0' ? '0' : text;
}
