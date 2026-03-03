import { IDataTestidProp } from '@/utils/types/types';

export enum ExportTypesEnum {
  excel = 'excel',
  pdf = 'pdf'
}

export interface IExportTableItems<T extends string | number> {
  label: string;
  field?: T;
}

export interface IExportTableProps<T extends string | number, ExportElements>
  extends IDataTestidProp {
  columns?: IExportTableItems<T>[];
  elements?: ExportElements[];
  translationPrefix: string;
  type?: ExportTypesEnum;
  onUnmountPrint?: () => void;
}

export interface IExportTableEmits {
  (e: 'unmount-select', item: Set<string | number>): void;
  (e: 'unmount-print'): void;
  (e: 'unmount-cancel'): void;
}
