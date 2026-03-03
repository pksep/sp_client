import { IAttrFile } from '@/stores/interfaces/settings';

export interface IBaseTableProps {
  attrs: IAttrFile[];
}

export interface IBaseTableEmit {
  (e: 'unmount-choose', attr: IAttrFile | null): void;
}
