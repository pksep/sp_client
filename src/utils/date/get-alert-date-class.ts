/**
 * Возвращает класс для оповещения о просрочке если текущая дата больше сравниваемой
 * @param currentDate
 * @param comparableDate
 * @returns
 */
const getAlertDateClass = (
  currentDate?: string | Date,
  comparableDate?: string | Date
): string => {
  if (currentDate && comparableDate) {
    const current = new Date(currentDate).getTime();
    const comparable = new Date(comparableDate).getTime();
    return current > comparable ? 'color_red' : '';
  }
  return '';
};

export default getAlertDateClass;
