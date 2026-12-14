import { expect, test } from 'bun:test';
import { confirmManualSetpoints, manualSetpoints } from '../src/views/Production/ManualMode/manual-setpoints.ts';

const enable = { type: 'toggle', mode: 'writeVariable', variableId: 15 };
const frequency = { type: 'numberInput', variableId: 8, label: 'Hz', defaultValue: 25, max: 50 };

test('использует уставку этой конфигурации или введённое число, включая ноль', () => {
  const panel = [
    { type: 'watchValue', variableId: 48, defaultValue: 19 },
    { type: 'numberInput', variableId: 9, systemBinding: 'support.maxPressure', defaultValue: 6 },
    { type: 'numberInput', variableId: 10 },
    frequency, frequency
  ];

  expect(manualSetpoints(panel, enable, {})).toEqual([{ variableId: 8, label: 'Hz', value: 25 }]);
  expect(manualSetpoints(panel, enable, { 8: 0 })[0].value).toBe(0);
  expect(manualSetpoints(panel, enable, { 8: 12 })[0].value).toBe(12);
  expect(manualSetpoints([{ ...frequency, defaultValue: 5 }], enable, {})[0].value).toBe(5);
  expect(manualSetpoints(panel, { mode: 'operation' }, {})).toEqual([]);
  expect(manualSetpoints(panel, { mode: 'singleCycle' }, {})).toEqual([]);
  expect(() => manualSetpoints(panel, enable, { 8: 60 })).toThrow();
});

test('нет достоверного чтения или подтверждения записи, команда не готова', async () => {
  const fields = manualSetpoints([frequency], enable, {});
  const api = {
    readVariableValue: async () => ({ variableId: 8, value: null }),
    writeVariableValue: async () => ({ variableId: 8, value: 0 })
  };
  const yes = async () => true;
  const current = () => true;

  await expect(confirmManualSetpoints(fields, api, yes, current)).rejects.toThrow('проверить');
  api.readVariableValue = async () => ({ variableId: 8, value: 0 });
  await expect(confirmManualSetpoints(fields, api, yes, current)).rejects.toThrow('не подтверждена');
});

test('прерванная запись не оставляет отложенное включение', async () => {
  let active = true;
  const writes = [];
  const api = {
    readVariableValue: async variableId => ({ variableId, value: 0 }),
    writeVariableValue: async (variableId, value) => {
      active = false;
      writes.push(variableId);
      return { variableId, value };
    }
  };
  const fields = manualSetpoints([frequency, { ...frequency, variableId: 9 }], enable, {});
  const ready = await confirmManualSetpoints(fields, api, async () => true, () => active);

  expect(ready).toBe(false);
  expect(writes).toEqual([8]);
});
