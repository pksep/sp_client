import { IRole } from '@/stores/interfaces/roles/interface';
import { RequisiteUserZodType } from '@pksep/zod-shared';

export interface IUser {
  id: number;
  login: string;
  note: string;
  serviceNumber: string;
  initial: string;
  role?: string | null;
  image?: string;
  ban: boolean;
}
export type TCroppedUser = Pick<IUser, 'id' | 'serviceNumber' | 'login' | 'initial'>;

export interface IFullUser extends IUser {
  requisites: RequisiteUserZodType[];
  createdAt: string;
  updatedAt: string;
}
export interface IUserData extends IFullUser { }
