import {
  ModelCbed,
  ModelDetal,
  ModelProduct,
  ModelStockOrderItem
} from '@pksep/zod-shared';

export interface IModelStockOrderItem extends ModelStockOrderItem {
  detal?: ModelDetal;
  product?: ModelProduct;
  cbed?: ModelCbed;
}
