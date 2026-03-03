import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionEntityTypes } from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import { RouteRecordName } from 'vue-router';
import { IOption } from '@/components/interface';

export interface ICreatorProps extends IDataTestidProp {
  title: string;
  is: ActionEntityTypes;
  action: ActionsEnum;
  store?: any;
  style?: any;
  routeName?: RouteRecordName;
}

export interface IListType {
  id: number;
  name: string;
  availableUnits?: IOption<number>[];
  designation: string;
  quantity: number;
  discontinued?: boolean;
  description?: string;
  attention?: boolean;
  measureId: number;
  characteristics?: any | null;
}

export interface IBaseModalProps extends IDataTestidProp {
  openModal?: boolean;
  enableDataCheck?: boolean;
  list?: IListType[];
  getOne?: boolean;
  isDisabled?: boolean;
  isDisabledAdd?: boolean | null;
  relativeCbedId?: number;
  boxFields?: string[];
  title: string;
  isDesignationPossibleToEdit?: boolean;
  // isCustomTableUpdate нужен, если добавление и удаление элементов происходит в родительском компоненте
  // и нам не нужно обновлять oldList в момент и добавления элементов
  isCustomTableUpdate?: boolean;
}
