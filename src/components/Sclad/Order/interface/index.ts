import { StockOrderType } from '@pksep/zod-shared';

export interface IOrderTooltip {
  designation: string;
  name: string;
  quantity: number;
  note: string;
  typeLabel: string;
  edShortName?: string;
  sum: number;
}

export type TOrderTypeTooltip =
  | 'dilivery'
  | StockOrderType.ass
  | StockOrderType.metall;
