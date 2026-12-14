import type { ICycle, CycleTest } from '@/stores/interfaces/cycle';

export function orderVisibleCycles(
  catalogue: ICycle[],
  visible: ICycle[]
): ICycle[] | null {
  const ids = new Set(visible.map(item => item.id));
  if (ids.size !== visible.length || visible.some(item => item.isArchived))
    return null;

  let index = 0;
  const next = catalogue.map(item =>
    ids.has(item.id) && !item.isArchived ? visible[index++] : item
  );

  return index === visible.length &&
    next.some((item, i) => item.id !== catalogue[i].id)
    ? next
    : null;
}

export function testProgress(tests: CycleTest[]): string {
  const count = tests.filter(test => test.passed).length;

  if (!tests.length) return 'Нет активных тестов';
  if (!count) return `Тесты не пройдены · 0 из ${tests.length}`;
  if (count === tests.length)
    return `Тесты пройдены · ${count} из ${tests.length}`;

  return `Пройдено ${count} из ${tests.length}`;
}
