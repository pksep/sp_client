import { IModalStockOrderSubEmit } from '@/components/Sclad/interfaces/interfaces';
import {
  ITableItemPopover,
  ITableItemSelected,
  ITableItemState,
  ITableProps
} from '@/UI/interfaces/interfaces';
import {
  detalParametrsField,
  ModelDocuments,
  ModelTechProcess
} from '@pksep/zod-shared';

export interface IDeficitDetalTableItem extends ITableItemState {
  id: number;
  designation: string;
  name: string;
  dateUrgency: string;
  datePlane: string;
  deficit: number;
  demand: number;
  quantity: number;
  quantityWithCbedAndProduct: number;
  status: string;
  statusType: TDetalDeficitStatus;
  minRemaining: number;
  recommendedRemaining: number;
  cnc: string;
  normalTime: string;
  myQuantity: number;
  productionOrdered: number;
  deficitTakeIntoAccount: number;
  realRemaining: number;
  techProcess?: ModelTechProcess;
  document: ModelDocuments[];
  parametrs: detalParametrsField;
  shipmentsCount: number;
}

export interface IDeficitDetalTableItemWithAction
  extends IDeficitDetalTableItem,
    ITableItemPopover,
    ITableItemSelected {}

export interface IDeficitDetalTableProps extends ITableProps {
  detals: IDeficitDetalTableItem[];
}

export interface IDeficitDetalTableEmit extends IModalStockOrderSubEmit {
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-click', id: number): void;
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-select', items: IDeficitDetalTableItemWithAction[]): void;
  (e: 'unmount-open-description', description: string): void;
  (e: 'unmount-open-order', id: number): void;
  (e: 'unmount-open-detal', id: number): void;
  (e: 'unmount-open-tech-process', detal: IDeficitDetalTableItem): void;
}

export type TDetalDeficitStatus = 'green' | 'red';
