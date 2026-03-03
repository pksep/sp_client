import {
  ActionEntityTypes,
  AssembleStatus,
  EntityTypes,
  ModelAssemble,
  ModelOperation
} from '@pksep/zod-shared';

import type { IDataTestidProp, TableHeaderConfig } from '@/utils/types/types';
import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';

export interface IComplectationTableProps extends IDataTestidProp {
  entity: any;
  collected?: number;
  techProcessId?: number;
  entityType?: ActionEntityTypes;
}

export interface IModalOperationPathProps extends IDataTestidProp, IYModal {
  assembleId?: number | null;
}

export interface IModalOperationPathEmit extends IYModalEmit {
  (e: 'unmount-save', assemble: ModelAssemble): void;
  (e: 'unmount-change-options', operations: ModelOperation[]): void;
}

export interface ITableOperationProps extends IDataTestidProp {
  tableHeader: TableHeaderConfig;
  tableBody: IAssemblyTableOperationBodyItem[];
  selected?: Set<number | string>;
  isAssembly?: boolean;
}

export interface ITableOperationBodyProps extends IDataTestidProp {
  operationId: number;
  operationName: string;
  setResponsibleUsers?: boolean;
}

export interface IAssemblyKitByParent extends IDataTestidProp, IYModal {
  entityId: number | null | undefined;
  entityType: ActionEntityTypes | null | undefined;
}
export interface ITableOperationEmits {
  (e: 'unmount-search', str: string): void;
  (e: 'unmount-pagination', event: Event): void;
}

export interface IAssemblyTableOperationBodyItem {
  id?: number;
  number?: number;
  entityId?: number;
  type?: EntityTypes;
  ban?: boolean;
  image?: string;
  name?: string;
  discontinued?: boolean;
  attention?: boolean;
  articl?: string;
  count?: number;
  dateByUrgency?: string;
  datePlanOrdered?: string;
  operations?: number;
  status: AssembleStatus;
  statusBadgesType: 'orange' | 'blue' | 'green';
  maked?: number;
  remainder?: number;
  preTime?: number;
  auxTime?: number;
  mainTime?: number;
  marks?: {
    id: number;
    dateExecution: string;
    countOfComplete?: number;
    executor: string;
    description?: string;
    kol?: number;
    brak?: boolean;
    quantityShipped?: number;
  }[];
  description?: string;
  current?: {
    id?: number;
    inx?: number;
    maxCreateByComplect: number;
  };
}

export interface ITableAssemblyKit {
  id: number;
  numberKit: string;
  complited: number;
  received: number;
}

export interface ITableAssemblyKitItem {
  id: number;
  designation: string;
  name: string;
  type: string;
  kits: ITableAssemblyKit[];
}

export interface ITableAssemblyKitProps extends IDataTestidProp {
  items: ITableAssemblyKitItem[];
}

export interface ITableAssemblyShipmentOrderItem {
  id: number;
  numberOrder: string;
  dateUrgency: string;
  dateShipments: string;
  companyName: string;
  quantity: number;
}

export interface ITableAssemblyStorageOrderItem {
  id: number;
  numberOrder: string;
  remainingQuantity: number;
}

export interface ITableAssemblyOrdersProps extends IDataTestidProp {
  shipemntOrders: ITableAssemblyShipmentOrderItem[];
  storageOrders: ITableAssemblyStorageOrderItem[];
  totalShipmentCount: number;
  totalStorageCount: number;
}
