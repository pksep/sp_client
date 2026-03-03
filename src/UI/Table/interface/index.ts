import { IDataTestidProp } from '@/utils/types/types';

export interface ITableProgressCellProps extends IDataTestidProp {
  percent: number;
}

export interface ITableUserCellProps extends IDataTestidProp {
  login: string | undefined | null;
}

export interface ITableUserCellEmit {
  (e: 'unmount-choose'): void;
  (e: 'unmount-click-label'): void;
  (e: 'unmount-reset'): void;
}

export interface ITableTdOperationProps extends IDataTestidProp {
  count: number | undefined;
  finishedCount: number | undefined;
}

export interface ITableTdOperationExtensionProps
  extends ITableTdOperationProps {
  id: number | undefined;
  mainTime: number | undefined;
  executionTime?: number | undefined;
  dateExecute?: Date | string | undefined;
  startTime?: Date | string | undefined;
  isCorrectDate?: boolean;
  isShowMaterialInfo?: boolean;
  isHasMaterial?: boolean;
}

export interface ITableTdOperationEmit {
  (e: 'unmount-click', id: number): void;
}

export interface ITableListItem<T = number> {
  id: T;
  name: string;
}

export interface ITableListProps<T = number> {
  items: ITableListItem<T>[];
}
export interface ITableListEmit<T = number> {
  (e: 'unmount-delete', id: T): void;
}
