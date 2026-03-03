import {
  ITableEmit,
  ITableItemPopover,
  ITableItemSelected,
  ITableItemState,
  ITableProps
} from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import { IUnitsMeasurement } from '@pksep/zod-shared';

export interface IModalMaterialParentProps extends IDataTestidProp {
  mat_id: number;
}

export interface IModalShipmentsToMaterialProps extends IDataTestidProp {
  izd: any;
  shipments?: any[];
}

export interface ITableMaterialProps extends IDataTestidProp {
  type_view: string;
  sortByWorkings: string;
}

export interface IDeficitMaterialUnitItem {
  myQuantity: number;
  deficitWithProduction: number;
  realReamining: number;
  ordered: number;
  measurementId: number;
  measurement: string;
  deficit: number;
  demand: number;
  remaining: number;
  takingAccountEntity: number;
  status: string;
  statusType: 'red' | 'green';
  minRemaining: number;
  recommendedRemaining: number;
}

export interface IDeficitMaterialItem extends ITableItemState {
  id: number;
  name: string;
  dateUrgency: string;
  dateShipment: string;
  primaryUnitId: number;
  unitItems: IDeficitMaterialUnitItem[];
  originUnits: IUnitsMeasurement[];
}

export interface IDeficitMaterialItemWithActions
  extends IDeficitMaterialItem,
    ITableItemPopover,
    ITableItemSelected {}

export interface IDeficitMaterialTableProps
  extends IDataTestidProp,
    ITableProps {
  items: IDeficitMaterialItem[];
}

export interface IDeficitMaterialTableEmit extends ITableEmit {
  (e: 'unmount-select', ids: IDeficitMaterialItem[]): void;
}
