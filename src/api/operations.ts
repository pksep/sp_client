import serverApi from '@/utils/api/server-api';
import { mapServerVariable, type IServerVariable } from '@/api/variables';
import type {
  IOperation,
  IOperationCompareAssignment,
  IOperationVariable
} from '@/stores/interfaces/operation';

type ServerOperationStepType = 'write' | 'compare';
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
  compareOperator?: string | null;
  compareRightVariableId?: number | null;
  compareRightValue?: number | null;
  comparePollIntervalMs?: number | null;
  sortOrder?: number | null;
}

interface IServerOperation {
  id: number;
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

interface IOperationPayload {
  name: string;
  description: string;
  operationVariables: Array<
    IOperationVariablePayload | IOperationCompareAssignment
  >;
}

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
    editable: assignment.allowUserOverride ?? false
  };
};

const mapCompareAssignment = (
  assignment: IServerOperationAssignment
): IOperationCompareAssignment => ({
  stepType: 'compare',
  compareLeftVariableId: assignment.compareLeftVariableId ?? null,
  compareOperator: assignment.compareOperator ?? null,
  compareRightVariableId: assignment.compareRightVariableId ?? null,
  compareRightValue: assignment.compareRightValue ?? null,
  comparePollIntervalMs: assignment.comparePollIntervalMs ?? 1000,
  sortOrder: assignment.sortOrder ?? 0
});

export const mapServerOperation = (operation: IServerOperation): IOperation => {
  const assignments = [...(operation.variableAssignments ?? [])].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
  );

  return {
    id: operation.id,
    name: operation.name,
    description: operation.description ?? '',
    resultVariables: assignments
      .filter(
        assignment =>
          (assignment.stepType ?? 'write') === 'write' &&
          (assignment.assignmentGroup ?? 'result') === 'result'
      )
      .map(mapAssignmentVariable)
      .filter((variable): variable is IOperationVariable => Boolean(variable)),
    characteristicVariables: assignments
      .filter(
        assignment =>
          (assignment.stepType ?? 'write') === 'write' &&
          assignment.assignmentGroup === 'characteristic'
      )
      .map(mapAssignmentVariable)
      .filter((variable): variable is IOperationVariable => Boolean(variable)),
    compareAssignments: assignments
      .filter(assignment => assignment.stepType === 'compare')
      .map(mapCompareAssignment)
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

export const mapOperationPayload = (
  operation: Omit<IOperation, 'id'>,
  variablesByRegisterAddress: Map<number, number>
): IOperationPayload => {
  const writeVariables = [
    ...operation.resultVariables.map(variable => ({
      variable,
      assignmentGroup: 'result' as const
    })),
    ...operation.characteristicVariables.map(variable => ({
      variable,
      assignmentGroup: 'characteristic' as const
    }))
  ];

  const operationVariables = writeVariables
    .map((variable, index) => {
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
        sortOrder: index
      };
    })
    .filter((assignment): assignment is IOperationVariablePayload =>
      Boolean(assignment)
    );

  return {
    name: operation.name,
    description: operation.description,
    operationVariables: [
      ...operationVariables,
      ...(operation.compareAssignments ?? []).map((assignment, index) => ({
        ...assignment,
        sortOrder: operationVariables.length + index
      }))
    ]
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
