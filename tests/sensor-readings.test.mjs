import { expect, test } from 'bun:test';
import {
  distinctChartRows,
  formatChartValue,
  updateGaugeReadings
} from '../src/components/SensorDashboard/sensor-readings.ts';

test('при пропуске сохраняется только предыдущий замер этого датчика', () => {
  const ids = [16, 17, 109];
  const initial = updateGaugeReadings({}, ids, { 16: 4.136, 17: 4.242 });

  expect(initial[109]).toBeUndefined();

  const packet = { 17: 4.382, 109: 6.166 };
  const partial = updateGaugeReadings(initial, ids, packet);

  expect(partial[16]).toEqual({ value: 4.136, stale: true });
  expect(partial[17]).toEqual({ value: 4.382, stale: false });
  expect(partial[109]).toEqual({ value: 6.166, stale: false });
  expect(packet[16]).toBeUndefined();

  const lost = updateGaugeReadings(partial, ids, {});
  const missing = updateGaugeReadings(lost, ids, {
    16: NaN, 17: Infinity, 109: null
  });

  expect(missing).toEqual(lost);
  expect(missing[16]).toEqual({ value: 4.136, stale: true });
  expect(missing[17]).toEqual({ value: 4.382, stale: true });

  const resumed = updateGaugeReadings(missing, [16, 17], { 16: 0, 17: 4.382 });

  expect(resumed[16]).toEqual({ value: 0, stale: false });
  expect(resumed[17]).toEqual({ value: 4.382, stale: false });
  expect(resumed[109]).toBeUndefined();
});

test('таблица объединяет только соседние повторы, сохраняя исходные точки графика', () => {
  const values = [5.992, 5.992, 5.9921, 0, 0, -0.0005, 5.992];
  const samples = values.map((value, i) => ({ value, elapsedMs: 13082 + 495 * i }));
  const rows = distinctChartRows(samples);

  expect(rows).toEqual([samples[0], samples[3], samples[5], samples[6]]);
  expect(samples.map(row => row.value)).toEqual(values);
});

test.each([
  [0, '0'],
  [-0, '0'],
  [0.009, '0.009'],
  [Math.fround(-0.0005), '-0.0005'],
  [0.00019598007202148438, '0.000196'],
  [Math.fround(4.4), '4.4'],
  [4.24224853515625, '4.242'],
  [NaN, '-']
])('прибор и таблица показывают %s как %s', (value, text) => {
  expect(formatChartValue(value)).toBe(text);
});
