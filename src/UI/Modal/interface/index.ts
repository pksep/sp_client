import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { ModelDocuments } from '@pksep/zod-shared';

export interface IBaseModalEmit extends IYModalEmit {}

export interface ITemplateRightModalProps extends IYModal, IDataTestidProp {
  actionLable?: string;
  isActiveAction?: boolean;
  isShowPrint?: boolean;
  isActivePrint?: boolean;
  loader?: boolean;
}

export interface ITemplateRightModalEmit extends IYModalEmit {
  (e: 'unmount-print'): void;
  (e: 'unmount-action'): void;
}

export interface IBaseModalEmit extends IYModalEmit {}

export interface ITemplateItemModalProps extends IDataTestidProp, IYModal {
  description: string;
  documents: ModelDocuments[];
  isEdit?: boolean;
  isActionDisabled?: boolean;
  isPrint?: boolean;
  actionLabel?: string;
  loader?: boolean;
}

export interface ITemplateRightModalProps extends IYModal, IDataTestidProp {
  actionLable?: string;
  isActiveAction?: boolean;
  isShowPrint?: boolean;
  isActivePrint?: boolean;
  loader?: boolean;
}

export interface ITemplateItemModalEmit extends IYModalEmit {
  (e: 'unmount-description', value: string): void;
  (e: 'unmount-documents', documents: ModelDocuments[]): void;
  (e: 'unmount-save'): void;
  (e: 'unmount-print'): void;
}

export interface ITemplateRightModalEmit extends IYModalEmit {
  (e: 'unmount-print'): void;
  (e: 'unmount-action'): void;
}
