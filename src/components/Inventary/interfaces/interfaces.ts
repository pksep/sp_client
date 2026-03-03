import { ActionsEnum } from '@/layouts/enums/enums';
import { IYModal } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import { ModelPInventary, TypeSubTypeEntities } from '@pksep/zod-shared';

export interface IModalAddEditProps extends IDataTestidProp, IYModal {
  parametrs?: {
    type: ActionsEnum.create | ActionsEnum.update;
    inventary: TypeSubTypeEntities;
    parent: ModelPInventary;
    data?: {
      name?: string;
      id?: number;
      instance_type?: number;
    };
  };
}

export interface IModalBaseInventaryProps extends IDataTestidProp, IYModal {
  getOne?: boolean;
}

export interface IModalInventoryActionDto {
  action: ActionsEnum.create | ActionsEnum.update;
  name: string;
  type: TypeSubTypeEntities;
}

export interface IModalInventoryEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-action', data: IModalInventoryActionDto): void;
}

export interface IInventaryTableListProps extends IDataTestidProp {
  hiddenIds?: number[];
  isFilter?: boolean;
}
