import { EnumCompanyType } from '@pksep/zod-shared';

export interface ITableCompanyProps {
  params: {
    isSortedByAttention?: boolean;
    isSortedByDate?: boolean;
    isSortedByOwn?: boolean;
    filterByTypes?: EnumCompanyType[];
  };
}
