import serverApi from '@/utils/api/server-api';
import type {
  ICycle,
  ICycleAction,
  ICycleActionVariableOverride
} from '@/stores/interfaces/cycle';
import type { IOperation } from '@/stores/interfaces/operation';

interface IServerCycleActionData {
  operationId: number;
  variableValues?: { variableId: number; value: number }[];
  operationSnapshot?: IOperation;
}

interface IServerCycle {
  id: number;
  name: string;
  isArchived?: boolean;
  description?: string | null;
  actionIds?: number[] | null;
  actionData?: IServerCycleActionData[] | null;
  stopActionIds?: number[] | null;
  stopActionData?: IServerCycleActionData[] | null;
  pauseActionIds?: number[] | null;
  pauseActionData?: IServerCycleActionData[] | null;
}

interface ICyclePayload {
  name: string;
  description: string;
  actionIds: number[];
  actionData?: IServerCycleActionData[];
  stopActionIds: number[];
  stopActionData?: IServerCycleActionData[];
  pauseActionIds: number[];
  pauseActionData?: IServerCycleActionData[];
}

const cloneOperation = (operation: IOperation): IOperation => ({
  ...operation,
  resultVariables: operation.resultVariables.map(variable => ({ ...variable })),
  characteristicVariables: operation.characteristicVariables.map(variable => ({
    ...variable
  })),
  compareAssignments: operation.compareAssignments?.map(assignment => ({
    ...assignment
  })),
  waitAssignments: operation.waitAssignments?.map(assignment => ({
    ...assignment
  }))
});

export const createCycleOperationSnapshot = (
  operation: IOperation
): IOperation => cloneOperation(operation);

export const getCycleVariableValues = (
  operation: IOperation,
  overrides: Record<number, number> = {}
): ICycleActionVariableOverride[] => {
  const variables = [
    ...operation.resultVariables.filter(
      variable => (variable.compareValueSource ?? 'write') === 'write'
    ),
    ...operation.characteristicVariables
  ];

  return variables.flatMap(variable => {
    const variableId = variable.variableId;
    if (variableId == null) return [];

    const value =
      variableId in overrides ? overrides[variableId] : variable.value;

    return Number.isFinite(value) ? [{ variableId, value }] : [];
  });
};

export const getCycleActionOperation = (
  action: Pick<ICycleAction, 'operationSnapshot' | 'variableValues'>
): IOperation | null => {
  if (!action.operationSnapshot) return null;

  const valuesByVariableId = new Map(
    (action.variableValues ?? []).map(variable => [
      variable.variableId,
      variable.value
    ])
  );
  const applySavedValue = (
    variable: IOperation['resultVariables'][number]
  ): IOperation['resultVariables'][number] => {
    if (variable.variableId == null) return { ...variable };

    return {
      ...variable,
      value: valuesByVariableId.get(variable.variableId) ?? variable.value
    };
  };

  return {
    ...cloneOperation(action.operationSnapshot),
    resultVariables:
      action.operationSnapshot.resultVariables.map(applySavedValue),
    characteristicVariables:
      action.operationSnapshot.characteristicVariables.map(applySavedValue)
  };
};

const normalizeSnapshotValue = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(item => normalizeSnapshotValue(item));
  }

  if (value === null || typeof value !== 'object') return value;

  return Object.fromEntries(
    Object.entries(value)
      .sort(([leftKey], [rightKey]) => leftKey.localeCompare(rightKey))
      .map(([key, item]) => [key, normalizeSnapshotValue(item)])
  );
};

const getOperationSnapshotSignature = (operation: IOperation): string =>
  JSON.stringify(normalizeSnapshotValue(cloneOperation(operation)));

const isOperationSnapshotOutdated = (
  operation: IOperation | undefined,
  operationSnapshot: IOperation | undefined
): boolean => {
  if (!operation) return true;
  if (!operationSnapshot) return false;

  return (
    getOperationSnapshotSignature(operation) !==
    getOperationSnapshotSignature(operationSnapshot)
  );
};

interface ICycleCommandResponse {
  success: boolean;
  message: string;
}

interface ICycleRunPayload {
  actionData?: {
    actionId: number;
    variableValues?: {
      variableId: number;
      value: number;
    }[];
  }[];
  stopAtOperationId?: number;
}

