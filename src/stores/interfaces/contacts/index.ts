import { IShortCompany } from '@/stores/interfaces/company';
import { EnumCompanyType, ModelContact } from '@pksep/zod-shared';

export interface IContactWithCompany extends ModelContact {
  companies: IShortCompany[];
  type: EnumCompanyType;
  createdAt: string;
}
