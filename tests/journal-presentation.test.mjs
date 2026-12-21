import { expect, test } from 'bun:test';
import {
  getEventDescription,
  getEventLabel,
  getEventResult,
  getNewValue,
  getObjectLabel,
  getPreviousValue
} from '../src/utils/journal-presentation';
/** @returns {import("../src/api/journals").IProductionJournalRecord} */
const entry = (details, overrides = {}) => ({
  id: 1,
  journal: 'manual',
  userId: null,
  action:
    'Переключен тумблер ручного режима toggle-1785306855669-5c110bf307588',
  success: true,
  createdAt: '2026-11-23T08:00:00.000Z',
  details,
  ...overrides
});
test('ошибка команды сохраняет имя элемента и причину', () => {
  const record = entry({ eventType: 'manual_action', controlLabel: 'Насос', error: 'Сбой связи' }, { isEmergency: true });
  expect(getEventDescription(record)).toContain('Насос');
  expect(getEventDescription(record)).toContain('Сбой связи');
});

test('old toggle events show the panel and block names without exposing the control ID', () => {
  const record = entry({
    blockId: 4,
    controlId: 'toggle-1785306855669-5c110bf307588',
    configurationName: 'Главная панель',
    blockName: 'Управление насосом',
    controlLabel: 'Насос',
    variableId: 12,
    variableName: 'Команда насоса',
    value: 0
  });
  expect(getEventLabel(record)).toBe('Команда оператора');
  expect(getEventDescription(record)).toBe('Переключён тумблер «Насос»');
  expect(getObjectLabel(record)).toBe(
    'Панель «Главная панель» / Блок «Управление насосом»'
  );
  expect(getPreviousValue(record)).toBe('Не записано');
  expect(getNewValue(record)).toBe('0');
});
test.each([0, 12.5, false])(
  'preserves an explicitly recorded previous value %s',
  value => {
    const record = entry({
      eventType: 'variable_change',
      previousValue: value,
      newValue: 0
    });
    expect(getPreviousValue(record)).toBe(
      value === false ? 'Выключено' : String(value)
    );
  }
);
test.each([undefined, null])(
  'does not invent a missing previous value %s',
  previousValue => {
    const record = entry({
      eventType: 'variable_change',
      variableId: 12,
      previousValue,
      value: 0
    });
    expect(getPreviousValue(record)).toBe('Не записано');
  }
);
test('supports an explicit legacy oldValue, including zero', () => {
  expect(getPreviousValue(entry({ oldValue: 0, value: 1 }))).toBe('0');
});
test('shows the actual numeric transition for a toggle with custom on/off values', () => {
  const record = entry({
    eventType: 'manual_action',
    variableId: 12,
    enabled: false,
    previousValue: 2,
    newValue: 2
  });
  expect(getPreviousValue(record)).toBe('2');
  expect(getNewValue(record)).toBe('2');
});
test('does not infer the old state from the requested toggle position', () => {
  const record = entry({ eventType: 'manual_action', enabled: false });
  expect(getPreviousValue(record)).toBe('Не записано');
  expect(getNewValue(record)).toBe('Выключено');
});
test('does not replace unrelated manual events with button descriptions', () => {
  const record = entry(
    { eventType: 'manual_action', controlId: 'number-input-pressure' },
    { action: 'Включено поддержание давления' }
  );
  expect(getEventDescription(record)).toBe('Включено поддержание давления');
});
test('keeps legacy operator stops distinct from execution failures', () => {
  const record = entry(
    { eventType: 'cycle_stop', cycleName: 'Цикл пресса' },
    { journal: 'auto', success: false, action: 'Цикл Цикл пресса остановлен' }
  );
  expect(getEventResult(record)).toEqual({
    label: 'Остановлено',
    badgeType: 'orange'
  });
  expect(getEventDescription(record)).toContain('прервано командой СТОП');
});
