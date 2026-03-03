import type { ModelDocuments } from '@pksep/zod-shared';
import type { ClassValue, IDataTestidProp } from '@/utils/types/types';
import { IUniTableEmits, IUniTableProps } from '@/UI/interfaces/uni-table';
import { IYModalEmit } from '@/UI/interfaces/interfaces';

export interface IAssignProps extends IDataTestidProp {
  modelValue: ModelDocuments;
}

export interface IMediaSliderProps extends IDataTestidProp {
  data: any[];
  width?: string;
  static?: boolean;
  width_main?: string;
}

export interface IMiniTableProps extends IDataTestidProp {
  arrFileGet?: any[];
}

export interface IModalAddFileProps extends IDataTestidProp {
  parametrs: any;
  open?: boolean;
}

export interface IModalAddFileEmit {
  (e: 'unmount', params: ModelDocuments[]): void;
  (e: 'unmount-close'): void;
}

export interface IModalBaseFilesProps extends IDataTestidProp {
  fileArrModal: ModelDocuments[];
}

export interface IModalOpenFileProps extends IDataTestidProp {
  parametrs: any;
  open?: boolean;
  editable?: boolean;
}

export interface IModalOpenFileEmit extends IYModalEmit {
  (e: 'unmount-change', file: ModelDocuments): void;
  (
    e: 'unmount-status',
    data: {
      status?: string;
      message?: string;
      type?: string;
    }
  );
}
export interface INodeTableProps extends IDataTestidProp {
  file: any;
}

export interface ITableDocumentProps extends IDataTestidProp {
  documents: ModelDocuments[];
  enableChange?: boolean;
  title?: string;
  changeSlide?: (id: number) => void;
  showAll?: boolean;
  searchData?: string;
}

export interface IPropsFileWindow extends IDataTestidProp {
  inModal?: boolean;
  selectedDocuments?: ModelDocuments[];
}

export interface ISelectUniTableEmits extends IUniTableEmits<ModelDocuments> {
  (e: 'unmount-select', val: ModelDocuments[]): void;
}

export interface ISelectUniTableProps
  extends IUniTableProps<ModelDocuments & { styleClass: ClassValue }> {
  inModal?: boolean;
  selectedDocuments?: ModelDocuments[];
}
