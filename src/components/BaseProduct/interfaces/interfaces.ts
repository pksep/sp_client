import { IFilterBaseDetal } from '@/components/BaseDetal/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import { ActionEntityTypes } from '@pksep/zod-shared';

export interface IModalBaseProductAllProps extends IDataTestidProp {
  selectIsMany?: boolean;
  isShowDetal?: boolean;
  isOne?: boolean;
  list?: Array<any>;
  enum: string;
  open?: boolean;
}

export interface IModalBaseProductNewProps extends IDataTestidProp {
  selectIsMany?: boolean;
  isShowDetal?: boolean;
  list?: Array<any>;
  open?: boolean;
}

export interface IModalComplectProps extends IDataTestidProp {
  type: ActionEntityTypes;
  id: number;
}

export interface IModalProductProps extends IDataTestidProp {
  id?: number | null;
  open?: boolean;
}

export interface IModalProductListProps extends IDataTestidProp {
  cbeds?: any[];
  products?: any[];
  typeInSpetifications?: 'cb' | 'det';
  childId?: number;
}

export interface ITableProductProps extends IDataTestidProp {
  width?: string;
  light?: boolean;
  filterParams?: IStateFilterProduct;
  enableDiscontinuedView?: boolean;
}

export interface ITableProductNewProps extends IDataTestidProp {
  light?: boolean;
  filterParams?: IStateFilterProduct;
  status?: 'active' | 'passive' | null;
  enableDiscontinuedView?: boolean;
  idsToIgnore?: number[];
}

export interface IStateFilterProduct extends IFilterBaseDetal {}
