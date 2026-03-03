import { ActionsEnum } from '@/layouts/enums/enums';
import { IYModal } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { IzdType, OrderTypeEnum } from '@pksep/zod-shared';

export interface IOrderFilterTableItem {
  id: number;
  name: string;
  urgentDate: string | Date;
  planeDate: string | Date;
  productName?: string;
  buyerName?: string;
}

export interface IOrderFilterTableItemWithSelect extends IOrderFilterTableItem {
  selected: boolean;
}
export interface IOrderFilterTableProps extends IDataTestidProp {
  items: IOrderFilterTableItem[];
  selectedIds?: number[];
  isSingle?: boolean;
  isShowVerticalScroll?: boolean;
  typeEntity?: OrderTypeEnum;
}

export interface IOrderFilterTableEmit {
  (e: 'unmount-select', ids: number[] | null): void;
  (e: 'unmount-search', search: string): void;
  (e: 'unmount-click', id: number): void;
  (e: 'unmount-scroll', event: Event): void;
}

export interface IOrderFilterTableRowProps extends IDataTestidProp {
  item: IOrderFilterTableItemWithSelect;
}

export interface IOrderFilterTableRowEmit {
  (
    e: 'unmount-select',
    item: IOrderFilterTableItemWithSelect,
    isSelected: boolean
  ): void;
  (e: 'unmount-click', id: number): void;
}

export interface IOrderFilterTooltipProps {
  product?: string;
  buyer?: string;
}

export interface IOrderFilterTooltipState {
  isShow: boolean;
  isMouseEnter: boolean;
  timeout: ReturnType<typeof setTimeout> | null;
  element: HTMLElement | null;
}

export interface IUseOrderShipments {
  isLight?: boolean;
  scrollSelector?: string;
  modelsInclude?: IzdType[];
}

export interface IOrderFilterSettingsEmit {
  (e: 'unmount-select', ids: number[]): void;
}

export interface IOrderFilterProps extends IDataTestidProp {
  typeEntity?: OrderTypeEnum;
  selectedIds?: number[];
  isShowVerticalScroll?: boolean;
  accessTypeEntity?: OrderTypeEnum[];
  isSingle?: boolean;
  subtypeEntity?: IzdType[];
}

export interface IOrderFilterEmit {
  (e: 'unmount-select', ids: number[]): void;
  (e: 'unmount-type', typeEntity: OrderTypeEnum): void;
  (e: 'unmount-open', open: boolean): void;
}

export type TOrderModalType = ActionsEnum.show | ActionsEnum.update;

export interface IOrderModalProps extends IYModal {
  type?: TOrderModalType;
}

export interface IOrderModalEmit {
  (e: 'unmount-close'): void;
}
