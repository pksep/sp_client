import { reactive } from 'vue';
import {
  ProductionTaskDeficitFilterEnum,
  StockOrderType
} from '@pksep/zod-shared';
import {
  ICreateProductionTaskState,
  ICreateProductionTaskStateOptions
} from '../interfaces/production-task-extenstions';

export const useCreateProductionTaskState = (
  options: ICreateProductionTaskStateOptions
): {
  state: ICreateProductionTaskState;
} => {
  const state = reactive<ICreateProductionTaskState>({
    loader: true,
    items: [],
    openOrderFilter: false,
    allCount: 0,
    userPositions: [],
    uniqueOperationsMo: [],
    uniqueOperationsAss: [],
    selectedPositionPO: [],
    productionOperationType: (options.props.productionOperationType ||
      options.productionOperationType) as StockOrderType,
    historySearch: null,
    description: '',
    filterObject: null,
    onlyDeficit: false,
    currentPage: 0,
    dueDate: new Date(),
    inModal: !!options.props.productionTaskId,
    searchStr: '',
    readinesstoComplectationIds: [],
    countReadinessToComplectation: 0,
    isFectching: false,
    deficitFilter: ProductionTaskDeficitFilterEnum.all
  });

  return {
    state
  };
};
