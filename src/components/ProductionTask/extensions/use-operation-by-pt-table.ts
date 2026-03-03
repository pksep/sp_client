import useProductionTask from '@/api/production-task';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import {
  IExecutiveTableItemAbstact,
  IOperationByPtTableItem,
  IOperationTableByPtOperation
} from '@/components/ProductionTask/interface';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { StockOrderType, worksHors } from '@pksep/zod-shared';
import { reactive } from 'vue';

const useOperationByPtTable = (options?: IExtenstionOptions) => {
  const { fetchTaskByOperation: fetchTaskByOperationApi } = useProductionTask();

  const state = reactive<{
    items: IOperationByPtTableItem[];
  }>({
    items: []
  });

  const fetchTaskByOperation = async (
    id: number,
    type: StockOrderType,
    operationId: number
  ): Promise<any | null> => {
    const func = async (): Promise<IgetTaskByOperations | null> => {
      const res = await fetchTaskByOperationApi(id, type, operationId);

      const ptMap = new Map<number, ITaskByOperations[]>();

      res.allOperationPositions.forEach(item => {
        if (!ptMap.has(item.productionTaskId)) {
          ptMap.set(item.productionTaskId, []);
        }

        ptMap.get(item.productionTaskId)?.push(item);

        const items: IOperationByPtTableItem[] = [];
        for (const operations of ptMap.values()) {
          const item: IOperationByPtTableItem = getItem(
            operations[0],
            operations
          );

          items.push(item);
        }
        state.items = items;
      });

      return res;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const getItem = (
    item: ITaskByOperations,
    operations: ITaskByOperations[]
  ): IOperationByPtTableItem => {
    return {
      id: item.productionTaskId,
      number: item.productionTaskId,
      orderedByPt: item.quantityMax,
      operations: operations.map(operation => getOperation(operation))
    };
  };

  const getOperation = (
    item: ITaskByOperations
  ): IOperationTableByPtOperation => {
    let executerEntity: IExecutiveTableItemAbstact | null = null;
    let executerType: ExecutiveTypeEnum = ExecutiveTypeEnum.user;

    if (item.type === StockOrderType.metall) {
      if (item.equipmentId) {
        executerEntity = {
          id: item.equipmentId,
          label: item.equipmentName
        };
      }

      executerType = ExecutiveTypeEnum.equipment;
    } else if (item.type === StockOrderType.ass) {
      if (item.userId) {
        executerEntity = {
          id: item.userId,
          label: item.userLogin
        };
      }

      executerType = ExecutiveTypeEnum.user;
    }
    return {
      id: item.operationId,
      operationPosId: item.operationPositionId,
      complited: +item.countCreated,
      startTime: item.startTime,
      typeOperationId: item.name,
      productionOperationId: item.productionOperationId,
      plannedTime: item.calculatedCreateTime,
      name: item.fullName,
      requiredTime: item.planReadyTime,
      timeToPrepare: worksHors(item),
      type: item.type,
      equipmentId: item.equipmentId,
      userId: item.userId,
      executerEntity,
      executerType
    };
  };

  return {
    state,
    fetchTaskByOperation
  };
};

export default useOperationByPtTable;