const DEFAULT_OPERATION_DURATION = 10;
const FIXED_START_ACTION: Omit<ICycleAction, 'id'> = {
  title: 'Запуск станции',
  description: 'Включение',
  duration: 0
};
const FIXED_FINISH_ACTION: Omit<ICycleAction, 'id'> = {
  title: 'Выключение',
  description: 'Выключение',
  duration: 0
};
const FIXED_STOP_ACTION: Omit<ICycleAction, 'id'> = {
  title: 'Кнопка стоп',
  description: 'Остановка',
  duration: 0
};

const FIXED_PAUSE_ACTION: Omit<ICycleAction, 'id'> = {
  title: 'Кнопка пауза',
  description: 'Приостановка',
  duration: 0
};

const getOperationDuration = (operation?: IOperation): number => {
  if (!operation?.waitAssignments?.length) return DEFAULT_OPERATION_DURATION;

  return operation.waitAssignments.reduce(
    (seconds, wait) => seconds + Math.max(0, wait.waitMs) / 1000,
    0
  );
};

const mapOperationActions = (
  actionIds: number[],
  actionData: IServerCycleActionData[],
  operationsById: Map<number, IOperation>,
  firstActionId: number
): ICycleAction[] => {
  const actionDataByOperationId = new Map<number, IServerCycleActionData>();
  actionData.forEach(item => {
    actionDataByOperationId.set(item.operationId, item);
  });

  return actionIds.map((operationId, index): ICycleAction => {
    const operation = operationsById.get(operationId);
    const savedActionData = actionDataByOperationId.get(operationId);
    const operationSnapshot = savedActionData?.operationSnapshot
      ? cloneOperation(savedActionData.operationSnapshot)
      : operation
        ? createCycleOperationSnapshot(operation)
        : undefined;
    const variableValues =
      savedActionData?.variableValues ??
      (operationSnapshot
        ? getCycleVariableValues(operationSnapshot)
        : undefined);

    return {
      id: firstActionId + index,
      title:
        operationSnapshot?.name ?? operation?.name ?? `Действие ${operationId}`,
      description:
        operationSnapshot?.description ?? operation?.description ?? '',
      duration: getOperationDuration(operationSnapshot),
      operationId,
      variableValues,
      operationSnapshot,
      isOperationOutdated: isOperationSnapshotOutdated(
        operation,
        savedActionData?.operationSnapshot
      )
    };
  });
};

export const mapServerCycle = (
  cycle: IServerCycle,
  operationsById = new Map<number, IOperation>()
): ICycle => {
  const operationActions = mapOperationActions(
    cycle.actionIds ?? [],
    cycle.actionData ?? [],
    operationsById,
    2
  );
  const stopOperationActions = mapOperationActions(
    cycle.stopActionIds ?? [],
    cycle.stopActionData ?? [],
    operationsById,
    2
  );
  const pauseOperationActions = mapOperationActions(
    cycle.pauseActionIds ?? [],
    cycle.pauseActionData ?? [],
    operationsById,
    2
  );
  const actions = [
    {
      id: 1,
      ...FIXED_START_ACTION
    },
    ...operationActions,
    {
      id: operationActions.length + 2,
      ...FIXED_FINISH_ACTION
    }
  ];

  return {
    id: cycle.id,
    name: cycle.name,
    description: cycle.description ?? '',
    isArchived: cycle.isArchived === true,
    actions,
    stopActions: [
      {
        id: 1,
        ...FIXED_STOP_ACTION
      },
      ...stopOperationActions,
      {
        id: stopOperationActions.length + 2,
        ...FIXED_FINISH_ACTION
      }
    ],
    pauseActions: [
      {
        id: 1,
        ...FIXED_PAUSE_ACTION
      },
      ...pauseOperationActions,
      {
        id: pauseOperationActions.length + 2,
        ...FIXED_FINISH_ACTION
      }
    ]
  };
};

const mapActionsToPayload = (
  actions: ICycleAction[]
): {
  actionIds: number[];
  actionData: IServerCycleActionData[];
} => {
  const actionData = actions
    .filter(action => action.operationId != null)
    .map(action => ({
      operationId: action.operationId as number,
      variableValues: action.variableValues,
      operationSnapshot: action.operationSnapshot
        ? cloneOperation(action.operationSnapshot)
        : undefined
    }));

  return {
    actionIds: actions
      .map(action => action.operationId)
      .filter((operationId): operationId is number => operationId != null),
    actionData
  };
};

