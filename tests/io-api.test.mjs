import { expect, mock, test } from 'bun:test';

const patch = mock(async (_url, payload) => ({
  ...payload,
  plcId: 3,
  isSystem: true,
  name: 'AI1',
  systemNumber: 9,
  description: '',
  inputType: 'universal',
  universalOperationMode: 'analog'
}));

mock.module('../src/api/factory-settings.ts', () => ({
  useFactorySettingsApi: () => ({ patch })
}));

const { default: useIOApi } = await import('../src/api/io.ts');

test('PLC input update sends the path input id in the validated body', async () => {
  await useIOApi().updatePlcInput(3, 39, {
    universalOperationMode: 'analog',
    sensorType: 4,
    measurementLowerBound: 0,
    measurementUpperBound: 400,
    filterTimeConstant: 0.2
  });

  expect(patch).toHaveBeenCalledWith(
    '/plcs/3/inputs/39',
    {
      id: 39,
      universalOperationMode: 'analog',
      sensorType: '4',
      measurementLowerBound: 0,
      measurementUpperBound: 400,
      filterTimeConstant: 0.2
    },
    { parsed: true }
  );
});
