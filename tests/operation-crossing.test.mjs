import { expect, mock, test } from 'bun:test';

mock.module('../src/utils/api/server-api.ts', () => ({ default: {} }));

const { mapOperationPayload, mapServerOperation } = await import(
  '../src/api/operations.ts'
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
