import { expect, test } from 'bun:test';
import {
  getOperationValidationError,
  parseOperationNumber
} from '../src/utils/operation-validation.ts';

/** @returns {import('../src/stores/interfaces/operation').IOperationVariable} */
const createVariable = (overrides = {}) => ({
  variableId: 1,
  name: 'Давление пресса',
  description: '',
  registerAddress: 1,
  value: 30,
  editable: true,
  ...overrides
});

/** @returns {import('../src/stores/interfaces/operation').IOperation} */
const createOperation = (overrides = {}) => ({
  id: 1,
  name: 'Подача заготовки',
  description: '',
  resultVariables: [createVariable()],
  characteristicVariables: [],
  ...overrides
});

test.each(['', ' ', 'abc', '10abc', '1.2.3', 'Infinity', '1e999', '-1'])(
  'invalid input %j stays invalid instead of becoming a saved zero',
  value => {
    const operation = createOperation({
      resultVariables: [createVariable({ value: parseOperationNumber(value) })]
    });

    expect(getOperationValidationError(operation)).toBe(
      'Переменная «Давление пресса»: введите корректное число не меньше 0.'
    );
  }
);

test.each([
  ['0', 0],
  ['12.5', 12.5],
  ['12,5', 12.5],
  [' 3.2 ', 3.2]
])('valid input %j preserves its numeric value', (input, value) => {
  expect(parseOperationNumber(input)).toBe(value);
  expect(
    getOperationValidationError(
      createOperation({ resultVariables: [createVariable({ value })] })
    )
  ).toBeNull();
});

test('an invalid numeric comparison reports the variable name', () => {
  expect(
    getOperationValidationError(
      createOperation({
        resultVariables: [
          createVariable({
            compareValueSource: 'compare-number',
            compareRightValue: Number.NaN
          })
        ]
      })
    )
  ).toContain('Давление пресса');
});

test('a missing comparison variable reports which condition to complete', () => {
  expect(
    getOperationValidationError(
      createOperation({
        resultVariables: [
          createVariable({ compareValueSource: 'compare-variable' })
        ]
      })
    )
  ).toBe('Переменная «Давление пресса»: выберите переменную для сравнения.');
});

test('comparison with another variable does not require an unused numeric goal', () => {
  expect(
    getOperationValidationError(
      createOperation({
        resultVariables: [
          createVariable({
            compareValueSource: 'compare-variable',
            compareRightVariableId: 2,
            value: Number.NaN
          })
        ]
      })
    )
  ).toBeNull();
});

test('invalid characteristics are checked even when the result is valid', () => {
  expect(
    getOperationValidationError(
      createOperation({
        characteristicVariables: [
          createVariable({ name: 'Температура масла', value: Number.NaN })
        ]
      })
    )
  ).toContain('Температура масла');
});

test('an empty action name reports why saving cannot proceed', () => {
  expect(getOperationValidationError(createOperation({ name: '  ' }))).toBe(
    'Введите название действия.'
  );
});

test.each([
  [9, 'не меньше 10'],
  [31, 'не больше 30'],
  [10, null],
  [30, null]
])(
  'write value %j respects the configured inclusive limits',
  (value, error) => {
    const result = getOperationValidationError(
      createOperation({ resultVariables: [createVariable({ value })] }),
      [{ id: 1, registerAddress: 1, minValue: 10, maxValue: 30 }]
    );

    if (error) {
      expect(result).toContain(error);
    } else {
      expect(result).toBeNull();
    }
  }
);

test('characteristic limits also apply to rows identified by register address', () => {
  expect(
    getOperationValidationError(
      createOperation({
        characteristicVariables: [
          createVariable({ variableId: undefined, value: 31 })
        ]
      }),
      [{ id: 1, registerAddress: 1, minValue: 0, maxValue: 30 }]
    )
  ).toContain('не больше 30');
});

test('a comparison goal is not restricted by the write limits', () => {
  expect(
    getOperationValidationError(
      createOperation({
        resultVariables: [
          createVariable({
            value: 40,
            compareValueSource: 'compare-number',
            compareRightValue: 40
          })
        ]
      }),
      [{ id: 1, registerAddress: 1, minValue: 0, maxValue: 30 }]
    )
  ).toBeNull();
});
