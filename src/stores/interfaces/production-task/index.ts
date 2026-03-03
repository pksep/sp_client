import { IDescriptionFilters } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import {
  EntityTypes,
  EnumSubdivision,
  StatusProductionTaskEnum,
  StockOrderType
} from '@pksep/zod-shared';

export interface IUpdateStatusProductionTaskData {
  productionTaskId: number;
  status: StatusProductionTaskEnum;
}

export interface IUpdateProductionTaskData {
  productionTaskId: number;
  production_operation_pos: IProductionTaskPositions[];
  description: string;
  dueDate: string;
}

interface IOperationPosition {
  id: number;
  tOperationId: number;
  employeeIds: number[];
  equipmentIds: number[];
}

export interface IProductionTaskPositions {
  quantity: number;
  id: number;
  idx: number;
  operationPositions: IOperationPosition[];
}

export interface ICreateProductionTaskData {
  readonly dueDate: Date;
  readonly typeWork: StockOrderType;
  readonly details_filters: IDescriptionFilters;
  readonly productionOperationPos: IProductionTaskPositions[];
  readonly description: string;
}

export interface IGetProductionTaskPafination {
  page: number;
  status?: StatusProductionTaskEnum;
  productionOperationType?: StockOrderType.ass | StockOrderType.metall;
  responsibleUserIds?: number[];
}

export interface IGetTaskByUser {
  taskId?: number;
  userId: number;
}

interface IFiltersByParents {
  productIds: number[];
  cbedIds: number[];
  detalIds: number[];
}

interface IFiltersByByOrder {
  orderId: number | number[];
  customer: OrderTypeEnum;
}

export interface IFiltersByUserProductionTask {
  filterIt: boolean;
  userId: number;
  productionTaskIds: number[];
}

export interface IOnlineBoardData {
  workingType: StockOrderType;
  typeOperationId: number;
  employeId: number;
  searchStr: string;
  byParents?: IFiltersByParents;
  byOrder?: IFiltersByByOrder;
  userByProductioinTask?: IFiltersByUserProductionTask;
}

export interface IPlanProductionTaskData {
  workingType: StockOrderType;
  onlyDeficit?: boolean;
  searchStr?: string;
  byParents?: IFiltersByParents;
  childrenByProductionTaskIds: number[] | null;
  byOrder?: IFiltersByByOrder;
  range: { start: string; end: string } | null;
}

export interface IUpdateMarks {
  productionTaskId: number;
  employeePositions: any[];
}

export interface IGetOperarationListResponse {
  tOperationId: number;
  tOperationName: string;
  count: number;
}

export class GetTOperationsListDto {
  productionTaskIds?: number[];
  productionOperationType: StockOrderType;
}

export class ProductionTaskByTypeOperatoinDto {
  productionTaskIds?: number[];
  productionOperationType: StockOrderType;
  tOperationId: number;
}

export class ProductionTaskByEntityDto {
  entityType: EntityTypes | EntityTypes;
  entityId: number;
}

export class GetResultWorksDto {
  dateRange: { start: string; end: string } | null;
  subdivisonType: EnumSubdivision;
}

export class AddingProductionTaskDto {
  productionOperationPos: IProductionTaskPositions[];
  productionTaskId: number;
}
