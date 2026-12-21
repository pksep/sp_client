import serverApi from '@/utils/api/server-api';
import { mapServerVariable, type IServerVariable } from '@/api/variables';
import type {
  IOperation,
  IOperationCompareAssignment,
  IOperationVariable,
  IOperationWaitAssignment,
  OperationCompareOperator
} from '@/stores/interfaces/operation';

const DEFAULT_COMPARE_POLL_INTERVAL_MS = 100;

type ServerOperationStepType = 'write' | 'compare' | 'wait';
type ServerOperationVariableGroup = 'result' | 'characteristic';

interface IServerOperationAssignment {
  id?: number;
  stepType?: ServerOperationStepType | null;
  variableId?: number | null;
  variable?: IServerVariable | null;
  value?: number | null;
  allowUserOverride?: boolean | null;
  assignmentGroup?: ServerOperationVariableGroup | null;
  compareLeftVariableId?: number | null;
  compareLeftVariable?: IServerVariable | null;
  compareOperator?: OperationCompareOperator | null;
  compareRightVariableId?: number | null;
  compareRightVariable?: IServerVariable | null;
  compareRightValue?: number | null;
  comparePollIntervalMs?: number | null;
  waitMs?: number | null;
  sortOrder?: number | null;
}

interface IServerOperation {
  id: number;
  emergencyAfterSeconds?: number | null;
  name: string;
  description?: string | null;
  variableAssignments?: IServerOperationAssignment[];
}

interface IOperationVariablePayload {
  stepType: 'write';
  variableId: number;
  value: number;
  allowUserOverride: boolean;
  assignmentGroup: ServerOperationVariableGroup;
  sortOrder: number;
}

interface IOperationCompareBasePayload {
  stepType: 'compare';
  compareLeftVariableId: number;
  compareOperator: OperationCompareOperator;
  comparePollIntervalMs: number;
  sortOrder: number;
}

interface IOperationCompareVariablePayload
  extends IOperationCompareBasePayload {
  compareRightVariableId: number;
}

interface IOperationCompareValuePayload extends IOperationCompareBasePayload {
  compareRightValue: number;
}

type IOperationComparePayload =
  | IOperationCompareVariablePayload
  | IOperationCompareValuePayload;

interface IOperationWaitPayload {
  stepType: 'wait';
  waitMs: number;
  sortOrder: number;
}

interface IOperationPayload {
  name: string;
  emergencyAfterSeconds?: number | null;
  description: string;
  operationVariables: Array<
    IOperationVariablePayload | IOperationComparePayload | IOperationWaitPayload
  >;
}

type OperationPayloadStep = IOperationPayload['operationVariables'][number];

const mapAssignmentVariable = (
  assignment: IServerOperationAssignment
): IOperationVariable | null => {
  const variableId = assignment.variableId ?? assignment.variable?.id;
  if (!variableId) return null;

  const variable = assignment.variable
    ? mapServerVariable(assignment.variable)
    : null;

  return {
    id: assignment.id,
    variableId,
    name: variable?.name ?? `Переменная ${variableId}`,
    description: variable?.description ?? '',
    registerAddress: variable?.registerAddress ?? 0,
    value: assignment.value ?? 0,
    editable: assignment.allowUserOverride ?? false,
    fieldType: variable?.fieldType,
    readOnly: variable?.readOnly,
    sortOrder: assignment.sortOrder ?? 0
  };
};

const mapCompareAssignment = (
  assignment: IServerOperationAssignment
): IOperationCompareAssignment => ({
  stepType: 'compare',
  compareLeftVariableId: assignment.compareLeftVariableId ?? null,
  compareOperator: assignment.compareOperator ?? null,
  compareRightVariableId: assignment.compareRightVariableId ?? null,
  compareRightVariableName: assignment.compareRightVariable?.name ?? '',
  compareRightValue: assignment.compareRightValue ?? null,
  comparePollIntervalMs:
    assignment.comparePollIntervalMs ?? DEFAULT_COMPARE_POLL_INTERVAL_MS,
  sortOrder: assignment.sortOrder ?? 0
});

const mapWaitAssignment = (
  assignment: IServerOperationAssignment
): IOperationWaitAssignment => ({
  stepType: 'wait',
  waitMs: assignment.waitMs ?? 100,
  sortOrder: assignment.sortOrder ?? 0
});

