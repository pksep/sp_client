import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionEntityTypes, type ModelMaterial } from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import { IYModal } from '@/UI/interfaces/interfaces';
import { RouteRecordName } from 'vue-router';

interface ITableStyles {
  name?: string;
  ez?: string;
  znach?: string;
  deleteBtn?: string;
}

export interface ICharacteristicTableProps extends IDataTestidProp {
  title: string;
  modelValue?: any;
  noAddedBtn?: boolean;
  noDeletedBtn?: boolean;
  entityType?: ActionEntityTypes;
  style?: {
    thWidth?: ITableStyles;
    tdStyle?: ITableStyles;
  };
}

export interface ICharacteristicBlanksTableProps extends IDataTestidProp {
  title: string;
  modelValue?: any[];
  matZag: ModelMaterial | null | undefined;
  matZagZam: ModelMaterial | null | undefined;
  massDetal: number;
}

export interface IButtonSaveAndCancelProps extends IDataTestidProp {
  exitPath?: RouteRecordName;
  class?: string;
  panelClass?: string;
  type?: ActionEntityTypes;
  name?: string;
  routeName: RouteRecordName;
  action?: ActionsEnum;
  parentId?: number;
  id?: string;
}

export interface IModalHistoryActionName {
  key: string;
  value: string;
}

export interface IModalHistoryActionProps extends IDataTestidProp, IYModal {
  type: ActionEntityTypes;
  entityId?: number;
  name: Array<IModalHistoryActionName> | string;
}
