import i18n from '@/langs/config';

const getLocalDateAndTime = (
  date?: string | Date,
  hideSeconds = false,
  comma = false
): string => {
  if (!date) return '-';

  const dateObj = typeof date === 'string' ? new Date(date) : date;

  return (
    dateObj.toLocaleDateString('ru-RU') +
    (comma ? ', ' : ' ') +
    dateObj.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
      second: !hideSeconds ? '2-digit' : undefined
    })
  );
};

const getLocalTime = (date?: string | Date): string => {
  if (!date) return '';

  const dateObj = typeof date === 'string' ? new Date(date) : date;

  return dateObj.toLocaleTimeString(i18n.global.locale.value, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
};

const getLocalDate = (date?: string | Date, defaultValue = ''): string => {
  if (!date) return defaultValue;

  const dateObj = typeof date === 'string' ? new Date(date) : date;

  return dateObj.toLocaleDateString('ru-RU');
};

export { getLocalDateAndTime, getLocalTime, getLocalDate };
