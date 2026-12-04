import type { IVariable } from '@/stores/interfaces/variable';

export const isSystemVariable = (variable: IVariable): boolean =>
  Boolean(variable.readOnly || variable.sourceInputId != null);

export const getSelectableVariables = (
  variables: IVariable[],
  showSystem = false
): IVariable[] =>
  variables.filter(variable => showSystem || !isSystemVariable(variable));