const mapCompareVariable = (
  assignment: IServerOperationAssignment
): IOperationVariable | null => {
  const variableId =
    assignment.compareLeftVariableId ?? assignment.compareLeftVariable?.id;
  if (!variableId) return null;

  const variable = assignment.compareLeftVariable
    ? mapServerVariable(assignment.compareLeftVariable)
    : null;

  const compareValueSource =
    assignment.compareOperator === 'flag_eq'
      ? 'wait-flag'
      : assignment.compareRightVariableId
        ? 'compare-variable'
        : 'compare-number';

  return {
    id: assignment.id,
    variableId,
    name: variable?.name ?? `Переменная ${variableId}`,
    description: variable?.description ?? '',
    registerAddress: variable?.registerAddress ?? 0,
    value: assignment.compareRightValue ?? 0,
    editable: false,
    fieldType: variable?.fieldType,
    readOnly: variable?.readOnly,
    compareValueSource,
    compareOperator: assignment.compareOperator ?? 'eq',
    compareRightVariableId: assignment.compareRightVariableId ?? null,
    compareRightVariableName: assignment.compareRightVariable?.name ?? '',
    compareRightValue: assignment.compareRightValue ?? null,
    comparePollIntervalMs:
      assignment.comparePollIntervalMs ?? DEFAULT_COMPARE_POLL_INTERVAL_MS,
    sortOrder: assignment.sortOrder ?? 0
  };
};

export const mapServerOperation = (operation: IServerOperation): IOperation => {
  const assignments = [...(operation.variableAssignments ?? [])].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
  );
  const compareAssignments = assignments
    .filter(assignment => assignment.stepType === 'compare')
    .map(mapCompareAssignment);

  const writeResultVariables = assignments
    .filter(
      assignment =>
        (assignment.stepType ?? 'write') === 'write' &&
        (assignment.assignmentGroup ?? 'result') === 'result'
    )
    .map(mapAssignmentVariable)
    .filter((variable): variable is IOperationVariable => Boolean(variable));

  const compareResultVariables = assignments
    .filter(assignment => assignment.stepType === 'compare')
    .map(mapCompareVariable)
    .filter((variable): variable is IOperationVariable => Boolean(variable));

  return {
    id: operation.id,
    emergencyAfterSeconds: operation.emergencyAfterSeconds ?? null,
    name: operation.name,
    description: operation.description ?? '',
    resultVariables: [...writeResultVariables, ...compareResultVariables].sort(
      (left, right) => (left.sortOrder ?? 0) - (right.sortOrder ?? 0)
    ),
    characteristicVariables: assignments
      .filter(
        assignment =>
          (assignment.stepType ?? 'write') === 'write' &&
          assignment.assignmentGroup === 'characteristic'
      )
      .map(mapAssignmentVariable)
      .filter((variable): variable is IOperationVariable => Boolean(variable)),
    compareAssignments: compareAssignments.filter(
      assignment => !assignment.compareLeftVariableId
    ),
    waitAssignments: assignments
      .filter(assignment => assignment.stepType === 'wait')
      .map(mapWaitAssignment)
  };
};

const resolveVariableId = (
  variable: IOperationVariable,
  variablesByRegisterAddress: Map<number, number>
): number | null => {
  return (
    variable.variableId ??
    variablesByRegisterAddress.get(variable.registerAddress) ??
    null
  );
};

const mapVariableComparePayload = (
  variable: IOperationVariable,
  variablesByRegisterAddress: Map<number, number>,
  sortOrder: number
): IOperationComparePayload | null => {
  const compareLeftVariableId = resolveVariableId(
    variable,
    variablesByRegisterAddress
  );
  const compareValueSource = variable.compareValueSource ?? 'write';
  const compareOperator =
    compareValueSource === 'wait-flag'
      ? 'flag_eq'
      : variable.compareOperator ?? 'eq';

  if (!compareLeftVariableId) return null;
  if (compareValueSource === 'write') return null;

  if (compareValueSource === 'compare-variable') {
    if (!variable.compareRightVariableId) return null;

    return {
      stepType: 'compare',
      compareLeftVariableId,
      compareOperator,
      compareRightVariableId: variable.compareRightVariableId,
      comparePollIntervalMs:
        variable.comparePollIntervalMs ?? DEFAULT_COMPARE_POLL_INTERVAL_MS,
      sortOrder
    };
  }

  return {
    stepType: 'compare',
    compareLeftVariableId,
    compareOperator,
    compareRightValue: variable.compareRightValue ?? variable.value,
    comparePollIntervalMs:
      variable.comparePollIntervalMs ?? DEFAULT_COMPARE_POLL_INTERVAL_MS,
    sortOrder
  };
};

const normalizeOperationSteps = (
  steps: OperationPayloadStep[]
): OperationPayloadStep[] =>
  [...steps]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((step, index) => ({ ...step, sortOrder: index }));

