import { IGetOperarationListResponse } from '@/stores/interfaces/production-task';
import { IDataTestidProp } from '@/utils/types/types';
import { StockOrderType } from '@pksep/zod-shared';

export interface ITOperationListProps extends IDataTestidProp {
  operations: IGetOperarationListResponse[];
  productionType?: StockOrderType;
  selectProductionTaskId?: number;
  dataTestid?: string;
}
