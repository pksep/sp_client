import {
  EntityTypes,
  IzdType,
  ModelMarks,
  ModelOperation,
  ModelProductDeficit,
  ModelStockOrder,
  ModelStockOrderItem,
  ModelTypeOperation,
  ProductionOperationType,
  StatusStockOrderEnum
} from '@pksep/zod-shared';

import type { IDataTestidProp } from '@/utils/types/types';
import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import { IModelStockOrderItem } from '@/stores/interfaces/stock-order';

export enum TypeComing {
  metalloworking = 'Металлообработка',
  provider = 'Поставщики',
  assembly = 'Сборка'
}

export enum AssemblyTypeIzdEnum {
  cbed = IzdType.cbed,
  prod = IzdType.product
}

export interface IModalEditTreatmentProps extends IDataTestidProp {
  treatment: any;
  type_treatment: string;
}

export interface IModalMarkProps extends IDataTestidProp {
  open?: boolean;
  maxByComplect?: number;
  isHideComplet?: boolean;
  operationId?: number;
  id?: number;
  typeIzd?: ProductionOperationType;
  tOperationId?: number;
  markId?: number;
  update?: boolean;
  productionTaksId?: number;
}

export interface IModalNeedShipmentsToScladProps
  extends IDataTestidProp,
    IYModal {
  type: IzdType | undefined | null;
  id: number | null | undefined;
  acess?: boolean;
}

export interface IBelonginItem {
  id: number;
  name: string;
  designation: string;
  type: IzdType;
  typeLabel: string;
  shipmentsCount: number;
  productionOrdered: number;
  needsForIzd: number;
  needsForIzdSclad: number;
  popovers: {
    value: string;
    function: () => void;
  }[];
}

export interface IModalNormTimeOperationProps extends IDataTestidProp {
  type: IzdType.cbed | 'det' | IzdType.product;
  izdelie: any;
}

export interface IDeliverieToIzed {
  id: number;
  numberOrder: string;
  dateCreated: string;
  countEntityInDelivery: number;
  shippedEntityInDelivery: number;
  company: {
    id: number;
    name: string;
  };
}

export interface IModalShComplitList extends IDataTestidProp, IYModal {
  shipmentId?: number;
  dataTestid?: string;
}

export interface IModalShipmentsToIzedProps extends IDataTestidProp {
  open?: boolean;
  id: number | null;
  type: EntityTypes | IzdType | null;
  onlyByerOrder?: boolean;
  acess?: boolean;
}

export interface IModalShipmentsToIzedEmit
  extends IYModalEmit,
    IModalStockOrderSubEmit {}

export interface IModalStartProductionProps extends IDataTestidProp, IYModal {
  parametrs: {
    izd: any | ModelProductDeficit;
    type: IzdType;
  } | null;
  acess?: boolean;
}

export type TModalStartProductionSave<T> = T & { myQuantity: string };

export interface IModalStartProductionEmit<T = any | ModelProductDeficit> {
  (e: 'unmount-close'): void;
  (e: 'unmount-save', res: TModalStartProductionSave<T>[]): void;
}
export type TModalStockOrderType = 'show' | 'edit';
export interface IModalStockOrderProps extends IDataTestidProp, IYModal {
  stockOrderId: number | null;
}

export interface IModalStockOrderSubEmit {
  (e: 'unmount-delete-stock-order', stockOrder: ModelStockOrder): void;
  (
    e: 'unmount-delete-stock-order-item',
    stockOrderItem: ModelStockOrderItem
  ): void;
  (
    e: 'unmount-change-stock-order-item',
    newStockOrder: ModelStockOrderItem,
    oldStockOrder: ModelStockOrderItem
  ): void;
}

export interface IModalStockOrderEmit extends IModalStockOrderSubEmit {
  (e: 'unmount-close'): void;
}

export interface IModalWorkersForIzdProps extends IDataTestidProp, IYModal {
  type: IzdType;
  izd?: { id: number; name: string; designation?: string } | null;
  access?: boolean;
}

export interface IModalWorkersForIzdEmit extends IYModalEmit {
  (e: 'unmount-update', izdId: number): void;
  (e: 'unmount-delete-all'): void;
}

export interface IModalWorkingsOperationsProps
  extends IYModal,
    IDataTestidProp {
  isType: ProductionOperationType;
  workingArr?: any[];
  onlySelected?: boolean;
}

export interface IModalWorkingsOperationsEmits extends IYModalEmit {
  (e: 'unmount-operations', oper: ModelTypeOperation): void;
}

export interface IOperationPathInfoProps extends IDataTestidProp {
  isAssembly?: boolean;
  tp: any;
  izdeles: any;
  metaloworkingId?: number;
}

export interface IOperationPathInfoEmit {
  (e: 'unmount-operation', operation: ModelOperation): void;
  (e: 'unmount-mark', mark: ModelMarks): void;
  (e: 'unmount-ban-mark', mark: ModelMarks): void;
  (e: 'unmount-change-operations', newOperations: ModelOperation[]): void;
}

export interface ISelectTypeComingProps extends IDataTestidProp {
  typeComing: TypeComing;
}

export type TTableStockOrderItemBadgesType = 'green' | 'pink' | 'blue';

export interface ITableStockOrderItem
  extends IModelStockOrderItem,
    IDataTestidProp {
  isSelected: boolean;
  status: StatusStockOrderEnum;
  isDisabled: boolean;
}

export interface IComputedTableStockOrderItem extends ITableStockOrderItem {
  statusLabel: string;
  statusBadgesType: TTableStockOrderItemBadgesType;
}

export interface ITableStockOrderItemsProps extends IDataTestidProp {
  items: IModelStockOrderItem[];
  numberOrder: string;
}

export interface ITableStockOrderItemsEmit {
  (e: 'unmount-select', ids: number[]): void;
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-changed-items', changed: ITableStockOrderItem[]): void;
}

export interface ITableShipmentsList {
  rowSpan?: number;
  numberComplit?: string;
  dateShipmentsFakt?: string;
  numberOrder?: string;
  kol?: number;
  id?: number;
}
