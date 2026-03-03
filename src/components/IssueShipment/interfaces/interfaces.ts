import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import {
  IzdType,
  ModelProduct,
  ModelShipments,
  statusShipment
} from '@pksep/zod-shared';

import type { IDataTestidProp } from '@/utils/types/types';
import { IYModal } from '@/UI/interfaces/interfaces';

export type modelsInclude =
  | IzdType.cbed
  | IzdType.product
  | IzdType.detal
  | IzdType.material;

export interface IModalKomplectProps extends IDataTestidProp, IYModal {
  shipmentId?: number | null;
  change_complect?: any;
  is_change_komplit?: boolean;
  shipments?: any;
}

export interface IModalComplectProps extends IDataTestidProp {
  selectProduct?: ModelProduct | null;
  inEditor?: boolean;
  kol?: number;
  shipment?: ModelShipments;
}

export interface IModalShipmentsProps extends IDataTestidProp, IYModal {
  idShipments?: number | null;
  shipmentSclad?: boolean;
}

export interface IModalShipmentsEmit {
  (e: 'unmount-close'): void;
}

export interface IModalShipmentsListProps
  extends IShipmentsListTableProps,
    IDataTestidProp {}

export interface IPrintComplectProps extends IDataTestidProp {
  shipments?: any;
}

export interface IShComplitProps extends IDataTestidProp {
  sh_complit_id: number;
}

export interface IShipmentsListTableProps extends IDataTestidProp {
  modelsInclude?: modelsInclude[];
  byCustomer?: OrderTypeEnum[];
  showProductName?: boolean;
  showTooltip?: boolean;
  showBuyerName?: boolean;
  width?: string;
  musiltiSelect?: boolean;
}

export interface IShipmentsTableProps extends IDataTestidProp {
  isSclad?: boolean;
  range?: {
    start: string;
    end: string;
  } | null;
  shipmentSclad?: any;
  parentId?: number;
  isShowKitRemnants?: boolean;
  shipmentStatus?: statusShipment[];
  buyerId?: number | null;
  shipments?: ModelShipments[];
  inModal?: boolean;
  enableSelecting?: boolean;
  deleteIcon?: boolean;
}

export interface IShipmentsTableBlockProps extends IDataTestidProp {
  isSclad?: boolean;
  isShowKitRemnants?: boolean;
  isShowPlus?: boolean;
  enableSelecting?: boolean;
}

export interface ISortStatusProps extends IDataTestidProp {
  status_on?: statusShipment[];
}

export interface ITableComplectScladProps extends IDataTestidProp {
  shipmentsArr?: any[];
  shipmentSclad?: boolean;
  is_print?: boolean;
}

export interface ITableKomplectProps extends IDataTestidProp {
  shipmentsArr?: any[];
  no_set: boolean;
  fixed_table?: string;
  cheked_show?: boolean;
  remove_show?: boolean;
  select_sh?: number;
  return_dbclick?: boolean;
  is_print?: boolean;
  is_search?: boolean;
  pagination_offset?: number;
}

export interface IUrgencyCalendar {
  date: string | null;
  shipmentId: number;
}

export interface IShipmentsHeaderProps extends IDataTestidProp {}
