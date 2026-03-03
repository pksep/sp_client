import {
  ProductionTaskDeficitFilterEnum,
  StockOrderType
} from '@pksep/zod-shared';
import {
  IFilterObjectProdTask,
  IDescriptionFilters,
  ICreateProductionTask
} from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';

export interface IProductionTaskItem {
  [key: string]: any;
  isSelected?: boolean;
  typeIzd?: string;
  entity?: {
    techProcesses?: {
      operations?: any[];
    };
  };
  selectedUsers?: any[];
  selectedEquipments?: any[];
}

export interface IUniqueOperation {
  tOperationId: number;
  counts: number;
  productionOperatioins: IProductionTaskItem[];
  [key: string]: any;
}

export interface ICreateProductionTaskState {
  loader: boolean;
  isFectching: boolean;
  items: IProductionTaskItem[];
  openOrderFilter: boolean;
  allCount: number;
  userPositions: IProductionTaskItem[];
  uniqueOperationsMo: IUniqueOperation[];
  uniqueOperationsAss: IUniqueOperation[];
  selectedPositionPO: IProductionTaskItem[];
  productionOperationType: StockOrderType;
  historySearch: IDescriptionFilters | null;
  description: string;
  filterObject: IFilterObjectProdTask | null;
  onlyDeficit: boolean;
  currentPage: number;
  dueDate: Date;
  inModal: boolean;
  searchStr: string;
  readinesstoComplectationIds: number[];
  countReadinessToComplectation?: number;
  deficitFilter: ProductionTaskDeficitFilterEnum;
}

export interface ICreateProductionTaskStateOptions {
  props: ICreateProductionTask;
  productionOperationType?: StockOrderType;
}

export interface ICreateProductionTaskFunctionsOptions {
  state: ICreateProductionTaskState;
  props: ICreateProductionTask;
  emits: (event: 'unmount-add-position') => void;
}

export interface IMainCreateProductionTaskOptions {
  props: ICreateProductionTask;
  productionOperationType?: StockOrderType;
  emits: (event: 'unmount-add-position') => void;
}

export interface IMainCreateProductionTaskReturn {
  state: ICreateProductionTaskState;
  unmountPosition: (selectedItems: IProductionTaskItem[]) => void;
  handleAddPositions: () => void;
  deletePosition: (selectedItems: IProductionTaskItem[]) => void;
  unmountOpenOrderFilter: (open: boolean) => void;
  unmountRefreshFilter: (
    filters: IFilterObjectProdTask,
    newPage?: number
  ) => Promise<void>;
  handleSearch: (searchStr: string) => Promise<void>;
  saveProductionTask: (isNew?: boolean, operations?: any) => Promise<boolean>;
  createProductionTask: (operations) => Promise<boolean>;
  addingProductionTask: (operations) => Promise<boolean>;
  updateOperationList: () => void;
  clearAllState: () => void;
  handleSwitch: ({ index }: { index: number }) => Promise<void>;
  arrayByWorkType: (typeWork: StockOrderType) => IUniqueOperation[];
}

export interface IStepsRef {
  nextStep: () => void;
  prevStep: () => void;
  activeStep: number;
}
