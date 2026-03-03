import { ModelRole } from '@pksep/zod-shared';

export type TDefaultAccessKey =
  | 'baseProduct'
  | 'workResult'
  | 'baseCbed'
  | 'baseDetal'
  | 'baseMaterial'
  | 'baseTools'
  | 'baseEquipment'
  | 'baseTech'
  | 'baseProvider'
  | 'baseBuyer'
  | 'baseFile'
  | 'issueShipments'
  | 'sclad'
  | 'metalloworking'
  | 'assembly'
  | 'brak'
  | 'trash'
  | 'writeOff'
  | 'raport'
  | 'complaint'
  | 'archive'
  | 'settings'
  | 'techProcess'
  | 'operations'
  | 'marks'
  | 'actions'
  | 'production';

export interface IAccess {
  changeEverything: boolean;
  changeYour: boolean;
  read: boolean;
  title: string;
  childrens?: TAccess;
}

export type TAccess = Record<string, IAccess>;
export type TAccesseWithOutChildrens = Record<
  string,
  Omit<IAccess, 'childrens'>
>;
export type TDefaultAccess = Record<TDefaultAccessKey, IAccess>;

export interface IRole extends ModelRole {
  accesses: TDefaultAccess;
}
