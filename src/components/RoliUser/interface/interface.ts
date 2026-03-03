import { IAccess, IGroupAccess } from '@/stores/interfaces/roles/interface';

export interface IAbilityAccordionProps {
  access: IGroupAccess;
  firstOpen?: boolean;
  isChangeAll?: boolean;
}

export interface IAbilityAccordionEmit {
  (e: 'unmount-change', ability: IGroupAccess): void;
}

export interface IAbilityCellProps {
  ability: IAccess;
  isChangeAll?: boolean;
}

export interface IAbilityCellEmit {
  (e: 'unmount-change', ability: IAccess): void;
}
