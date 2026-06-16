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
}

interface IServerCycle {
  id: number;
  name: string;
  description?: string | null;
  actionIds?: number[] | null;
  actionData?: IServerCycleActionData[] | null;
}

interface ICyclePayload {
  name: string;
  description: string;
  actionIds: number[];
  actionData?: IServerCycleActionData[];
}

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
  duration: 5
};
const FIXED_FINISH_ACTION: Omit<ICycleAction, 'id'> = {
  title: 'Выключение',
  description: 'Выключение',
  duration: 5
};

export const mapServerCycle = (
  cycle: IServerCycle,
  operationsById = new Map<number, IOperation>()
): ICycle => {
  console.log(
    '[mapServerCycle] raw actionData from server:',
    JSON.stringify(cycle.actionData)
  );

  const actionDataByOperationId = new Map<
    number,
    ICycleActionVariableOverride[]
  >();
  (cycle.actionData ?? []).forEach(item => {
    if (item.variableValues?.length) {
      actionDataByOperationId.set(item.operationId, item.variableValues);
    }
  });

  const operationActions = (cycle.actionIds ?? []).map(
    (operationId, index): ICycleAction => {
      const operation = operationsById.get(operationId);

      return {
        id: index + 2,
        title: operation?.name ?? `Действие ${operationId}`,
        description: operation?.description ?? '',
        duration: DEFAULT_OPERATION_DURATION,
        operationId,
        variableValues: actionDataByOperationId.get(operationId)
      };
    }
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
    actions
  };
};

export const mapCyclePayload = (cycle: Omit<ICycle, 'id'>): ICyclePayload => {
  const actionData = cycle.actions
    .filter(action => action.operationId && action.variableValues?.length)
    .map(action => ({
      operationId: action.operationId as number,
      variableValues: action.variableValues
    }));

  console.log('[mapCyclePayload] actionData:', JSON.stringify(actionData));

  return {
    name: cycle.name,
    description: cycle.description,
    actionIds: cycle.actions
      .map(action => action.operationId)
      .filter((operationId): operationId is number => Boolean(operationId)),
    actionData: actionData.length ? actionData : undefined
  };
};

const useCyclesApi = () => {
  const basePath = '/automatic-mode';

  const fetchCycles = async (
    operations: IOperation[] = []
  ): Promise<ICycle[]> => {
    const operationsById = new Map(
      operations.map(operation => [operation.id, operation])
    );
    const res = await serverApi.get(basePath, { parsed: true });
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
    runCycle,
    continueCycle,
    stopCycle,
    emergencyStopCycle
  };
};

export default useCyclesApi;
