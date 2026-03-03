import { IAttrFilesReturn } from '@pksep/zod-shared';

export interface IAttrFile extends Omit<IAttrFilesReturn, 'date'> {
  date: string;
}
