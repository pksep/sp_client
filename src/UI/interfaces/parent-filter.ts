import type { IDataTestidProp } from '@/utils/types/types';
import {
  ModelProduct,
  ModelCbed,
  ModelDetal,
  EntityTypes,
  ActionEntityTypes
} from '@pksep/zod-shared';

export interface IParentFilterType extends IDataTestidProp {
  isPrint?: boolean;
  isShowDetal?: boolean;
  multiple?: boolean;
}

export interface IParentItems {
  id: number;
  type: EntityTypes;
}

export type EntriesType = ModelDetal | ModelCbed | ModelProduct;

export type EntriesEntityType = EntriesType & {
  type: ActionEntityTypes;
};

export type EntityMap = Map<string, { entities: EntriesEntityType[] }>;

export interface IParentTableItems extends IDataTestidProp {
  items: EntriesEntityType[];
  multiple?: boolean;
}

export interface IParentFilterEmits {
  (e: 'unmount-select', items: IParentItems[] | IParentItems | null): void;
}

export interface IParentFilterTableEmits {
  (e: 'unmount-remove', items: IParentItems[] | EntriesEntityType[]): void;
}
