import type { IOperation } from '@/stores/interfaces/operation';

export const isDelayOperation = (operation: IOperation): boolean =>
  (operation.waitAssignments?.length ?? 0) > 0 &&
  (operation.resultVariables?.length ?? 0) === 0 &&
  (operation.characteristicVariables?.length ?? 0) === 0 &&
  (operation.compareAssignments?.length ?? 0) === 0;
