import { IModalShComplitUpdateEmitTemplate } from '@/components/Sclad/IssueToPull/interfaces/interfaces';
import { ModelShComplit, ModelShipments } from '@pksep/zod-shared';

export interface IOrderComplitTableProps {
  shComplits: ModelShComplit[];
}

export interface IOrderComplitTableEmit
  extends IModalShComplitUpdateEmitTemplate {
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-search', value: string): void;
}

interface IPopoverOption {
  value: string;
  function: () => void;
}

export interface ITableOrderShipment extends ModelShipments {
  popovers: IPopoverOption[];
}

export interface ITableOrderComplit extends ModelShComplit {
  popovers: IPopoverOption[];
  shipments: ITableOrderShipment[];
  actualShipmentDate: string;
}

export interface IPrintableOrderComplit
  extends Pick<ModelShComplit, 'number_complit'>,
    Pick<ModelShipments, 'number_order'> {
  idx: number | string;
  actualShipmentDate: string;
  buyerName: string;
  productArticle: string;
  productName: string;
}
