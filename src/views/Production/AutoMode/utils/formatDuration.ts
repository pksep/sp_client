export const formatDuration = (
  seconds: number,
  style: 'long' | 'compact' = 'long'
): string => {
  const totalTenths = Number.isFinite(seconds)
    ? Math.max(0, Math.round(seconds * 10))
    : 0;
  const minutes = Math.floor(totalTenths / 600);
  const secondTenths = totalTenths % 600;
  const minuteLabel = String(minutes).padStart(2, '0');
  const secondLabel = (secondTenths / 10).toFixed(1).padStart(4, '0');

  return style === 'compact'
    ? `${minuteLabel}:${secondLabel}`
    : `${minuteLabel} мин ${secondLabel} сек`;
};
