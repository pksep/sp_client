import { IDataTestidProp } from '@/utils/types/types';

export interface IBaseImageProps extends IDataTestidProp {
  src: string | undefined | null;
  alt?: string | undefined | null;
}
