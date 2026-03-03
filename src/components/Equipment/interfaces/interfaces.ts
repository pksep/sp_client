import { ActionsEnum } from '@/layouts/enums/enums';
import { IYModal } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import { TypeSubTypeEntities } from '@pksep/zod-shared';

export interface IModalAddEditEquipmentProps extends IDataTestidProp, IYModal {
  parametrs?: {
    type: ActionsEnum.create | ActionsEnum.update;
    parent: any;
    equipment: TypeSubTypeEntities;
    data: any;
  };
}

export interface IModalBaseEquipmentProps extends IDataTestidProp, IYModal {
  listEquipment?: any[];
  getOne?: boolean;
  tOperationId?: number;
}

export interface IModalInformationProps extends IDataTestidProp, IYModal {
  id?: number | null;
}

export interface IModalEquipmentActionDto {
  type: TypeSubTypeEntities;
  action: ActionsEnum.create | ActionsEnum.update;
  name: string;
}

export interface IModalAddEditEquipmentEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-action', data: IModalEquipmentActionDto): void;
}

export interface ITableEquipmentList extends IDataTestidProp {
  hiddenIds?: number[];
  tOperationId?: number;
  isSortedByAttention?: boolean;
  isSortedByDate?: boolean;
  isSortedByOwn?: boolean;
}
