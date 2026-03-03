import {
  ModelCompany,
  ModelEquipment,
  ModelInstrument,
  ModelInventary,
  ModelMaterial
} from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import type { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import { RecourcesEntityEnum } from '@/utils/enums';
import { TResource } from '@/utils/interface';

export interface IModalCompany extends IDataTestidProp, IYModal {
  id?: number;
  viewOnly?: boolean;
}
export interface IModalCompanyEmit {
  (e: 'close'): void;
  (e: 'unmount-update', id: number): void;
}

export interface IAttachCompanyComponent extends IDataTestidProp {
  editable?: boolean;
}

export interface ISelectCompanyTableProps extends IDataTestidProp {
  selectedCompanies: ModelCompany[];
}

export interface IAttachmentList extends IDataTestidProp {
  materials: ModelMaterial[];
  equipments: ModelEquipment[];
  instruments: ModelInstrument[];
  inventary: ModelInventary[];
}

export interface IFilterAttachmentList {
  [RecourcesEntityEnum.material]: ModelMaterial[];
  [RecourcesEntityEnum.equipment]: ModelEquipment[];
  [RecourcesEntityEnum.instrument]: ModelInstrument[];
  [RecourcesEntityEnum.inventary]: ModelInventary[];
}

export interface ISelectAttachmentModal extends IDataTestidProp, IYModal {
  // специально так реализована типизация из-за варнингов в консоли
  typeRecource:
    | RecourcesEntityEnum.equipment
    | RecourcesEntityEnum.instrument
    | RecourcesEntityEnum.inventary
    | RecourcesEntityEnum.material;
  list: TResource[];
  filterInstanceTypeIndex?: number;
}

export interface IModalListCompanyProps extends IDataTestidProp {
  defaultCompanies: ModelCompany[];
}

export interface IModalAttachmentCompanyEntityProps
  extends IDataTestidProp,
    IYModal {
  list: IFilterAttachmentList;
}

export interface IModalAttachmentCompanyEntityEmit extends IYModalEmit {
  (e: 'unmount-select', list: IFilterAttachmentList);
}
