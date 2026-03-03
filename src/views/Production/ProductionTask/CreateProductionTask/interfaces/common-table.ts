import { StockOrderType } from '@pksep/zod-shared';

export interface ICommonTableProps {
  items: any[];
  typeWorking: StockOrderType;
  changePrioryIdx?: boolean;
  deletePosition?: boolean;
}