export const mapOperationPayload = (
  operation: Omit<IOperation, 'id'>,
  variablesByRegisterAddress: Map<number, number>
): IOperationPayload => {
  let fallbackSortOrder = 0;
  const getSortOrder = (sortOrder?: number | null) => {
    const fallback = fallbackSortOrder;
    fallbackSortOrder += 1;
    return sortOrder ?? fallback;
  };

  const resultWriteVariables = operation.resultVariables
    .filter(variable => (variable.compareValueSource ?? 'write') === 'write')
    .map(variable => ({
      variable,
      assignmentGroup: 'result' as const
    }));

  const characteristicWriteVariables = operation.characteristicVariables.map(
    variable => ({
      variable,
      assignmentGroup: 'characteristic' as const
    })
  );

  const writeVariables = [
    ...resultWriteVariables,
    ...characteristicWriteVariables
  ];

  const writeSteps = writeVariables
    .map(variable => {
      const variableId = resolveVariableId(
        variable.variable,
        variablesByRegisterAddress
      );
      if (!variableId) return null;

      return {
        stepType: 'write' as const,
        variableId,
        value: variable.variable.value,
        allowUserOverride: variable.variable.editable,
        assignmentGroup: variable.assignmentGroup,
        sortOrder: getSortOrder(variable.variable.sortOrder)
      };
    })
    .filter((assignment): assignment is IOperationVariablePayload =>
      Boolean(assignment)
    );

  const compareVariables = operation.resultVariables
    .filter(variable => (variable.compareValueSource ?? 'write') !== 'write')
    .map(variable =>
      mapVariableComparePayload(
        variable,
        variablesByRegisterAddress,
        getSortOrder(variable.sortOrder)
      )
    )
    .filter((assignment): assignment is IOperationComparePayload =>
      Boolean(assignment)
    );

  const waitSteps = (operation.waitAssignments ?? []).map(assignment => ({
    stepType: 'wait' as const,
    waitMs: assignment.waitMs,
    sortOrder: getSortOrder(assignment.sortOrder)
  }));

  const preservedCompareSteps = (operation.compareAssignments ?? [])
    .map((assignment): IOperationComparePayload | null => {
      if (!assignment.compareLeftVariableId || !assignment.compareOperator) {
        return null;
      }

      const sortOrder = getSortOrder(assignment.sortOrder);

      if (assignment.compareRightVariableId) {
        return {
          stepType: 'compare',
          compareLeftVariableId: assignment.compareLeftVariableId,
          compareOperator: assignment.compareOperator,
          compareRightVariableId: assignment.compareRightVariableId,
          comparePollIntervalMs:
            assignment.comparePollIntervalMs ??
            DEFAULT_COMPARE_POLL_INTERVAL_MS,
          sortOrder
        };
      }

      if (
        assignment.compareRightValue !== undefined &&
        assignment.compareRightValue !== null
      ) {
        return {
          stepType: 'compare',
          compareLeftVariableId: assignment.compareLeftVariableId,
          compareOperator: assignment.compareOperator,
          compareRightValue: assignment.compareRightValue,
          comparePollIntervalMs:
            assignment.comparePollIntervalMs ??
            DEFAULT_COMPARE_POLL_INTERVAL_MS,
          sortOrder
        };
      }

      return null;
    })
    .filter((assignment): assignment is IOperationComparePayload =>
      Boolean(assignment)
    );

  return {
    name: operation.name,
    description: operation.description,
    emergencyAfterSeconds: operation.emergencyAfterSeconds,
    operationVariables: normalizeOperationSteps([
      ...writeSteps,
      ...compareVariables,
      ...waitSteps,
      ...preservedCompareSteps
    ])
  };
};

const useOperationsApi = () => {
  const fetchOperations = async (): Promise<IOperation[]> => {
    const res = await serverApi.get('/operations', { parsed: true });
    return (res as IServerOperation[]).map(mapServerOperation);
  };

  const createOperation = async (
    operation: Omit<IOperation, 'id'>,
    variablesByRegisterAddress: Map<number, number>
  ): Promise<IOperation> => {
    const res = await serverApi.post(
      '/operations',
      mapOperationPayload(operation, variablesByRegisterAddress),
      { parsed: true }
    );
    return mapServerOperation(res as IServerOperation);
  };

  const updateOperation = async (
    id: number,
    operation: Omit<IOperation, 'id'>,
    variablesByRegisterAddress: Map<number, number>
  ): Promise<IOperation> => {
    const res = await serverApi.put(
      `/operations/${id}`,
      mapOperationPayload(operation, variablesByRegisterAddress),
      { parsed: true }
    );
    return mapServerOperation(res as IServerOperation);
  };

  const deleteOperation = async (id: number): Promise<void> => {
    await serverApi.delete(`/operations/${id}`, { parsed: true });
  };

  return {
    fetchOperations,
    createOperation,
    updateOperation,
    deleteOperation
  };
};

export default useOperationsApi;
