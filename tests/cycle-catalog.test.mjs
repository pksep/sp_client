import { expect, test } from 'bun:test';
import { testProgress, orderVisibleCycles } from '../src/utils/cycle-catalog.ts';
import { readingChanges } from '../src/utils/report-series.ts';

test('при сортировке поиска скрытые и неактивные строки остаются на месте', () => {
  const rows = [{ id: 1 }, { id: 2, isArchived: true }, { id: 3 }, { id: 4 }];
  expect(orderVisibleCycles(rows, [rows[3], rows[0]]).map(row => row.id)).toEqual([4, 2, 3, 1]);
  expect(orderVisibleCycles(rows, [rows[0], rows[3]])).toBeNull();
  expect(orderVisibleCycles(rows, [rows[1], rows[0]])).toBeNull();
});

test('прогресс учитывает фактически завершённые тесты', () => {
  const yes = { passed: true };
  const no = { passed: false };
  expect(testProgress([])).toBe('Нет активных тестов');
  expect(testProgress([no])).toBe('Тесты не пройдены · 0 из 1');
  expect(testProgress([yes, no])).toBe('Пройдено 1 из 2');
  expect(testProgress([yes, yes])).toBe('Тесты пройдены · 2 из 2');
});

test('в окне графика видны обе границы импульса, повторные замеры исключены', () => {
  const points = [0, 0, null, 1, 1, 0, 0.00000001].map((value, at) => ({
    at, previous: null, value, connected: true
  }));
  expect(readingChanges(points, null, number => number.toFixed(6)).map(row => [
    row.previous, row.value
  ])).toEqual([[0, 1], [1, 0]]);
  expect(readingChanges(points.slice(3, 4), null, String)).toEqual([]);
  expect(readingChanges(points.slice(3, 4), 0, String)).toHaveLength(1);
});
