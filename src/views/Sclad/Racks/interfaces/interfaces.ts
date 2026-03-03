import { ActionsEnum } from '@/layouts/enums/enums';
import { IDataTestidProp } from '@/utils/types/types';

export interface ICreatorRackProps extends IDataTestidProp {
  title: string;
  type: ActionsEnum;
}
