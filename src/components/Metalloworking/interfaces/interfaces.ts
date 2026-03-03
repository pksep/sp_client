import {
  DetalWorkpieceCharacteristics,
  MetalloworkingStatus,
  ModelDetal,
  ModelDocuments,
  ModelMarks,
  ModelOperation
} from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import {
  ITableEmit,
  ITableItemPopover,
  ITableItemSelected,
  ITableProps,
  ITableSelectEmit,
  IYModal,
  IYModalEmit
} from '@/UI/interfaces/interfaces';

export interface IModalOperationPathMetaloworkingProps
  extends IYModal,
    IDataTestidProp {
  metaloworkingId: number | null | undefined;
  detal?: ModelDetal;
}

export interface IModalOperationPathMetaloworkingEmit extends IYModalEmit {
  (e: 'unmount-mark-ban', mark: ModelMarks): void;
  (e: 'unmount-change-operations', newOperations: ModelOperation[]): void;
}

export interface ITableOperationProps extends IDataTestidProp {
  parentData?: {
    parentType: string | null;
    parentId: number | null;
  };
  selectStatusOperation?: MetalloworkingStatus;
  starting_print?: boolean;
  type_operation_id: string;
  name_operaiton: string;
  filterByIds?: number[];
}

export interface ITableZagProps extends IDataTestidProp {
  characteristics: any;
}

export interface ITableZagMaterialProps extends IDataTestidProp {
  square: number;
  mass: number;
  len: number;
}

export interface ITableOperationBodyProps extends IDataTestidProp {
  type_operation_id: string;
  name_operaiton?: string;
  filterByIds?: number[];
  setResponsibleUsers?: boolean;
}

export interface IShortOperationItem {
  id: number;
  tOperationId: number;
  name: string;
  total?: number;
  complited?: number;
}

export interface IMetalloworkingTableOperationItem {
  number: number;
  image: string;
  designation: string;
  name: string;
  count: number;
  dateUrgency: string;
  dateShipment: string;
  parametrs: DetalWorkpieceCharacteristics;
  workpiece: string;
  operations: number;
  prevOperation?: IShortOperationItem | null;
  status: string;
  complited: number;
  remaining: number;
  standartTime: string;
  dataExecution: string;
  executer: string;
  worked: string;
  nextOperation?: IShortOperationItem | null;
}

export interface IMetalloworkingTableOperationItemExtenasion
  extends Omit<IMetalloworkingTableOperationItem, 'number'> {
  id: number;
  detalId: number;
  shipmentId: number;
  currentId: number;
  currentTypeId: number;
  descriptions: string;
  attention: boolean;
  discontinued: boolean;
  documents: ModelDocuments[];
  statusBadgesType: 'blue' | 'orange' | 'green';
}

export interface IMetalloworkingTableOperationBodyProps
  extends IDataTestidProp {
  typeOperationId: number | null;
}

export interface IMetalloworkingTableOperationItemWithAction
  extends IMetalloworkingTableOperationItemExtenasion,
    ITableItemSelected,
    ITableItemPopover {}

export interface IMetalloworkinTableOperationProps
  extends ITableProps<keyof IMetalloworkingTableOperationItem>,
    IDataTestidProp {
  items: IMetalloworkingTableOperationItemExtenasion[];
}

export interface IMetalloworkinTableOperationEmit
  extends ITableEmit,
    ITableSelectEmit {}

export interface IMetalloworkingTableItem {
  designation: string;
  name: string;
  image: string;
  orderedByProduction: number;
  ordered: number;
  dateByUrgency: string;
  dateShipment: string;
  workpieceParameters: DetalWorkpieceCharacteristics;
  material: string;
  readness: number;
  operations: number;
  timeToProduction: string;
  waste: number;
  calculateNeedsTime: string;
  calculatedCreateTime: string;
}

export interface IMetalloworkingExtensionTableItem
  extends Omit<IMetalloworkingTableItem, 'number'> {
  id: number;
  attention: boolean;
  discontinued: boolean;
  entityId: number;
  description: string;
  documents: ModelDocuments[];
}

export interface IMetalloworkingTableItemWithActions
  extends IMetalloworkingExtensionTableItem {
  isSelected: boolean;
  popovers: { value: string; function: () => void }[];
}

export interface IMetalloworkingTableProps
  extends ITableProps<keyof (IMetalloworkingTableItem & { number: string })>,
    IDataTestidProp {
  items: IMetalloworkingExtensionTableItem[];
}

export interface IMetalloworkingTableEmit extends ITableEmit {
  (e: 'unmount-select', ids: number[]): void;
  (e: 'unmount-update', detalId: number): void;
}
