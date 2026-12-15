/** Только для вывода. Порог и показания для сравнения остаются исходными. */
export function formatProcessValue(value: number): string {
  if (!Number.isFinite(value)) return '-';
  if (Number.isInteger(value)) return String(value);

  // Например, контроллер возвращает 4.2 как 4.199999809265137.
  const short = Number(value.toFixed(3));
  if (short === value || Math.fround(short) === value) return String(short);

  return String(Math.trunc(value * 1000) / 1000);
}
