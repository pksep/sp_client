import type { IDataTestidProp } from '@/utils/types/types';
import type { EnumCompanyType, ModelCompany } from '@pksep/zod-shared';

export interface ITableBuyerProps extends IDataTestidProp {
  attention: boolean;
  hide_filter_responsibil: boolean;
}

export interface IModalBaseBuyerProps extends IDataTestidProp {}
export interface IModalListBuyerProps extends IDataTestidProp {
  defaultBuyer: ModelCompany | null;
  typeCompany?: EnumCompanyType;
}
