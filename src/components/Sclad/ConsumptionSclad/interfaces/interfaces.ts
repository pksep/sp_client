import type { IDataTestidProp } from '@/utils/types/types';
import { ITableEmit, IYModal } from '@/UI/interfaces/interfaces';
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

export interface IConsumptionScladTableProps {
  orders: IConsumptionOrder[];
}

export interface IUnmountSaveExpenditureWaybill {
  expenditure: number;
  waybill: ModelWaybill;
}

export interface IConsumptionScladTableEmit extends ITableEmit {
  (e: 'unmount-save-waybill', data: IUnmountSaveExpenditureWaybill): void;
}

export interface IModalExpendituresComplectPropsItem {
  entityId: number;
  entityType: PositionItemType;
}

export interface IModalExpendituresComplect extends IDataTestidProp, IYModal {
  entityType?: PositionItemType;
  entityId?: number;
}

export interface IExpendituresComplectationItem {
  designation: string;
  name: string;
  count: number;
  price: number;
  description?: string;
  attention?: boolean;
  discontinued?: boolean;
}

export interface IExpendituresComplectationProps extends IDataTestidProp {
  items: IExpendituresComplectationItem[];
}
