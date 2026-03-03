import { ActionsEnum } from '@/layouts/enums/enums';
import { IRole } from '@/stores/interfaces/roles/interface';
import { IYModal } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalAddRolesProps extends IDataTestidProp, IYModal {
  parametrs: {
    type: ActionsEnum.create | ActionsEnum.update;
    role: IRole | null;
    id: number;
    name: string;
    description: string;
  };
}

export interface IModalRoleActionDto {
  name: string;
  description: string;
}

export interface IModalAddRolesEmit {
  (e: 'unmount-cancel'): void;
  (e: 'unmount-action', data: IModalRoleActionDto);
}

export interface ITableDolznProps {
  roles: IRole[];
  choosedRole: IRole | null;
}

export interface ITableDolznEmit {
  (e: 'unmount-choose', value: IRole | null): void;
}
