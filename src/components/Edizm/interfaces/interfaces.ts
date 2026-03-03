import { ISectionTable } from '@/components/BaseTable/interface/interface';

export interface IEdizmTable {
  headers: [string, string];
  sections: ISectionTable<[string, string]>[];
}
