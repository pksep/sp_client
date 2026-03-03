import { TRecourceEntity } from '@/components/Recources/interface/interface';
import {
  IOrderTooltip,
  TOrderTypeTooltip
} from '@/components/Sclad/Order/interface';
import { EnumOrderSuppliers } from '@/components/Sclad/OrderSuppliers/enum';
import {
  IModalActionEmit,
  ITableEmit,
  ITableItemPopover,
  IYModal,
  IYModalEmit
} from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import {
  EntityTypes,
  EnumEntityDeliveryItem,
  ModelDeliveries,
  ModelStockOrder,
  StockOrderType
} from '@pksep/zod-shared';
export interface IModalAddOrderProps extends IDataTestidProp {
  orderParametr: any;
  only_view?: boolean;
  dataTestid?: string;
}

export interface ISelectTypeObjectProps extends IDataTestidProp {
  typeComing: string;
}

export interface IOrderSuppliersTableEmit extends ITableEmit {
  (e: 'unmount-delete-stock-order', stockOrderId: number): void;
}

export type TOrderSuppliersBadges = 'yellow' | 'green' | 'red' | 'pink';

export type TOrderSuppliersNameBadges = 'blue' | 'violet';

export interface IOrderSuppliersItem {
  id: number;
  companyId?: number;
  numberOrder: string;
  dateCreation: string;
  name: string;
  nameBadgesStatus?: TOrderSuppliersNameBadges;
  stockType?: StockOrderType;
  numberBill: string;
  sum: number;
  dateArrival: string;
  status: string;
  badgesStatus: TOrderSuppliersBadges;
  type: EnumOrderSuppliers;
  tooltips: IOrderTooltip[];
  tooltipType: TOrderTypeTooltip;
}

export interface IModalCreateOrderSuppliersEmit extends IYModalEmit {
  (e: 'unmount-create-stock-order', stockOrder: ModelStockOrder): void;
  (e: 'unmount-create-delivery', stockOrder: ModelDeliveries): void;
}

export interface ITemplateModalOrderSuppliersProps
  extends IYModal,
    IDataTestidProp {
  actionDisabled?: boolean;
  isCanPrint?: boolean;
}

export interface ITemplateModalOrderSuppliersEmit
  extends IYModalEmit,
    IModalActionEmit {}

export interface IModalAddStockOrderSupplyProps
  extends IYModal,
    IDataTestidProp {
  typeItem: EntityTypes;
}

export interface IModalAddStockOrderSupplyEmit extends IYModalEmit {
  (e: 'unmount-create-stock-order', stockOrder: ModelStockOrder): void;
}

export interface IStockOrderSupplyItem {
  id: number;
  type: EntityTypes;
  designation: string;
  image: string;
  name: string;
  onStorage: number;
  orderedFromCompany: number;
  minRemeining: number;
  orderedOnProduction: number;
  quantity: number;
}

export interface IStockOrderSupplyTableItem
  extends IStockOrderSupplyItem,
    ITableItemPopover {
  isSelected: boolean;
}

export interface IStockOrderSupplyChoosedItem extends IStockOrderSupplyItem {
  myQuantity: number;
}

export interface IStockOrderSupplyTableProps extends IDataTestidProp {
  type: EntityTypes;
  items: IStockOrderSupplyItem[];
  hidedIds?: number[];
}

export interface IStockOrderSupplyEmit extends ITableEmit {
  (e: 'unmount-select', selectedItemsId: number[]);
}

export interface IStockChoosedOrderSupplyTableProps extends IDataTestidProp {
  type: EntityTypes;
  items: IStockOrderSupplyChoosedItem[];
}

export interface IStockChoosedOrderSupplyTableEmit {
  (e: 'unmount-delete-item', id: number): void;
  (e: 'unmount-change-item', data: { id: number; myQuantity: number }): void;
}

export interface IModelAddProviderOrderSupplyEmit extends IYModalEmit {
  (e: 'unmount-create', delivery: ModelDeliveries): void;
}

export interface IModalAddProviderOrderSupplyProps
  extends IYModal,
    IDataTestidProp {
  switchesType?: EnumEntityDeliveryItem[];
  selectedItems?: (TRecourceEntity & { myQuantity?: number })[];
}
