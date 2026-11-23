export const flagStateLabels = ['Не сработал', 'Сработал'];

export const getFlagStateLabel = (value: number | null | undefined): string =>
  flagStateLabels[value ?? -1] ?? 'Состояние не задано';
