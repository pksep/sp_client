import { computed } from 'vue';
import { IDescriptionFilters } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import {
  ICreateProductionTaskState,
  IProductionTaskItem,
  IUniqueOperation
} from '../interfaces/production-task-extenstions';
import { ICreateProductionTask } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import { useProductionTaskStore } from '@/stores/production-task';
import { showMessage } from '@/utils/';
import {
  StockOrderType,
  copyObject,
  EntityTypes,
  PlanForProductionTaskDtoZodType,
  ModelProductionOperationPos,
  ProductionTaskDeficitFilterEnum
} from '@pksep/zod-shared';
import { useFormatPosition } from '@/extensions/production-task/use-format-position';
import { IRangeForDatePicker } from '@pksep/yui';
import useSwitch from '@/extensions/use-switch';
import { ISwitchEmitItem, ISwtichItem } from '@/extensions/interface/interface';
import useProductionTask from '@/api/production-task';
import { isClientError } from '@pksep/reqi';

export interface ICreateProductionTaskFunctionsOptions {
  state: ICreateProductionTaskState;
  props: ICreateProductionTask;
  emits: (event: 'unmount-add-position') => void;
}

export const useCreateProductionTaskFunctions = (
  options: ICreateProductionTaskFunctionsOptions
) => {
  const { state, props, emits } = options;

  const { fetchAddingProductionTaskPosition } = useProductionTask();

  // Массив для элементов свитча
  const switchItem: ISwtichItem<ProductionTaskDeficitFilterEnum>[] = [
    {
      label: 'Все',
      value: ProductionTaskDeficitFilterEnum.all
    },

    {
      label: 'Дефициты по ЗО',
      value: ProductionTaskDeficitFilterEnum.shipmentDeficit
    }
  ];

  // Если это металлообработка, то добавляем дополнительные дефициты
  if (state.productionOperationType === StockOrderType.metall) {
    switchItem.push({
      label: 'Дефицит по ПЗ Сборки',
      value: ProductionTaskDeficitFilterEnum.assembleDeficit
    });
  }

  // Инициализация функционала switch
  const { types, handleSwitch: switchAction } = useSwitch(switchItem);

  const productionTaskStore = useProductionTaskStore();

  const getProductionTask = computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? productionTaskStore.getProductionTaskMo
      : productionTaskStore.getProductionTaskAss
  );

  const getProductionTaskCount = computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? productionTaskStore.getProductionTaskMoCount
      : productionTaskStore.getProductionTaskAssCount
  );

  const arrayByWorkType = (typeWork: StockOrderType): IUniqueOperation[] =>
    typeWork === StockOrderType.ass
      ? state.uniqueOperationsAss
      : state.uniqueOperationsMo;

  const unmountPosition = (selectedItems: IProductionTaskItem[]): void => {
    state.items = selectedItems;
  };

  const handleAddPositions = (): void => {
    state.selectedPositionPO = state.selectedPositionPO.concat(
      state.items.filter(item => item.isSelected)
    );
    state.items = state.items.map(item => ({ ...item, isSelected: false }));
  };

  const deletePosition = (selectedItems: IProductionTaskItem[]): void => {
    state.selectedPositionPO = selectedItems.filter(item => item.isSelected);
  };

  const unmountOpenOrderFilter = (open: boolean): void => {
    state.openOrderFilter = open;
  };

  const unmountRefreshFilter = async (
    filters: PlanForProductionTaskDtoZodType & {
      range: IRangeForDatePicker | null;
      shouldReadinessToComplectation: boolean;
    },
    newPage = 0
  ): Promise<void> => {
    clearAllState();

    if (newPage === 0) {
      state.currentPage = 0;
    }

    state.loader = true;

    if (
      state.productionOperationType === StockOrderType.metall &&
      filters?.range?.end
    ) {
      filters.range.end = new Date(
        filters.range.end.setHours(23, 59, 59)
      ) as Date & string;
    }

    state.filterObject = {
      byParents: filters?.byParents,
      byOrder: filters?.byOrder,
      onlyDeficit: state.onlyDeficit,
      page: newPage,
      workingType: state.productionOperationType,
      childrenByProductionTaskIds: filters.childrenByProductionTaskIds,
      searchStr: state.searchStr,
      range: filters.range,
      sortReadiness: filters.sortReadiness,
      typeOperationIds: filters.typeOperationIds,
      excludeIds: props.excludeIds,
      assembleIds: filters.shouldReadinessToComplectation
        ? state.readinesstoComplectationIds
        : [],
      deficitFilteringType: state.deficitFilter
    };

    const detailSorting: IDescriptionFilters = {
      byOrder: filters.byOrder,
      onlyDeficit: state.onlyDeficit,
      childrenByProductionTaskIds: filters.childrenByProductionTaskIds,
      byParents: {
        cbedIds: filters.byParents.cbedIds,
        productIds: filters.byParents.productIds
      },
      typeOperationIds: filters.typeOperationIds
    };

    state.historySearch = detailSorting;

    const res = await productionTaskStore.fetchPlanForProductionTask(
      state.filterObject
    );

    state.countReadinessToComplectation = res.complect?.length || 0;
    state.readinesstoComplectationIds = res.complect;

    if (
      filters.shouldReadinessToComplectation &&
      state.countReadinessToComplectation === 0
    ) {
      state.items = [];
    } else {
      if (getProductionTask?.value) {
        const oldItems = JSON.parse(JSON.stringify(state.items));

        state.items = getProductionTask.value.map((item, index) => ({
          ...item,
          isSelected: state.items[index]?.isSelected || false,
          myQuantity:
            oldItems.find(i => i.id === item.id)?.myQuantity || item.myQuantity,
          typeIzd: item.type_izd || EntityTypes.detal
        }));
        state.allCount = getProductionTaskCount.value;
      }
    }

    state.loader = false;
  };

  const handleSearch = async (searchStr: string): Promise<void> => {
    state.searchStr = searchStr;
    await unmountRefreshFilter({ ...state.filterObject, searchStr });
  };

  const saveProductionTask = async (
    isNew: boolean = true,
    operations: ModelProductionOperationPos
  ): Promise<any> => {
    if (state.isFectching) return;
    state.isFectching = true;
    const productionOperationPos = useFormatPosition(
      state.selectedPositionPO.map((el, idx) => ({ ...el, idx })),
      operations
    ).map(({ id, idx, myQuantity, operationPositions }) => {
      let formatedOperations = operationPositions.map(operPos => {
        return {
          operationId: operPos.id,
          employeeId: operPos.employeeIds[0],
          equipmentId: operPos.equipmentIds[0]
        };
      });

      // Где-то появляются дубликаты, я не смог найти (правда, очень старался)
      // Отсекаем дубликаты операций
      const duplicateIds = [];
      formatedOperations = formatedOperations.filter(el => {
        if (duplicateIds.includes(el.operationId)) {
          return false;
        } else {
          duplicateIds.push(el.operationId);
          return true;
        }
      });

      return {
        id,
        idx,
        quantity: Number(myQuantity),
        operationPositions: formatedOperations
      };
    });

    for (const pos of productionOperationPos) {
      for (const element of pos.operationPositions) {
        if (!element.employeeId) {
          return showMessage('', 'Выберите сотрудника для операций', 'e');
        }

        if (state.productionOperationType === StockOrderType.metall) {
          if (!element.equipmentId) {
            return showMessage('', 'Выберите оборудование для операций', 'e');
          }
        }
      }
    }

    const data = isNew
      ? {
          dueDate: state.dueDate,
          typeWork: state.productionOperationType,
          details_filters: state.historySearch,
          description: state.description,
          productionOperationPos
        }
      : { productionTaskId: props.productionTaskId, productionOperationPos };

    state.loader = true;

    let result: any = false;

    if (isNew) {
      result = await productionTaskStore.fetchCreateProductionTask(data);
      if (result) {
        showMessage('', 'Производственное задание успешно создано', 's');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        showMessage('', 'Ошибка при создании', 'e');
      }
    } else {
      try {
        const promises = data.productionOperationPos.map(pos =>
          fetchAddingProductionTaskPosition({
            type: state.productionOperationType,
            production_task_id: data.productionTaskId,
            operation_positions: pos.operationPositions,
            quantity: pos.quantity,
            idx: pos.idx,
            ass_id: pos.id,
            metall_id: pos.id
          })
        );

        await Promise.all(promises);

        showMessage('', 'Позиция успешно создано', 's');
        emits('unmount-add-position');
      } catch (error) {
        if (isClientError(error)) {
          showMessage('', error.message, 'e');
          return;
        }

        throw error;
      } finally {
        state.isFectching = false;
      }
    }

    setTimeout(() => (state.loader = false), 1000);
    state.isFectching = false;

    return result;
  };

  // Использование:
  const createProductionTask = (
    operations: ModelProductionOperationPos
  ): Promise<boolean> => saveProductionTask(true, operations);

  const addingProductionTask = (
    operations: ModelProductionOperationPos
  ): Promise<boolean> => saveProductionTask(false, operations);

  const updateOperationList = (): void => {
    state.uniqueOperationsAss.length = 0;
    state.uniqueOperationsMo.length = 0;

    const useArrayOperations = arrayByWorkType(state.productionOperationType);

    for (const item of state.selectedPositionPO) {
      const opers = item.entity?.techProcesses?.operations;
      if (!opers) continue;

      // Формируем список уникальных операций
      for (const operation of opers) {
        if (operation.ban) continue;
        const findOper = useArrayOperations.find(
          el => el.tOperationId === operation.tOperationId
        );

        item.selectedUsers!.length = 0;
        item.selectedEquipments!.length = 0;
        item.operationId = operation.id;

        if (!findOper) {
          useArrayOperations.push({
            ...operation,
            counts: 1,
            productionOperatioins: copyObject([item])
          });
        } else {
          findOper.counts += 1;
          findOper.productionOperatioins.push(copyObject(item));
        }
      }
    }
  };

  const clearAllState = (): void => {
    state.uniqueOperationsAss.length = 0;
    state.uniqueOperationsMo.length = 0;
  };

  const handleSwitch = async (
    item: ISwitchEmitItem<ProductionTaskDeficitFilterEnum>
  ): Promise<void> => {
    const value = switchAction(item);
    state.deficitFilter = value;
    state.allCount = 0;
    state.items = [];

    await unmountRefreshFilter(state.filterObject);
  };

  return {
    unmountPosition,
    handleAddPositions,
    deletePosition,
    unmountOpenOrderFilter,
    unmountRefreshFilter,
    handleSearch,
    saveProductionTask,
    createProductionTask,
    addingProductionTask,
    updateOperationList,
    clearAllState,
    handleSwitch,
    arrayByWorkType,
    types
  };
};
