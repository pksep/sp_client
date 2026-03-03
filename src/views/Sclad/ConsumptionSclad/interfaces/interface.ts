import { ITableEmit } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import {
  ExpenditureTypeEnum,
  ModelWaybill,
  PositionItemType
} from '@pksep/zod-shared';
import { IPopoverOption } from 'sep-yui/dist/components/Popover/interface/interface';

export interface IConsumptionItem {
  entityId: number;
  entityType: PositionItemType;
  numberOrder: string;
  typeLabel: string;
  name: string;
  count: number;
  consumator: string;
  consumatorId: number | null;
  discontinued: boolean;
  attention: boolean;
  shipmentsId?: number;
  description?: string;
}

export interface IConsumptionOrder {
  id: number;
  orderId: number; // waybill | shComplit
  date: string;
  base: string;
  baseId: number | null;
  items: IConsumptionItem[];
  type: ExpenditureTypeEnum;
}

export interface IConsumptionTableOrder
  extends Omit<IConsumptionOrder, 'items'> {
  items: (IConsumptionItem & { popover: IPopoverOption[] })[];
}

export interface IConsumptionScladTableProps extends IDataTestidProp {
  orders: IConsumptionOrder[];
}

export interface IUnmountSaveExpenditureWaybill {
  expenditure: number;
  waybill: ModelWaybill;
}

export interface IConsumptionScladTableEmit extends ITableEmit {
  (e: 'unmount-save-waybill', data: IUnmountSaveExpenditureWaybill): void;
}
