import { OperationTehCutType } from '@/views/Settings/enum';
export type TRoleCategoryKey =
  | 'base'
  | 'settings'
  | 'production'
  | 'sclad'
  | 'others';
export type TRoleCategory = Record<
  TRoleCategoryKey,
  {
    values: string[];
    title: string;
  }
>;

export interface IOperationTehOption {
  id: number;
  name: string;
  preparatory: boolean;
  auxiliary: boolean;
  main: boolean;
  CNC: boolean;
  cut: OperationTehCutType | null;
  usersId: number[];
  metaloworking: boolean;
  assembly: boolean;
  sclad: boolean;
  preTimeMinute: number;
  helperTimeMinute: number;
  equipmentIds: number[];
}
