import { ModelProductDeficit, statusWorkingsDeficit } from '@pksep/zod-shared';

export interface IDeficitIzdTableProps {
  products: ModelProductDeficit[];
}

export interface IDeficitIzdTableEmit {
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-click', id: number): void;
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-select', items: ModelProductDeficit[]): void;
  (e: 'unmount-open-description', description: string): void;
  (e: 'unmount-open-order', id: number): void;
  (e: 'unmount-open-product', id: number): void;
}

export type TProductDeficitStatus = 'green' | 'red';

export interface IProductDeficitWithProps extends ModelProductDeficit {
  isSelect: boolean;
  isDeficit: boolean;
  isActualDeficit: boolean;
  status: statusWorkingsDeficit.notOrder | statusWorkingsDeficit.order;
  statusColor: TProductDeficitStatus;
  popoverOptions: { value: string; function: () => void }[];
  dateByUrgency: string;
  datePlane: string;
  recommendedBalance: number;
}
