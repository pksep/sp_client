import { IDataTestidProp, TableHeaderItem } from '@/utils/types/types';
import { ActionEntityTypes } from '@pksep/zod-shared';

export interface TableBodyItem {
  [key: string]: string | number;
}

export interface ITable {
  header: TableHeaderItem[];
  body: TableBodyItem[];
}

export interface IArchiveTableProps<T> extends IDataTestidProp {
  data: {
    type: ActionEntityTypes;
    header: TableHeaderItem[];
    body: T[];
    placeholder: string;
  };
}

export interface IArchiveTableEmits {
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-search', str: string): void;
}
