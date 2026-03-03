import type {
  ModelAssembleComing,
  ModelAssembleKit,
  ModelDocuments,
  ModelWaybill,
  ModelWaybillProduct,
  ParentTypeEnum,
  EntityTypes,
  UnitsEnum,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import {
  ITableEmit,
  ITableItemSelected,
  IYModal,
  IYModalEmit
} from '@/UI/interfaces/interfaces';
import { RecourcesEntityEnum } from '@/utils/enums';
import {
  IOrderTooltip,
  TOrderTypeTooltip
} from '@/components/Sclad/Order/interface';

export interface IModalKitsListProps extends IDataTestidProp, IYModal {
  assemblyId: number | null;
  maxCreateQuantity?: number;
  kits: IKitAssemble[] | undefined;
}

export interface IModalKitsListEmit extends IYModalEmit {
  (e: 'unmount-save', kit: IKitAssemble[]): void;
}

export interface IKitAssemble extends ModelAssembleKit {
  countToReceived: number;
  user: string;
}

export interface ITableKitAssemble extends IKitAssemble, ITableItemSelected {
  isDisabled: boolean;
}

export interface IKitTableProps extends IDataTestidProp {
  kits: IKitAssemble[];
  maxCreateQuantity?: number;
}

export interface IKitTableEmit {
  (e: 'unmount-change', kits: IKitAssemble[]): void;
}

export interface IWaybillTemplateModalProps extends IDataTestidProp, IYModal {
  description: string;
  documents: ModelDocuments[];
  isEdit?: boolean;
}

export interface IWaybillTamplateModalEmit extends IYModalEmit {
  (e: 'unmount-description', value: string): void;
  (e: 'unmount-documents', documents: ModelDocuments[]): void;
}

export interface IModalUpComingProps extends IDataTestidProp, IYModal {
  order?: any;
  waybillId?: number;
  dataTestid?: string;
}

export interface IModalUpComingEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-save', waybill: ModelWaybill): void;
}

export interface IComingToScladTable extends IDataTestidProp {
  waybills: ModelWaybill[];
}

export interface IComingToScladTableEmit {
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-scroll', event: Event): void;
}

export type TComingToScladWaybillProvider =
  | 'green'
  | 'blue'
  | 'violet'
  | 'default';

export interface IComingToScladWaybill extends ModelWaybill {
  arrivalDate: string;
  providerName: string;
  providerType: TComingToScladWaybillProvider;
  titleFile: ModelDocuments | null;
  tooltips: IOrderTooltip[];
  tooltipType: TOrderTypeTooltip;
  tooltipTotalSum: number;
  sum: string;
}

export interface IComingToScladWaybillWithActions
  extends IComingToScladWaybill {
  popover: {
    value: string;
    function: () => void;
  }[];
}

export interface IUpComingTableProps extends IDataTestidProp {
  items: ModelWaybillProduct[];
  type?: WaybilTypeComingEnums;
}

export interface IModalComingProps extends IYModal, IDataTestidProp {
  parentData?: {
    parentType: ParentTypeEnum;
    parentId: number;
  };
  kolNeed?: { id: number; kolForIzd: number }[];
}
export interface IModalComingEmit extends IYModalEmit {}

export interface IModalAddNewWaybillProps extends IYModal, IDataTestidProp {
  type: WaybilTypeComingEnums;
  parentData?: {
    parentType: ParentTypeEnum;
    parentId: number | null;
  };
  kolNeed?: { id: number; kolForIzd: number }[];
}
export interface IModalAddNewWaybillEmit extends IYModalEmit {
  (e: 'unmount-create', waybill: ModelWaybill): void;
}

export interface IComing extends Omit<ModelAssembleComing, 'type'> {
  isSelected: boolean;
  countParish: number;
  type: EntityTypes;
  discontinued: boolean;
  attention: boolean;
  // для сборок массив выбранных наборов и их количества
  kitsSelected?: { id: number; count_to_received: number }[];
}

export interface IComingWithPopover extends IComing {
  isSelected: boolean;
  popover: {
    value: string;
    function: () => void;
  }[];
}

export interface IComingTableProps extends IDataTestidProp {
  comings: IComing[];
  hideIds?: number[];
  type: WaybilTypeComingEnums.metal | WaybilTypeComingEnums.cbed;
}

export interface IComingTableEmit extends ITableEmit {
  (e: 'unmount-select', coming: IComing[]): void;
  (e: 'unmount-select-kits', id: number): void;
}

export interface IComingSelectedTableProps extends IDataTestidProp {
  comings: IComing[];
  type: WaybilTypeComingEnums;
}

export interface IComingSelectedTableEmit extends ITableEmit {
  (e: 'unmount-delete', id: number): void;
  (e: 'unmount-select-kits', assembleId: number): void;
}

// table provider

// TODO при разработке бэка поменять на extends ModelProvider
export interface IProviderItem {
  id: number;
  name: string;
  unitType: UnitsEnum;
  countParish: number;
  sum: number;
  note: string;
  type: RecourcesEntityEnum;
  ava_path?: string;
}

export type TProviderDirectionType =
  | 'all'
  | 'forDetal'
  | 'buying'
  | 'consumables';

export interface IComingProviderItemWithSelect extends IProviderItem {
  isSelected: boolean;
}

export interface IComingProviderTableProps extends IDataTestidProp {
  items: IProviderItem[];
  hideIds?: number[];
  provider?: number | null;
}

export interface IComingProviderTableEmit extends ITableEmit {
  (e: 'unmount-select', coming: IProviderItem[]): void;
}
export interface IComingProviderSelectedTableProps extends IDataTestidProp {
  comings: IProviderItem[];
}

export interface IComingProviderSelectedTableEmit extends ITableEmit {
  (e: 'unmount-delete', id: number): void;
}
