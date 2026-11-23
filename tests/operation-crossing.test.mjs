import { expect, mock, test } from 'bun:test';

mock.module('../src/utils/api/server-api.ts', () => ({ default: {} }));

const { mapOperationPayload, mapServerOperation } = await import(
  '../src/api/operations.ts'
);

test.each([0, 1])(
  'preserves a flag wait for state %i alongside numeric equality',
  target => {
    const source = {
      id: 1,
      name: 'Дождаться датчика',
      variableAssignments: ['flag_eq', 'eq'].map(
        (compareOperator, sortOrder) => ({
          stepType: 'compare',
          compareLeftVariableId: 1,
          compareOperator,
          compareRightValue: target,
          comparePollIntervalMs: 100,
          sortOrder
        })
      )
    };

    const operation = mapServerOperation(source);
    const payload = mapOperationPayload(operation, new Map());

    expect(
      operation.resultVariables.map(row => row.compareValueSource)
    ).toEqual(['wait-flag', 'compare-number']);
    expect(payload.operationVariables).toEqual(source.variableAssignments);
  }
);

test.each([
  { name: 'number', right: { compareRightValue: 100 } },
  { name: 'variable', right: { compareRightVariableId: 2 } }
])(
  'retains the reached operator when saving and reading a comparison with a $name',
  ({ right }) => {
    const source = {
      id: 1,
      name: 'Достигло значения',
      variableAssignments: [
        {
          stepType: 'compare',
          compareLeftVariableId: 1,
          compareOperator: 'reached',
          comparePollIntervalMs: 100,
          sortOrder: 0,
          ...right
        }
      ]
    };
    const operation = mapServerOperation(source);
    const payload = mapOperationPayload(operation, new Map());
    const restored = mapServerOperation({
      ...source,
      variableAssignments: payload.operationVariables
    });

    expect(payload.operationVariables[0]).toEqual(
      source.variableAssignments[0]
    );
    expect(restored.resultVariables[0].compareOperator).toBe('reached');
    expect(restored.resultVariables[0].compareValueSource).toBe(
      `compare-${right.compareRightVariableId ? 'variable' : 'number'}`
    );
  }
);
