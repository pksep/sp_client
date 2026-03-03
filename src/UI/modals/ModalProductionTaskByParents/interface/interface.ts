import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import { IzdType } from '@pksep/zod-shared';

export interface IModalProductionTaskByParentsProps extends IYModal {
  type: IzdType.cbed | IzdType.detal | IzdType.material | null;
  id: number | null | undefined;
}

export interface IModalProductionTaskByParentsEmit extends IYModalEmit {}
