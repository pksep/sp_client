import { IYModal } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalContact extends IDataTestidProp, IYModal {
  id?: number;
}

export interface IRequisiteTable extends IDataTestidProp {
  editable?: boolean;
  requiredCountRequisites?: number;
}

export interface IAttachFileComponent extends IDataTestidProp {
  editable?: boolean;
  horizontal?: boolean;
}

export interface IAttachFileComponentModal
  extends IYModal,
    IAttachFileComponent {}

export interface IAttachContactComponent extends IDataTestidProp {
  editable?: boolean;
}

export interface ISelectAttachmentComponent extends IDataTestidProp {
  editable?: boolean;
}

export interface ISelectContactTableProps extends IDataTestidProp {
  selectedContacts: any[];
}
