import { modelsInclude } from '@/components/IssueShipment/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import { IzdType, ModelComment } from '@pksep/zod-shared';
import { ITableEmit, IYModal } from '@/UI/interfaces/interfaces';

export interface IModalComplectKitProps extends IDataTestidProp, IYModal {
  selectKit?: any;
}

export interface IModalUncomplectKitProps extends IDataTestidProp, IYModal {
  selectKit?: any;
}

export interface IModalAddNewWaybillProps extends IDataTestidProp, IYModal {
  // Накладная либо по assemble, либо по cbed либо по product id
  // Assemble - по заказау
  // cbed и product -  несут информативный характер и не имеют полноты информации
  assemblyId?: number;
  cbedId?: number;
  productId?: number;
  typeOpen?: 'see' | 'add' | 'change';
}

export interface IModalListWaybillForStockProps
  extends IYModal,
    IDataTestidProp {
  stockId: number;
}

export interface IModalDeficitForObjectProps extends IDataTestidProp {
  assemblyIdProps?: number;
  prevIzd?: {
    id: number;
    type: string;
  }[];
}

export interface ITableCompletKit {
  id: number;
  dataExecute: string;
  count: number;
  description: string;
  executer: string;
  executerId: number;
  isActualSpecification: boolean;
}

export interface ITableComplectItem extends IComment {
  id: number;
  quantityToComplect: number;
  productionTaskNumber: number | string;
  orderedByProductionTask: number;
  remainingByProductionTask: number;
  entityId: number;
  image: string;
  discontinued: boolean;
  description?: string;
  attention: boolean;
  designation: string;
  name: string;
  ordred: number;
  dateUrgency: string;
  dataShipment: string;
  operations: number;
  deficits?: number;
  status: number;
  readness: number;
  complited: number;
  remaining: number;
  kits: ITableCompletKit[] | null;
  startTime?: string;
  totalTime?: string;
  requiredTime?: string;
}

interface IPopoverOption {
  value: string;
  function: () => void;
}

export interface ITableComplectKitWithAction extends ITableCompletKit {
  kitPopover: IPopoverOption[];
}

export interface ITableComplectItemWithAction
  extends Omit<ITableComplectItem, 'kits'>,
    IComment {
  isSelecte: boolean;
  shipmentPopover: IPopoverOption[];
  kits: ITableComplectKitWithAction[] | null;
}

export interface ITableComplectNewProps extends IDataTestidProp {
  items: ITableComplectItem[];
  type: IzdType.product | IzdType.cbed;
}

export interface ITableComplectEmit extends ITableEmit {}

export interface ITableComplectProps extends IDataTestidProp {
  type?: IzdType.product | IzdType.cbed;
  parentType?: any;
  modelsInclude?: modelsInclude[];
}

export interface IComment {
  comment: ModelComment;
}

export interface IModalAddNewWaybillEmits {
  (e: 'close'): void;
  (e: 'unmount-update-comment', params: ModelComment): void;
}
