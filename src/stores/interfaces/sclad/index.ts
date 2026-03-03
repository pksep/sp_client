import { ModelStockOrder, ModelStockOrderItem } from '@pksep/zod-shared';

export interface IStockOrderWithItems extends ModelStockOrder {
  items: ModelStockOrderItem[];
}
