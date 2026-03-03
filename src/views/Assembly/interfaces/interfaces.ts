import { IDataTestidProp } from '@/utils/types/types';
import { AssembleIzdEnum } from '@pksep/zod-shared';

export interface AssembleTableBodyItem {
  number?: number;
  id?: number;
  cbedId?: number;
  discontinued?: boolean;
  image: string;
  type?: AssembleIzdEnum;
  designation: string;
  description?: string;
  name?: string;
  ordered?: number;
  dateByUrgency: string;
  datePlanOrdered: string;
  operations: number;
  completionPercent: number;
  collected?: number;
  completionToBuild: string;
  timeComplete?: number;
  orderedByPz?: number;
  orderDemand?: number;
  deficit?: number | string;
  countOfSclad: number;
  quantityToComplect?: number;
}

export type TableHeaderItems = Array<{
  label: string;
  labelTooltip?: string;
}>;

export enum AssemblyTableTypeEnum {
  assembly = 'assembly',
  assemblySclad = 'assemblySclad'
}

export interface IAssemblyTemplateProps extends IDataTestidProp {
  type: AssemblyTableType;
}