export const mapCyclePayload = (cycle: Omit<ICycle, 'id'>): ICyclePayload => {
  const mainBranch = mapActionsToPayload(cycle.actions);
  const stopBranch = mapActionsToPayload(cycle.stopActions);
  const pauseBranch = mapActionsToPayload(cycle.pauseActions);

  return {
    name: cycle.name,
    description: cycle.description,
    actionIds: mainBranch.actionIds,
    actionData: mainBranch.actionData,
    stopActionIds: stopBranch.actionIds,
    stopActionData: stopBranch.actionData,
    pauseActionIds: pauseBranch.actionIds,
    pauseActionData: pauseBranch.actionData
  };
};

const useCyclesApi = () => {
  const basePath = '/automatic-mode';

  const fetchCycles = async (
    operations: IOperation[] = [],
    includeArchived = false
  ): Promise<ICycle[]> => {
    const operationsById = new Map(
      operations.map(operation => [operation.id, operation])
    );
    const res = await serverApi.get(
      includeArchived ? `${basePath}?includeArchived=true` : basePath,
      { parsed: true }
    );
    return (res as IServerCycle[]).map(cycle =>
      mapServerCycle(cycle, operationsById)
    );
  };

  const fetchCycle = async (
    id: number,
    operations: IOperation[] = []
  ): Promise<ICycle> => {
    const operationsById = new Map(
      operations.map(operation => [operation.id, operation])
    );
    const res = await serverApi.get(`${basePath}/${id}`, { parsed: true });
    return mapServerCycle(res as IServerCycle, operationsById);
  };

  const createCycle = async (
    cycle: Omit<ICycle, 'id'>,
    operations: IOperation[] = []
  ): Promise<ICycle> => {
    const operationsById = new Map(
      operations.map(operation => [operation.id, operation])
    );
    const res = await serverApi.post(basePath, mapCyclePayload(cycle), {
      parsed: true
    });
    return mapServerCycle(res as IServerCycle, operationsById);
  };

  const updateCycle = async (
    id: number,
    cycle: Omit<ICycle, 'id'>,
    operations: IOperation[] = []
  ): Promise<ICycle> => {
    const operationsById = new Map(
      operations.map(operation => [operation.id, operation])
    );
    const res = await serverApi.put(
      `${basePath}/${id}`,
      mapCyclePayload(cycle),
      {
        parsed: true
      }
    );
    return mapServerCycle(res as IServerCycle, operationsById);
  };

  const deleteCycle = async (id: number): Promise<void> => {
    await serverApi.delete(`${basePath}/${id}`, { parsed: true });
  };

  const setCycleArchived = async (
    id: number,
    isArchived: boolean,
    operations: IOperation[] = []
  ): Promise<ICycle> => {
    const operationsById = new Map(
      operations.map(operation => [operation.id, operation])
    );
    const res = await serverApi.put(
      `${basePath}/${id}`,
      { isArchived },
      { parsed: true }
    );

    return mapServerCycle(res as IServerCycle, operationsById);
  };

  const runCycle = async (
    id: number,
    payload: ICycleRunPayload = {}
  ): Promise<ICycleCommandResponse> => {
    return (await serverApi.post(`${basePath}/${id}/run`, payload, {
      parsed: true
    })) as ICycleCommandResponse;
  };

  const continueCycle = async (
    id: number,
    payload: ICycleRunPayload = {}
  ): Promise<ICycleCommandResponse> => {
    return (await serverApi.post(`${basePath}/${id}/continue`, payload, {
      parsed: true
    })) as ICycleCommandResponse;
  };

  const stopCycle = async (id: number): Promise<ICycleCommandResponse> => {
    return (await serverApi.post(
      `${basePath}/${id}/stop`,
      {},
      { parsed: true }
    )) as ICycleCommandResponse;
  };

  const emergencyStopCycle = async (
    id: number
  ): Promise<ICycleCommandResponse> => {
    return (await serverApi.post(
      `${basePath}/${id}/emergency`,
      {},
      { parsed: true }
    )) as ICycleCommandResponse;
  };

  return {
    fetchCycles,
    fetchCycle,
    createCycle,
    updateCycle,
    deleteCycle,
    setCycleArchived,
    runCycle,
    continueCycle,
    stopCycle,
    emergencyStopCycle
  };
};

export default useCyclesApi;
