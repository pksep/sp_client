import { ITableItemPopover } from '@/UI/interfaces/interfaces';
import { IStateEntity } from '@/utils/interface';
import { IDataTestidProp } from '@/utils/types/types';
import { StockOrderType, WorkingItemType } from '@pksep/zod-shared';
import { IRangeForDatePicker } from '@pksep/yui';

export interface ITableUserByProductionEmployee {
  countPostion: number;
  countStoragePosition: number;
  countEntity: number;
  countStorageEntity: number;
  time: string;
  storageTime: string;
  operationName?: string;
}

interface ITableEntityByProductionTaskItem {
  id: number;
  name: string;
  employee: ITableUserByProductionEmployee;
  currentEmployee: ITableUserByProductionEmployee[];
}

// TableUserByProduction

export interface ITableUserByProductionTaskItem
  extends ITableEntityByProductionTaskItem {
  tabelNumber: string;
}

export interface ITableUserByProductionTaskItemWithAction
  extends ITableUserByProductionTaskItem,
    ITableItemPopover {}

export interface ITableUserByProductionTaskProps extends IDataTestidProp {
  items: ITableUserByProductionTaskItem[];
  orderType: StockOrderType;
}

export interface ITableUserByProductionTaskEmit {
  (e: 'unmount-select-user', id: number): void;
}

export interface ITableTaskByEntityItem {
  id: number;
  dateCreate: string;
  type: string;
  timeExecution: string;
  totalPercent: number;
  dateExecution: string;
  description: string;
}

export interface ITableTaskByEntityProps extends IDataTestidProp {
  items: ITableTaskByEntityItem[];
}

// TableEquipmentByProduction

export interface ITableEquipmentByProductionTaskItem
  extends ITableEntityByProductionTaskItem {}

export interface ITableEquipmentByProductionTaskItemWithAction
  extends ITableEquipmentByProductionTaskItem,
    ITableItemPopover {}

export interface ITableEquipmentByProductionTaskEmit {
  (e: 'unmount-select-equipment', id: number): void;
}

export interface ITableTaskByEquipmentItem {
  id: number;
  dateCreate: string;
  type: string;
  timeExecution: string;
  totalPercent: number;
  dateExecution: string;
  description: string;
}

export interface ITableEquipmentByProductionTaskProps extends IDataTestidProp {
  items: ITableEntityByProductionTaskItem[];
}

export interface ITableProductionResultWorkItem {
  id: number;
  tabel: string;
  name: string;
  countPosition: number;
  countEntity: number;
  executionTime: number;
}

export interface ITableProductionResultWorkProps extends IDataTestidProp {
  items: ITableProductionResultWorkItem[];
  range?: IRangeForDatePicker;
}

export interface IProductionTaskPosition extends IStateEntity {
  id: number;
  idx: number;
  entityId: number;
  entityType: WorkingItemType;
  stockOrderType: StockOrderType;
  stockOrderId: number;
  name: string;
  image: string;
  designation: string;
  numberOrder: string;
  dateUrgency: string;
  dateShipment: string;
  ordered: number;
  planedByProductionTask: number;
  accessPlaned: number;
  operations: number;
  readness: number;
  deficit: number;
  timeToProduction: string;
  myQuantity: number;
  timeToProductionMyQuantity: string;
}

export interface IProductionTaskPositionWithAction
  extends IProductionTaskPosition,
    ITableItemPopover {}

export interface IProductionTaskPositionTableProps extends IDataTestidProp {
  items: IProductionTaskPosition[];
}

export interface IProductionTaskPositionQueueItem {
  id: number;
  queue: number;
}

export interface IProductionTaskPositionTableEmit {
  (e: 'unmount-delete', id: number): void;
  (
    e: 'unmount-change-order',
    quantities: IProductionTaskPositionQueueItem[],
    newIndex: number
  ): void;
  (e: 'unmount-change-quantity', id: number, quantity: number): void;
}
