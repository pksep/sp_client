import { IFilterBaseDetal } from '@/components/BaseDetal/interfaces/interfaces';
import { IListType } from '@/layouts/interfaces/interfaces';
import { IYModal } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import { ModelCbed } from '@pksep/zod-shared';

export interface IListCbedType extends IListType {}

export interface IModalBaseCbedProps extends IDataTestidProp, IYModal {
  getListCbed?: boolean;
  listCbed?: IListCbedType[];
  getOne?: boolean;
  relativeCbedId?: number;
  parentCbeds?: ModelCbed[];
}

export interface IModalCbedProps extends IDataTestidProp {
  id?: number | null;
  open?: boolean;
}

export interface ITableCbedProps extends IDataTestidProp {
  listCbed?: IListCbedType[];
  idsToIgnore?: number[];
  filterParams?: IFilterBaseDetal;
  light?: boolean;
  status?: 'active' | 'passive' | null;
  enableDiscontinuedView?: boolean;
  refetchData?: boolean;
}

export interface IEditModals extends IDataTestidProp {}
