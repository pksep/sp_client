import { ModelProviders } from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalAddContactProps extends IDataTestidProp {
  parametrs: any;
}

export interface IModalProviderProps extends IDataTestidProp {
  allProvider: any[];
  getProvider?: boolean;
}

export interface ITableMaterialFilterProps {
  providerId: number;
  width?: number;
}

export interface ITableMaterilaProps {
  width?: number;
}

export interface ITableProviderProps {
  attention?: boolean;
  hide_filter_responsibil?: boolean;
  materialProviders?: any[];
  selectedProviders?: ModelProviders[];
}

export interface IGeneralTableProviderProps {
  allProvider: any[];
}

export interface IAttachProviderComponent extends IDataTestidProp {
  editable?: boolean;
}
