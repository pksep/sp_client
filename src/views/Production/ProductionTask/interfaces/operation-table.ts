import { StockOrderType } from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IOperationTableProps extends IDataTestidProp {
  operations: any[];
  title: string;
  workType: StockOrderType;
  inModal?: boolean;
}
