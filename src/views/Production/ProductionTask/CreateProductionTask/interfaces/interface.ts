import {
  PlanForProductionTaskDtoZodType,
  SortReadinesEnum,
  StockOrderType
} from '@pksep/zod-shared';
import { OrderTypeEnum } from '../../enums/enum';
import { IDataTestidProp } from '@/utils/types/types';
import { IYModal } from '@/UI/interfaces/interfaces';
import type { IRangeForDatePicker } from '@pksep/yui';
import { ITagOption } from '@/components/interface';

export interface IProdTaskState {
  filterObject: PlanForProductionTaskDtoZodType & {
    range: IRangeForDatePicker | null;
    shouldReadinessToComplectation: boolean;
  };
  readinessOptions: ITagOption<SortReadinesEnum>[];
  operations: any[];
}

export interface IDescriptionFilters {
  byOrder: {
    customer: OrderTypeEnum;
    orderId: number | null | number[];
  };
  onlyDeficit: boolean;
  childrenByProductionTaskIds: number[] | null;
  byParents: {
    cbedIds: number[];
    productIds: number[];
  };
  typeOperationIds: number[];
}

export interface ICreateProductionTask extends IDataTestidProp {
  productionOperationType?: StockOrderType;
  productionTaskId?: number;
  excludeIds?: number[];
}

export interface IModalProductionTaskProps extends IYModal {
  productionOperationType?: StockOrderType;
}

export interface IModalPTSortProps extends ICreateProductionTask, IYModal {}
