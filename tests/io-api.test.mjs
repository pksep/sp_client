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

const get = mock();
const put = mock();

mock.module('../src/api/factory-settings.ts', () => ({
  useFactorySettingsApi: () => ({ get, patch, put })
}));

const { default: useIOApi } = await import('../src/api/io.ts');

test('reads every page of configured outputs including their control registers', async () => {
  const rows = Array.from({ length: 101 }, (_, index) => ({
    id: index + 1,
    plcId: 3,
    systemNumber: index + 1,
    name: `DO${index + 1}`,
    outputType: 'discrete',
    controlRegister: 470
  }));
  get.mockResolvedValueOnce({ rows: rows.slice(0, 100), count: 101 });
  get.mockResolvedValueOnce({ rows: rows.slice(100), count: 101 });

  const outputs = await useIOApi().fetchPlcOutputs(3);

  expect(outputs.map(output => output.id)).toEqual(rows.map(row => row.id));
  expect(outputs[100].controlRegister).toBe(470);
  expect(get).toHaveBeenLastCalledWith('/plcs/3/outputs?page=2&limit=100', {
    parsed: true
  });
});

test('sends an explicit off command and accepts an empty success response', async () => {
  put.mockResolvedValueOnce(new Response(null, { status: 204 }));

  await useIOApi().setPlcOutputValue(3, 12, { state: false });

  expect(put).toHaveBeenCalledWith('/plcs/3/outputs/12/value', {
    state: false
  });
});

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
