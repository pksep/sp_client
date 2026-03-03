import type { IDataTestidProp } from '@/utils/types/types';

export interface IQRTableRackProps extends IDataTestidProp {
  items?: any;
  rackRouterId: number;
}

export interface IQRTableRackEmits {
  (e: 'close'): void;
}
