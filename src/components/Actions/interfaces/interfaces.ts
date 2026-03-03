import { IUser } from '@/stores/interfaces/users';
import type { IDataBaseEntity, IDataTestidProp } from '@/utils/types/types';
import {
  ActionEntityTypes,
  ModelActions,
  ActionWithParsedTextType
} from '@pksep/zod-shared';

export interface ITableActionProps extends IDataTestidProp {
  actions: ActionWithParsedTextType[];
}

export interface ITooltipProps extends IDataTestidProp {
  entityId: number;
}

export interface IModalChainProps extends IDataTestidProp {
  actionId?: number | null;
  open?: boolean;
}

export type TChooseActionEntityTypes = ActionEntityTypes | 'all';

export interface ICategoriesFiltersEmit {
  (e: 'unmount-choose', value: TChooseActionEntityTypes): void;
}

export interface ITableActionEmits {
  (e: 'unmount-scroll', event: Event): void;
}

export interface IAction
  extends Omit<ModelActions, 'action'>,
    Omit<IDataBaseEntity, 'updatedAt'> {
  action?: string[];
  user?: Pick<IUser, 'id' | 'login'>;
}

export interface ICategoriesFiltersProps extends IDataTestidProp {
  i18nName?: string;
  defaultValue?: TChooseActionEntityTypes;
  includeCategory?: ActionEntityTypes[];
}
