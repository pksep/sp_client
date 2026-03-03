import { EnumCompanyType } from '@pksep/zod-shared';

export interface IShortCompany {
  id: number;
  attention: boolean;
  name: string;
  type: EnumCompanyType;
}
