import { EnumRecourceTable } from '@/components/Recources/enum/enum';
import { ITableEmit } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import {
  EnumEntityDeliveryItem,
  InstansMaterial,
  InstansTypeInstrument,
  ModelEquipment,
  ModelEquipmentPType,
  ModelEquipmentType,
  ModelInstrument,
  ModelInventary,
  ModelMaterial,
  ModelNameInstrument,
  ModelPInstrument,
  ModelPInventary,
  ModelPTInventary,
  ModelSubtypeMaterial,
  ModelTypeMaterial
} from '@pksep/zod-shared';

export type TRecourceType =
  | ModelEquipmentType
  | ModelNameInstrument
  | ModelTypeMaterial
  | ModelPInventary;

export type TRecourceSubype =
  | ModelEquipmentPType
  | ModelPInstrument
  | ModelSubtypeMaterial
  | ModelPTInventary;

export type TRecourceEntity =
  | ModelMaterial
  | ModelEquipment
  | ModelInventary
  | ModelInstrument;

export interface IRecourceTypeItem {
  id: number;
  name: string;
}

export interface IRecourceSubtypeItem {
  id: number;
  name: string;
}

export interface IRecourceItem {
  id: number;
  name: string;
}

export interface IRecourcesRepresintationProps extends IDataTestidProp {
  hidenIds?: number[];
  // Показывать ли таблицу сущностей
  isShowEntity?: boolean;
  type?: 'default' | 'contrast';
  switchesType?: EnumEntityDeliveryItem[];
  selectedType?: string;
  selectedSubtype?: string;
  selectedTypeId?: number;
  selectedSubtypeId?: number;
}

export interface IRecourcesRepresintationEmit {
  (e: 'unmount-select', item: TRecourceEntity | null): void;
  (e: 'unmount-select-subtype', item: TRecourceSubype | null): void;
  (e: 'unmount-select-type', item: TRecourceType | null): void;
  (e: 'unmount-change-entity-type', type: EnumEntityDeliveryItem): void;
  (
    e: 'unmount-change-entity-subtype',
    subtype: InstansMaterial | InstansTypeInstrument
  ): void;
}

export interface IRecourcesTablesProps extends IDataTestidProp {
  type: EnumEntityDeliveryItem;
  instance?: InstansMaterial | InstansTypeInstrument;
  typeItems: IRecourceTypeItem[];
  subtypeItems: IRecourceSubtypeItem[];
  entityItems: IRecourceItem[];
  hidenIds?: number[];
  selectedTypeId?: number;
  selectedSubtypeId?: number;
  // Показывать ли таблицу сущностей
  isShowEntity?: boolean;
}

export interface IRecourcesTablesEmit {
  (e: 'unmount-scroll', type: EnumRecourceTable, event: Event): void;
  (e: 'unmount-search', type: EnumRecourceTable, value: string): void;
  (e: 'unmount-select', type: EnumRecourceTable, id: number | null): void;
}

export interface IRecourcesTableProps<T extends { id: number; name: string }>
  extends IDataTestidProp {
  headerTitle: string;
  items: T[];
  type?: EnumEntityDeliveryItem;
  instance?: InstansMaterial | InstansTypeInstrument;
  hidenIds?: number[];
  searchString?: string;
  searchPlaceholder?: string;
  selectedId?: number;
}

export interface IRecourcesTableEmit<T extends { id: number }>
  extends ITableEmit {
  (e: 'unmount-select', id: number | null): void;
  (e: 'unmount-doublt-click', item: T): void;
}
