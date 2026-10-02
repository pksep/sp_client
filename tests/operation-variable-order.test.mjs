import { expect, mock, test } from 'bun:test';
import { assignOperationVariableOrder } from '../src/utils/operation-variable-order.ts';

mock.module('../src/utils/api/server-api.ts', () => ({ default: {} }));

const { mapOperationPayload, mapServerOperation } = await import(
  '../src/api/operations.ts'
);

/** @returns {import('../src/stores/interfaces/operation').IOperationVariable} */
const createVariable = (
  variableId,
  sortOrder,
  compareValueSource = 'write'
) => ({
  variableId,
  name: `Переменная ${variableId}`,
  description: '',
  registerAddress: variableId,
  value: variableId * 10,
  editable: true,
  sortOrder,
  compareValueSource,
  compareOperator: 'eq',
  compareRightValue: variableId * 10
});

/** @returns {import('../src/stores/interfaces/operation').IOperation} */
const readPayload = payload =>
  mapServerOperation({
    id: 1,
    name: payload.name,
    variableAssignments: payload.operationVariables
  });

test('server reads preserve the order of interleaved writes and comparisons', () => {
  const operation = mapServerOperation({
    id: 1,
    name: 'Смешанные шаги',
    variableAssignments: [
      { stepType: 'write', variableId: 1, sortOrder: 2 },
      { stepType: 'compare', compareLeftVariableId: 2, sortOrder: 0 },
      { stepType: 'write', variableId: 3, sortOrder: 1 }
    ]
  });

  expect(
    operation.resultVariables.map(variable => variable.variableId)
  ).toEqual([2, 3, 1]);
});

test('dragging existing result rows persists their visual order through a save and read', () => {
  const original = [
    createVariable(1, 0),
    createVariable(2, 1),
    createVariable(3, 2)
  ];
  const payload = mapOperationPayload(
    {
      name: 'Переставленные строки',
      description: '',
      resultVariables: assignOperationVariableOrder([
        original[2],
        original[0],
        original[1]
      ]),
      characteristicVariables: []
    },
    new Map()
  );

  expect(
    readPayload(payload).resultVariables.map(variable => variable.variableId)
  ).toEqual([3, 1, 2]);
  expect(original.map(variable => variable.sortOrder)).toEqual([0, 1, 2]);
});

test('reordering write and compare rows retains the position and duration of a hidden wait', () => {
  const payload = mapOperationPayload(
    {
      name: 'Шаги с ожиданием',
      description: '',
      resultVariables: assignOperationVariableOrder([
        createVariable(1, 2),
        createVariable(2, 0, 'compare-number')
      ]),
      characteristicVariables: [],
      waitAssignments: [{ stepType: 'wait', waitMs: 5000, sortOrder: 1 }]
    },
    new Map()
  );

  expect(payload.operationVariables.map(step => step.stepType)).toEqual([
    'write',
    'wait',
    'compare'
  ]);
  expect(payload.operationVariables[1]).toEqual({
    stepType: 'wait',
    waitMs: 5000,
    sortOrder: 1
  });
  expect(
    readPayload(payload).resultVariables.map(variable => variable.variableId)
  ).toEqual([1, 2]);
});

test('characteristic rows reorder without moving result steps between their slots', () => {
  const payload = mapOperationPayload(
    {
      name: 'Две группы',
      description: '',
      resultVariables: [createVariable(1, 0), createVariable(3, 2)],
      characteristicVariables: assignOperationVariableOrder([
        createVariable(4, 3),
        createVariable(2, 1)
      ])
    },
    new Map()
  );

  expect(payload.operationVariables.map(step => step.variableId)).toEqual([
    1, 4, 3, 2
  ]);
  expect(
    readPayload(payload).characteristicVariables.map(
      variable => variable.variableId
    )
  ).toEqual([4, 2]);
});

test('dragging retains row values, override flags and comparison settings', () => {
  const first = createVariable(1, 4, 'compare-number');
  const second = { ...createVariable(2, 0), editable: false };
  const reordered = assignOperationVariableOrder([first, second]);

  expect(reordered).toEqual([
    { ...first, sortOrder: 0 },
    { ...second, sortOrder: 4 }
  ]);
  expect(first.sortOrder).toBe(4);
  expect(second.sortOrder).toBe(0);
});

test('new write rows without saved order still use their current list sequence', () => {
  const payload = mapOperationPayload(
    {
      name: 'Новые строки',
      description: '',
      resultVariables: assignOperationVariableOrder([
        createVariable(3),
        createVariable(1),
        createVariable(2)
      ]),
      characteristicVariables: []
    },
    new Map()
  );

  expect(
    readPayload(payload).resultVariables.map(variable => variable.variableId)
  ).toEqual([3, 1, 2]);
});
