import { expect, test } from 'bun:test';
import { formatProcessValue } from '../src/utils/format-process-value.ts';

test.each([
  [0, '0'],
  [-0, '0'],
  [5, '5'],
  [4.4, '4.4'],
  [Math.fround(4.4), '4.4'],
  [Math.fround(4.2), '4.2'],
  [Math.fround(4.399), '4.399'],
  [1.001, '1.001'],
  [4.39999, '4.399'],
  [-4.3999, '-4.399'],
  [-0.0000999, '0'],
  [Number.NaN, '-'],
  [Number.POSITIVE_INFINITY, '-']
])('выводит %s максимум с тремя знаками после точки', (input, formatted) => {
  expect(formatProcessValue(input)).toBe(formatted);
});
