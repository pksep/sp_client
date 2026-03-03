/**
 * Функция для кслонения слова в зависимости от количества
 * @param {number} value
 * @param {[string, string, string]} words
 * @returns {string}
 *
 * @example
 * ```js
 * const days = 5;
 * console.debug(`${days} ${numword(days, ['день', 'дня', 'дней'])}`);
 * // → 5 дней
 * ```
 */
const numword = (value: number, words: [string, string, string]): string => {
  value = Math.abs(value) % 100;
  const num = value % 10;

  if (value > 10 && value < 20) return words[2];
  if (num > 1 && num < 5) return words[1];
  if (num === 1) return words[0];
  return words[2];
};

export default numword;
