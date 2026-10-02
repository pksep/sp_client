import { expect, mock, test } from 'bun:test';

mock.module('../src/utils/api/server-api.ts', () => ({ default: {} }));

const { mapServerCycle, mapCyclePayload, getCycleVariableValues } =
  await import('../src/api/cycles.ts');

/** @returns {import('../src/stores/interfaces/operation').IOperation} */
const snapshot = value => ({
  id: 5,
  name: `Копия ${value}`,
  description: '',
  resultVariables: [
    {
      variableId: 7,
      name: 'Давление',
      description: '',
      registerAddress: 100,
      value,
      editable: true,
      sortOrder: 0
    }
  ],
  characteristicVariables: [],
  waitAssignments: [{ stepType: 'wait', waitMs: 1000, sortOrder: 1 }]
});

test('repeated templates load as separate actions and remain separate after reorder/save/read', () => {
  const data = [11, 22].map(value => ({
    operationId: 5,
    cycleActionId: crypto.randomUUID(),
    operationSnapshot: snapshot(value)
  }));
  const cycle = mapServerCycle({
    id: 1,
    name: 'Цикл',
    actionIds: [5, 5],
    actionData: data
  });
  expect(
    cycle.actions
      .slice(1, -1)
      .map(action => action.operationSnapshot.resultVariables[0].value)
  ).toEqual([11, 22]);
  cycle.actions[1].operationSnapshot.name = 'Только эта копия';
  expect(data[0].operationSnapshot.name).toBe('Копия 11');
  cycle.actions = [
    cycle.actions[0],
    cycle.actions[2],
    cycle.actions[1],
    cycle.actions[3]
  ];
  const { id, ...payload } = cycle;
  const restored = mapServerCycle({ id, ...mapCyclePayload(payload) });
  expect(
    restored.actions.slice(1, -1).map(action => action.cycleActionId)
  ).toEqual([data[1].cycleActionId, data[0].cycleActionId]);
  expect(restored.actions.slice(1, -1).map(action => action.title)).toEqual([
    'Копия 22',
    'Только эта копия'
  ]);
});

test('saved action copies keep their values after source changes or deletion', () => {
  const data = [
    {
      operationId: 5,
      cycleActionId: crypto.randomUUID(),
      operationSnapshot: snapshot(11)
    }
  ];
  for (const templates of [new Map([[5, snapshot(999)]]), new Map()]) {
    const cycle = mapServerCycle(
      { id: 1, name: 'Цикл', actionIds: [5], actionData: data },
      templates
    );
    expect(cycle.actions[1].title).toBe('Копия 11');
    expect(cycle.actions[1].isOperationOutdated).toBe(false);
    expect(cycle.actions[1].operationSnapshot.resultVariables[0].value).toBe(
      11
    );
  }
});

test('local delays are saved without creating catalog operations', () => {
  const delay = {
    ...snapshot(1),
    id: 0,
    name: 'Задержка',
    resultVariables: []
  };
  const cycle = mapServerCycle({
    id: 1,
    name: 'Цикл',
    actionIds: [0],
    actionData: [
      {
        operationId: 0,
        cycleActionId: crypto.randomUUID(),
        operationSnapshot: delay
      }
    ]
  });
  expect(
    mapCyclePayload(cycle).actionData[0].operationSnapshot.waitAssignments[0]
      .waitMs
  ).toBe(1000);
  expect(mapCyclePayload(cycle).actionIds).toEqual([0]);
});

test('distinct writes to the same variable retain their own step values', () => {
  const operation = snapshot(10);
  operation.resultVariables.push({
    ...operation.resultVariables[0],
    value: 20,
    sortOrder: 2
  });
  expect(getCycleVariableValues(operation)).toEqual([]);
  expect(operation.resultVariables.map(row => row.value)).toEqual([10, 20]);
});
