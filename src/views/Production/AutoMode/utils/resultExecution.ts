import type { ICycleAction } from '@/stores/interfaces/cycle';
import type {
  IOperation,
  IOperationVariable
} from '@/stores/interfaces/operation';

export interface ExecutionRow extends IOperationVariable {
  group: 'result' | 'characteristics';
  stepType: 'compare' | 'write' | 'wait';
  executionIndex: number;
  waitMs?: number;
}

// Match snapshotSteps on the server, including equal and omitted sort orders.
export const executionRows = (
  operation?: IOperation | null
): ExecutionRow[] => {
  if (!operation) return [];

  const rows: ExecutionRow[] = [];
  const append = (
    variable: IOperationVariable,
    group: ExecutionRow['group'],
    waitMs?: number
  ): void => {
    rows.push({
      ...variable,
      group,
      executionIndex: rows.length,
      sortOrder: variable.sortOrder ?? rows.length,
      stepType:
        waitMs != null
          ? 'wait'
          : variable.compareValueSource &&
              variable.compareValueSource !== 'write'
            ? 'compare'
            : 'write',
      waitMs
    });
  };

  for (const variable of operation.resultVariables) append(variable, 'result');
  for (const variable of operation.characteristicVariables)
    append(variable, 'characteristics');
  for (const item of operation.compareAssignments ?? []) {
    append(
      {
        ...item,
        variableId: item.compareLeftVariableId ?? undefined,
        name: 'Переменная №' + item.compareLeftVariableId,
        description: '',
        registerAddress: -1,
        editable: false,
        value: item.compareRightValue ?? 0,
        compareValueSource:
          item.compareOperator === 'flag_eq'
            ? 'wait-flag'
            : item.compareRightVariableId != null
              ? 'compare-variable'
              : 'compare-number'
      },
      'result'
    );
  }
  for (const item of operation.waitAssignments ?? []) {
    append(
      {
        name: 'Ожидание',
        description: '',
        registerAddress: -1,
        editable: false,
        sortOrder: item.sortOrder,
        value: item.waitMs / 1000
      },
      'result',
      item.waitMs
    );
  }

  return rows
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((row, executionIndex) => ({ ...row, executionIndex }));
};

export const getResultExecutionKey = (
  actionId: number,
  registerAddress: number,
  resultIndex: number
): string => {
  return `${actionId}:${registerAddress}:${resultIndex}`;
};

export const plannedSeconds = (
  actions: ICycleAction[],
  iterations: number | null
): number | null => {
  if (!iterations) return null;

  let seconds = 0;
  for (const action of actions) {
    if (action.operationId == null) continue;

    const operation = action.operationSnapshot;
    if (
      !operation ||
      operation.resultVariables.length ||
      operation.characteristicVariables.length ||
      operation.compareAssignments?.length ||
      operation.loop?.type === 'variable'
    )
      return null;

    for (const wait of operation.waitAssignments ?? [])
      seconds += wait.waitMs / 1000;
    if (operation.loop?.type === 'repeat') {
      if (!operation.loop.count) return null;

      seconds *= operation.loop.count;
    }
  }

  return seconds > 0 ? seconds * iterations : null;
};

export const formatStepTime = (seconds: number): string => {
  const ticks = Math.max(0, Math.round(seconds * 10));
  const minutes = Math.floor(ticks / 600);
  const rest = Math.floor(ticks / 10) % 60;

  return (
    String(minutes).padStart(2, '0') +
    ':' +
    String(rest).padStart(2, '0') +
    ',' +
    (ticks % 10)
  );
};
