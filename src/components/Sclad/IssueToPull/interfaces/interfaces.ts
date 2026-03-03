import type { IDataTestidProp } from '@/utils/types/types';
import {
  ITableItemState,
  IYModal,
  IYModalEmit
} from '@/UI/interfaces/interfaces';
import { ModelShComplit, ModelUser } from '@pksep/zod-shared';

export interface IModalShComlitProps extends IDataTestidProp, IYModal {
  shipmentsId?: number | null;
  change_complect?: any;
  selectedShipments?: any[];
}

export interface IModalShComlitUpdateProps extends IDataTestidProp, IYModal {
  complitId: number | undefined | null;
  dataTestid?: string;
}

export interface IModalShComplitUpdateEmitTemplate {
  (e: 'unmount-update', shComplit: ModelShComplit): void;
  (e: 'unmount-comeback', shComplitId: number): void;
}

export interface IModalShComlitUpdateEmit
  extends IYModalEmit,
    IModalShComplitUpdateEmitTemplate {}

export interface IShippedItemGoods extends ITableItemState {
  id: number;
  productId: number;
  numberOrder: string;
  designation: string;
  nameOrder: string;
  nameProduct: string;
  shippedByCurrentShipments: number;
  totalShipped: number;
  remaining: number;
  dateFactShipment: string;
  collectorUser: ModelUser | null;
  nameCollector: string | null;
  controllerUser: ModelUser | null;
  nameController: string | null;
}

export type TShippedItemUser = 'collector' | 'controller';

export interface IShippedGoodsTableProps extends IDataTestidProp {
  items: IShippedItemGoods[];
}

export interface IShippedGoodsTableEmit {
  (
    e: 'unmount-change-user',
    productId: number,
    user: ModelUser | null,
    type: TShippedItemUser
  ): void;
}
