import { TypeCategoryEnum } from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface ISelectTypeObjectProps extends IDataTestidProp {
  items: any[];
  typeCategory?: TypeCategoryEnum;
}
