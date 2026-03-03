import { ItemTypeEnum, ProductTypeEnum } from '@/utils/enums';
import {
  ModelEquipment,
  ModelInstrument,
  ModelInventary,
  ModelMaterial
} from '@pksep/zod-shared';

export type TResource =
  | ModelInventary
  | ModelMaterial
  | ModelEquipment
  | ModelInstrument;

export interface IAttentionEntity {
  attention?: boolean;
  description?: string;
}

export interface IDiscontinuedEntity {
  discontinued?: boolean;
}

export interface IStateEntity extends IAttentionEntity, IDiscontinuedEntity {}

export type TEntityTypeName = ItemTypeEnum | ProductTypeEnum;

export interface IRangeForDatePicker {
  end: Date | null;
  start: Date | null;
}
