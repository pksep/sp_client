import { IDataBaseEntity } from '@/utils/types/types';
import {
  ModelAssemble,
  ModelEquipment,
  ModelMarks,
  ModelMetaloworking,
  ModelOperation,
  ModelUser
} from '@pksep/zod-shared';
import { ActionEntityTypes } from '@pksep/zod-shared';

export interface IMarkResult extends IDataBaseEntity, ModelMarks {
  assemble?: Pick<ModelAssemble, 'id' | 'number_order'>;
  metalloworking?: Pick<ModelMetaloworking, 'id' | 'number_order'>;
  operation?: Pick<ModelOperation, 'id' | 'description' | 'full_name'>;
  user?: Pick<ModelUser, 'id' | 'tabel' | 'login'>;
  entity?: Pick<ModelEquipment, 'id' | 'name' | 'description'> & {
    ava: {
      path: string;
      alt: string;
    };
  };
  entityType?: ActionEntityTypes;
}
