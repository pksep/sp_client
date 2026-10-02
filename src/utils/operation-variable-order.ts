import type { IOperationVariable } from '@/stores/interfaces/operation';

export const assignOperationVariableOrder = (
  variables: readonly IOperationVariable[]
): IOperationVariable[] => {
  const sortOrders = variables
    .map(variable => variable.sortOrder)
    .sort((left, right) => (left ?? Infinity) - (right ?? Infinity));

  return variables.map((variable, index) => ({
    ...variable,
    sortOrder: sortOrders[index]
  }));
};
