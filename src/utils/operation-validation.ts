import type {
  IOperation,
  IOperationVariable
} from '@/stores/interfaces/operation';
import type { IVariable } from '@/stores/interfaces/variable';

type OperationForm = Pick<
  IOperation,
  'name' | 'resultVariables' | 'characteristicVariables'
>;

type VariableLimits = Pick<
  IVariable,
  'id' | 'registerAddress' | 'minValue' | 'maxValue'
>;

export const parseOperationNumber = (value: string): number => {
  const normalized = value.trim().replace(',', '.');

  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(normalized)) {
    return Number.NaN;
  }

  const number = Number(normalized);

  return Number.isFinite(number) && number >= 0 ? number : Number.NaN;
};

const getVariableLimitsError = (
  variable: IOperationVariable,
  definitions: readonly VariableLimits[]
): string | null => {
  const definition = definitions.find(item =>
    variable.variableId !== undefined
      ? item.id === variable.variableId
      : item.registerAddress === variable.registerAddress
  );

  if (definition?.minValue != null && variable.value < definition.minValue) {
    return `Переменная «${variable.name}»: значение должно быть не меньше ${definition.minValue}.`;
  }

  if (definition?.maxValue != null && variable.value > definition.maxValue) {
    return `Переменная «${variable.name}»: значение должно быть не больше ${definition.maxValue}.`;
  }

  return null;
};

export const getOperationValidationError = (
  form: OperationForm,
  definitions: readonly VariableLimits[] = []
): string | null => {
  if (!form.name.trim()) {
    return 'Введите название действия.';
  }

  for (const variable of form.resultVariables) {
    if (variable.compareValueSource === 'wait-flag') {
      const target = variable.compareRightValue ?? variable.value;

      if (target !== 0 && target !== 1) {
        return `Переменная «${variable.name}»: выберите ожидаемое состояние флага.`;
      }

      continue;
    }

    if (variable.compareValueSource === 'compare-variable') {
      if (
        !Number.isInteger(variable.compareRightVariableId) ||
        (variable.compareRightVariableId ?? 0) <= 0
      ) {
        return `Переменная «${variable.name}»: выберите переменную для сравнения.`;
      }

      continue;
    }

    const targetValue =
      variable.compareValueSource === 'compare-number'
        ? variable.compareRightValue ?? variable.value
        : variable.value;

    if (
      !Number.isFinite(variable.value) ||
      variable.value < 0 ||
      !Number.isFinite(targetValue) ||
      targetValue < 0
    ) {
      return `Переменная «${variable.name}»: введите корректное число не меньше 0.`;
    }

    if ((variable.compareValueSource ?? 'write') === 'write') {
      const error = getVariableLimitsError(variable, definitions);

      if (error) return error;
    }
  }

  for (const variable of form.characteristicVariables) {
    if (!Number.isFinite(variable.value) || variable.value < 0) {
      return `Переменная «${variable.name}»: введите корректное число не меньше 0.`;
    }

    const error = getVariableLimitsError(variable, definitions);

    if (error) return error;
  }

  return null;
};
