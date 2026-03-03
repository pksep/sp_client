import { IModalHistoryActionName } from '@/components/Editor/interfaces/interfaces';
import { TUserFormErrorClass } from '@/extensions/interface/interface';
import { IMarkResult } from '@/stores/interfaces/mark/interfaces';
import { IFullUser, IUserData } from '@/stores/interfaces/users';
import { IYModal } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import {
  ActionEntityTypes,
  EnumRequisitesUserType,
  ModelDocuments,
  RequisiteUserZodType
} from '@pksep/zod-shared';
import { IRangeForDatePicker, OptionsObject } from '@pksep/yui';

export interface IModalListUserProps extends IDataTestidProp {
  usersList?: number[];
  getOne?: boolean;
  openModal: boolean;
}

export interface IUserTableListProps extends IDataTestidProp {
  ids?: number[];
  isLight?: boolean;
  getOne?: boolean;
}

export interface IUserTableListNewProps extends IDataTestidProp {
  isLight?: boolean;
  users: IFullUser[];
  searchStr: string;
  selectId?: number | null;
}

export interface IUserTableListEmit {
  (e: 'unmount-choose', id: number | null): void;
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-search', value: string): void;
}
export interface IUserForm
  extends Omit<
    IFullUser,
    | 'id'
    | 'createdAt'
    | 'updatedAt'
    | 'session_id'
    | 'ban'
    | 'banReason'
    | 'image'
    | 'role'
  > {
  role: string | null;
  image?: File | null;
  newPassword?: string | null;
  passwordConfirm?: string | null;
}

export type TUsersBlockType = 'show' | 'edit' | 'create';

export interface IUsersBlockProps {
  user?: IUserData;
  type?: TUsersBlockType;
}

export interface IUsersBlockFiles {
  filebase?: number[];
  deleteFiles?: ModelDocuments[] | null;
  avatar?: File | null;
}

export interface IUsersBlockEmit {
  (e: 'unmount-cancel'): void;
  (e: 'unmount-save', form: IUserForm, files?: IUsersBlockFiles);
}

export interface IAvatarBlockProps {
  url?: string;
  alt?: string;
  isEdit?: boolean;
  width?: number;
}

export interface IAvatarBlockEmit {
  (e: 'unmount-edit', file: File): void;
}

export interface IUsersFile {
  id: number;
  name: string;
}

export interface IUsersFileWithChoose extends IUsersFile {
  choose: boolean;
}

export interface IUsersFileTableProps {
  files: IUsersFile[];
  choosedIds?: number[];
}

export interface IUsersFileTableEmit {
  (e: 'unmount-change', ids: number[]): void;
  (e: 'unmount-click-name', id: number): void;
}

export interface IModalBaseFilesEmit {
  (e: 'unmount', files: ModelDocuments[]): void;
  (e: 'unmount-close'): void;
}

export interface IUsersWorkTableProps {
  results: IMarkResult[];
}

export interface IUsersWorkTableEmit {
  (e: 'unmount-scroll', event: Event): void;
}

export interface IUserRowInfoProps {
  canDelete?: boolean;
  canEdit?: boolean;
  isShowDelete?: boolean;
  type?: 'default' | 'additional';
}

export interface IUserRowInfoEmit {
  (e: 'unmount-delete'): void;
}

export interface IUserContactInfoProps {
  canCreate?: boolean;
}

export interface IUserContactInfoEmit {
  (e: 'unmount-create'): void;
}

export interface IModalCropperdAvatar extends IYModal {
  image: File | null;
}

export interface IModalHistoryActionProps {
  type: ActionEntityTypes;
  open: boolean;
  objectId?: number;
  name: Array<IModalHistoryActionName>;
}

export interface IUserContactInfoEntity {
  isShow?: boolean;
  isEdit?: boolean;
  isCreated?: boolean;
  hasAccess?: boolean;
  user: IUserForm;
}

export interface IStableContactInfoProps extends IUserContactInfoEntity {
  errorClass: TUserFormErrorClass;
  passwordName: string;
  optionsRole: OptionsObject[];
  currentRole: OptionsObject | null;
}

export interface IStableContactInfoEmit {
  (e: 'unmount-change-role', id: string): void;
}

export interface IRequisitsContactInfoProps extends IUserContactInfoEntity { }

export interface IRequisitsContactInfoEmit {
  (
    e: 'unmount-change-requisit-type',
    requisiteObj: RequisiteUserZodType,
    type: EnumRequisitesUserType
  ): void;
  (e: 'unmount-delete-additional-info', info: RequisiteUserZodType): void;
  (e: 'unmount-create-additional-info'): void;
}

export interface IModalUserInfo extends IYModal, IDataTestidProp {
  id?: number;
}
