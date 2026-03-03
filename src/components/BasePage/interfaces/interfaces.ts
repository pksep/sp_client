import { IDataTestidProp } from '@/utils/types/types';

export interface IBasePageProps extends IDataTestidProp {}
export interface IPageStepsProps extends IDataTestidProp {
  disabledNext?: boolean;
  disabledPrev?: boolean;
  translateX?: number;
}
