import { IShortCompany } from '@/stores/interfaces/company';

export interface IOneContactDto {
  id: number;
  companies: IShortCompany[];
}
