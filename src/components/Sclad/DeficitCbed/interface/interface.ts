import { IModalStockOrderSubEmit } from '@/components/Sclad/interfaces/interfaces';
import {
  IAttentionState,
  IDiscontinuedState,
  ITableEmit,
  ITableItemPopover,
  ITableItemSelected,
  ITableProps
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { EntityCommonSpecificationArray } from '@pksep/zod-shared';

export interface IDeficitCbedTableProps extends ITableProps, IDataTestidProp {
  items: IDeficitCbedItem[];
}

export interface IDeficitCbedTableEmit
  extends ITableEmit,
    IModalStockOrderSubEmit {
  (e: 'unmount-select', items: IDeficitCbedTableItem[]): void;
}

export interface IDeficitCbedItem extends IAttentionState, IDiscontinuedState {
  id: number;
  designation: string;
  name: string;
  dateByUrgency: string;
  dateByShipment: string;
  deficit: number;
  demand: number;
  remaining: number;
  status: 'Заказано' | 'Не заказано';
  statusType: 'red' | 'green';
  minRemaining: number;
  recommendedRemaining: number;
  timeNorm: string;
  myQuantity: number;
  orderedByProduction: number;
  realRemaining: number;
  shipmentsCount: number;
  listCbed: EntityCommonSpecificationArray | null;
}

export interface IDeficitCbedTableItem
  extends IDeficitCbedItem,
    ITableItemPopover,
    ITableItemSelected {}
