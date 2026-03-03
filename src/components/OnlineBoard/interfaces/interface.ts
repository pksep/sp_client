import { OnlineBoardEnum } from '@/utils/enums';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import {
  IFiltersByUserProductionTask,
  ITotalTimeForOnlineBoard,
  ModelMarks,
  ModelOperation,
  ModelProductionTask,
  ModelUser,
  ModuleInclude,
  StockOrderType
} from '@pksep/zod-shared';
import { IRangeForDatePicker } from '@pksep/yui';
import { ComputedRef } from 'vue';

export interface IOperationTabelProps {
  page: number;
  searchString: string;
  workingType?: StockOrderType;
  items: any[];
  totalTimePerItem: number;
  totalTime: number;
  totalRemainingTime: number;
  typeOperationIds?: number[] | null;
}

export interface IOperationTableEmit {
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-pagination', page: number): void;
  (e: 'unmount-ban-mark', mark: ModelMarks, taskId: number): void;
  (
    e: 'unmount-change-operations',
    newOperations: ModelOperation[],
    taskId: number
  ): void;
}

export interface IFilterObject {
  productionWorkType: StockOrderType;
  typeOperationIds: number[] | null;
  employeIds: number[];
  searchStr: string;
  byParents: {
    productIds: number[];
    cbedIds: number[];
    detalIds: number[];
  };
  childrenByProductionTaskIds: number[];
  byOrder: {
    customer: OrderTypeEnum | null;
    orderId: number | number[] | null;
  };
  onlyDeficit?: boolean;
  range: IRangeForDatePicker;
  userByProductioinTask: IFiltersByUserProductionTask;
  isReadnessToComplectation: boolean;
}

export interface IBoardFilterProps {
  modelsInclude?: ModuleInclude[];
  type: OnlineBoardEnum;
  workingType?: StockOrderType;
  tooltipTextDate: string | undefined | null;
}

export interface IOperationTableProduction extends ITotalTimeForOnlineBoard {
  items?: any[];
  workingType: StockOrderType;
  searchString?: string;
  page: number;
  typeOperationIds?: number[] | null;
}

export interface IOperationTableProductionEmit {
  (e: 'unmount-dbclick', item: any): void;
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-pagination', page: number): void;
  (e: 'unmount-ban-mark', mark: ModelMarks, taskId: number): void;
  (
    e: 'unmount-change-operations',
    newOperations: ModelOperation[],
    taskId: number
  ): void;
}

export interface IStateBoardFilter {
  defaultOption?: string[];
  defaultSelectedOperations: string[];
  operationModalKey?: string | null;
  productionTaskModalKey?: null | number;
  keyModalUser: string | null;
  showModalUser?: boolean;
  rangeToTable?: any;
  filterObject: IFilterObject;
  selectProductionTasks: ModelProductionTask[];
  shipmentsModalKey?: null;
  shipmentsInclude?: string[];
  shipmentsCustomer?: OrderTypeEnum[];
  userInformation?: any;
  operations: ModelOperation[];
  getUsers?: ComputedRef<ModelUser[]>;
}
