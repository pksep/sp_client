import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import {
  IAttentionState,
  IDiscontinuedState,
  ITableEmit,
  ITableProps,
  IYModal
} from '@/UI/interfaces/interfaces';
import { ProductTypeEnum } from '@/utils/enums';
import { IStateEntity } from '@/utils/interface';
import { IDataTestidProp } from '@/utils/types/types';
import {
  IzdType,
  ModelProductionTask,
  ModelUser,
  ProductionOperationType,
  StockOrderType
} from '@pksep/zod-shared';

export interface IShortOperationItem {
  id: number;
  idx?: number;
  name: string;
  typeOperationId: number;
  total?: number;
  complited?: number;
}

export interface IExecutiveMark {
  id: number;
  dateExecution: string;
  timeExecution: string;
  countComplited: number;
}

export interface IExecutiveTableItem {
  id: number;
  type: IzdType;
  entityId: number;
  productionOperationType: ProductionOperationType;
  attention: boolean;
  positionDescription?: string;
  description?: string;
  discontinued: boolean;
  shipmentId: number;
  typeLabel: string;
  image?: string;
  designation: string;
  name: string;
  dateShipment: string;
  dateExecution: string;
  countByProductionTask: number;
  remaining: number;
  idxByCurrentEquipment?: number;
  remainingByProductionTask?: number;
  timeToPrepare: string;
  operation: number;
  productionTaskId: number;
  operationPosId?: number;
  startTime: string;
  prevOperation?: IShortOperationItem;
  currentOperation?: IShortOperationItem;
  nextOperation?: IShortOperationItem;
  marks: IExecutiveMark[];
  responsibleUser?: ModelUser;
  requiredTime?: string;
  calculatedTime?: string;
  executerType?: ExecutiveTypeEnum;
  executerEntity?: IExecutiveTableItemAbstact | null;
}

// Сущность пользователя или оборудования
export interface IExecutiveTableItemAbstact {
  id: number;
  label: string;
}

export interface IExecutiveTableItemNew extends IStateEntity {
  id: number;
  idx: number;
  assembleId?: number;
  metalloworkinId?: number;
  planReadyTime?: string;
  type: IzdType;
  operationPosId: number;
  typeLabel: ProductTypeEnum;
  entityId: number;
  dateExecution: string;
  imageUrl?: string;
  imageName?: string;
  designation: string;
  nameEntity: string;
  timeToPrepareDeficit: string;
  startTime: string;
  calculatedTimeToPrepare: string;
  quantityByPt: number;
  remaining: number;
  timeToPrepare: string;
  operations: number;
  createTimeMax?: number;
  calculateNeedsTime?: string;
  calculatedCreateTime?: string;
  prevOperation?: IShortOperationItem;
  currentOperation?: IShortOperationItem;
  nextOperation?: IShortOperationItem;
  executerEntity?: IExecutiveTableItemAbstact | null;
  executerType: ExecutiveTypeEnum;
  marks: IExecutiveMark[];
  positionDescription?: string;
}

export interface IExecutiveTableProps extends IDataTestidProp {
  items: IExecutiveTableItem[];
  isShowExtensionTime?: boolean;
  totalInfo?: IExecutiveBodyTotalProps;
}

export interface IExecutiveTableNewProps extends IDataTestidProp {
  items: IExecutiveTableItemNew[];
  type: ExecutiveTypeEnum;
  totalInfo?: IExecutiveBodyTotalProps;
  productType: StockOrderType;
}

export interface IExecuterEmit {
  (
    e: 'unmount-change-executer',
    operationPosId: number,
    executerId: number,
    executerLabel: string
  ): void;
  (e: 'unmount-reset-executer', operationPosId: number): void;
}

export interface IExecutiveTableEmit extends IExecuterEmit {
  (e: 'unmount-change-idx', operationPosId: number, idx: number): void;
}

export interface IExecutiveContentItem
  extends IAttentionState,
    IDiscontinuedState {
  id: number;
  numberTask: string;
  dateExecution: string;
  type: IzdType;
  entityId: number;
  productionOperationType: ProductionOperationType;
  shipmentId: number;
  typeLabel: ProductTypeEnum;
  idxByCurrentUser: number;
  image?: string;
  designation: string;
  name: string;
  dateShipment: string;
  countByProductionTask: number;
  remaining: number;
  timeToPrepare: string;
  operation: number;
  productionTaskId: number;
  operationPosId: number;
  startTime: string;
  prevOperation?: IShortOperationItem;
  currentOperation?: IShortOperationItem;
  nextOperation?: IShortOperationItem;
  marks: IExecutiveMark[];
  fabricationTime?: string;
  requiredTime?: string;
  productionOperationpositionId: number;
  operationPositionId: number;
  productionTaskDescription?: string;
  createTimeMax?: number;
  responsibleUser?: ModelUser;
  calculatedTime?: string;
}

export interface IExecutiveBodyTotalProps {
  deficitTime: number;
  remainingForPt: number;
  remaining: number;
  timeToPrepare: number;
}

export interface IExecutiveContentProps extends IDataTestidProp {
  totalInfo?: IExecutiveBodyTotalProps;
  positions: IExecutiveContentItem[];
}

export interface ITaskTableEmit extends ITableEmit {
  (e: 'unmount-click', item: ModelProductionTask): void;
  (
    e: 'change-ban',
    data: {
      id: number;
    }
  );
  (e: 'unmount-dbclick', item: ModelProductionTask): void;
  (e: 'update-data'): void;
}

export interface IExecutiveContentEmit {
  (e: 'unmount-changed-idx', id: number, idx: number): void;
  (
    e: 'unmount-change-executer',
    operationPosId: number,
    executerId: number,
    executerLabel: string
  ): void;
}

export interface ITablePTByEntityItem
  extends IAttentionState,
    IDiscontinuedState {
  id: number;
  type: IzdType;
  typeLabel: string;
  name: string;
  designation: string;
  demand: number;
  deficit: number;
}

export interface ITablePTByEntityTask {
  id: number;
  startTime: string;
  dateExecution: string;
  items: ITablePTByEntityItem[];
}

export interface ITablePTByEntityProps extends ITableProps, IDataTestidProp {
  tasks: ITablePTByEntityTask[];
}

export interface IExecutiveEquipmentEmit {
  (e: 'unmount-change-idx', operationPosId: number, idx: number): void;
  (
    e: 'unmount-change-executer',
    operationPosId: number,
    executerId: number,
    executerLabel: string
  ): void;
  (e: 'unmount-reset-executer', operationPosId: number): void;
}

export interface IModalOperationByPt extends IYModal {
  operationId: number | undefined;
  entityId: number | undefined;
  entityType: StockOrderType | undefined;
}

export interface IOperationTableByPtOperation {
  id: number;
  operationPosId: number;
  productionOperationId: number;
  name: string;
  userId: number | null;
  equipmentId: number | null;
  timeToPrepare: number;
  complited: number;
  startTime: string;
  requiredTime: string;
  plannedTime: string | null;
  type: StockOrderType;
  executerEntity: IExecutiveTableItemAbstact | null;
  executerType: ExecutiveTypeEnum;
  typeOperationId?: number;
}

export interface IOperationByPtTableItem {
  id: number;
  number: string;
  orderedByPt: number;
  operations: IOperationTableByPtOperation[];
}

export interface IOperationByPtTableProps extends IDataTestidProp {
  type: StockOrderType;
  items: IOperationByPtTableItem[];
}

export interface IOperationByPtTableEmit extends IExecuterEmit {}
