import { IDataTestidProp } from '@/utils/types/types';

export interface IFilterTypeOption<T> {
  value: T;
  label: string;
  type:
    | 'green'
    | 'red'
    | 'pink'
    | 'orange'
    | 'yellow'
    | 'violet'
    | 'blue'
    | 'light-blue'
    | 'contrast-blue'
    | 'default';
}

export interface IFilterTypeProps<T> extends IDataTestidProp {
  label?: string;
  title?: string;
  placeholder?: string;
  selectedValues?: T[];
  maxShowCount?: number;
  multiply?: boolean;
  showClearButton?: boolean;
  options: IFilterTypeOption<T>[];
}

export interface IFilterTypeEmit<T> {
  (e: 'unmount-change', values: T[]): void;
}
