import { IUserForm } from '@/components/Users/interfaces/interfaces';
import {
  ActionEntityTypes,
  GetResultWorkingPaginationDto
} from '@pksep/zod-shared';
import { Ref } from 'vue';

export enum StatusKitsEnum {
  work = 'В работе',
  processing = 'Выполняется',
  ready = 'Готово'
}
export type ReturnCountIzdTypeType =
  | ActionEntityTypes.product
  | ActionEntityTypes.cbed
  | ActionEntityTypes.detal
  | ActionEntityTypes.material;

export type TMarkResultFetch = Pick<
  GetResultWorkingPaginationDto,
  'responsibleUserIds' | 'dateRange' | 'selectTypeOperation'
>;

export type TUserFormErrorClass = Partial<
  Record<keyof IUserForm, Record<string, boolean>[]>
>;

export interface IOptionsRange {
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
}

export type specificationItemsType = {
  entities: any[];
  title: string;
};

export interface ISwtichItem<T> {
  label: string;
  value: T;
}

export interface ISwitchEmitItem<T> {
  index: number;
  value: T;
}

export interface PaginationProps {
  paginationFunction: (params: { page: number }) => Promise<void>;
  itemsCount: number;
  itemsLength: number;
  tableRef?: Ref<{ scrollToTop: () => void } | unknown>;
  type: ActionEntityTypes;
}
