import { expect, test } from 'bun:test';
import { formatProcessValue, formatReadingValue } from '../src/utils/format-process-value.ts';

test.each([
  [0, '0'],
  [-0, '0'],
  [5, '5'],
  [4.4, '4.4'],
  [Math.fround(4.4), '4.4'],
  [Math.fround(4.2), '4.2'],
  [Math.fround(4.399), '4.399'],
  [1.001, '1.001'],
  [4.39999, '4.4'],
  [-4.3999, '-4.4'],
  [-20.537369, '-20.537'],
  [-0.0005, '-0.001'],
  [-0.0000999, '0'],
  [Number.NaN, '-'],
  [Number.POSITIVE_INFINITY, '-']
])('выводит %s максимум с тремя знаками после точки', (input, formatted) => {
  expect(formatProcessValue(input)).toBe(formatted);
});

test('округляет показания одинаково в мониторинге, отчёте и печати', () => {
  expect(formatReadingValue(-20.537369, 'number')).toBe('-20,537');
  expect(formatReadingValue(1.7899, 'tons')).toBe('1,79 т');
  expect(formatReadingValue(-0.00001, 'number')).toBe('0');
  expect(formatReadingValue(0, 'flag')).toBe('0');
});
