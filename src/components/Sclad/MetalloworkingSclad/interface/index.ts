import { ITableEmit, ITableProps } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';

export interface IMetalloworkingScladTableItem {
  number: number;
  image: string;
  designation: string;
  name: string;
  orderedByProduction: number;
  ordered: number;
  dateByUrgency: string;
  dateShipment: string;
  demand: number;
  minRemainingDeficit: number;
  countOnWarehouse: number;
  operations: number;
  readness: number;
}

export interface IMetalloworkingScladExtensionTableItem
  extends Omit<IMetalloworkingScladTableItem, 'number'> {
  id: number;
  entityId: number;
  description: string;
  attention: boolean;
  discontinued: boolean;
}

export interface IMetalloworkinScladTableItemWithActions
  extends IMetalloworkingScladExtensionTableItem {
  isSelected: boolean;
  popovers: { value: string; function: () => void }[];
}

export interface IMetalloworkingScladTableProps
  extends ITableProps<keyof IMetalloworkingScladTableItem>,
    IDataTestidProp {
  items: IMetalloworkingScladExtensionTableItem[];
}

export interface IMetalloworkingScladTableEmit extends ITableEmit {
  (e: 'unmount-select', ids: number[]): void;
  (e: 'unmount-update', detalId: number): void;
  (e: 'unmount-delete-all', metalloworkingId: number): void;
}
