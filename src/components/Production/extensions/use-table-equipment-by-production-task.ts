import { useProductionTaskStore } from '@/stores/production-task';
import useTypeOperationFilter from '@/UI/Filters/extension/use-type-operation-filter';
import { showMessage } from '@/utils';
import { getTimeMinutes } from '@/utils/date/default-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { printFromHtml } from '@/utils/print/print-from-html';
import { isClientError } from '@pksep/reqi';
import { StockOrderType } from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { onMounted, onUnmounted, reactive, watch } from 'vue';

const useTableEquipmentByProductionTask = (options?: IExtenstionOptions) => {
  const productionTaskStore = useProductionTaskStore();
  const { getAllTaskForAllEquipment } = storeToRefs(productionTaskStore);
  const state = reactive<{
    isScrolling: boolean;
    items: any[];
    orderType: StockOrderType;
    typeOperationId: string;
    isFetching: boolean;
  }>({
    isScrolling: false,
    isFetching: false,
    items: [],
    orderType: StockOrderType.ass,
    typeOperationId: ''
  });
  const { state: stateTypeOperationFilter, setOptions } =
    useTypeOperationFilter();

  watch(
    () => state.typeOperationId,
    () => {
      clearPagination();
      fetchTasks();
    }
  );

  const fetchTasks = async (): Promise<any | null> => {
    if (state.isFetching) return;

    state.isFetching = true;

    try {
      const func = async (): Promise<any | null> => {
        const res = await productionTaskStore.fetchGetTaskForAllEquipment(
          state.typeOperationId
        );

        if (!res) return;

        state.items = getAllTaskForAllEquipment.value.map(getTableItem);

        return res;
      };

      if (options?.decorators?.fetch) {
        const res = await options.decorators.fetch(func)();

        return res;
      }

      return await func();
    } catch (error) {
      if (isClientError(error)) {
        showMessage('', error.message, 'e');
        return;
      }

      throw error;
    } finally {
      state.isFetching = false;
    }
  };

  const clearPagination = (): void => {
    const func = (): void => {
      productionTaskStore.cleanProductionTask();

      state.items = [];
    };

    if (options?.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  const getTableItem = (item: any): any => {
    return {
      employee: {
        countEntity: item.employment.quantityEntities,
        countPostion: item.employment.quantityPositions,
        time: getTimeMinutes(item.employment.executionTime)
      },
      currentEmployee: item.currentEmployment.map(current => ({
        countEntity: current.quantityEntities,
        countPostion: current.quantityPositions,
        time: getTimeMinutes(current.executionTime),
        operationName: current.full_name,
        operationId: current.tOperationId
      })),
      id: item.equipmentId,
      name: item.name
    };
  };

  const handlePrint = (): void => {
    printFromHtml('#body-equipment-by-production-task', {
      documentTitle: 'Оборудование по производственным заданиям'
    });
  };

  onMounted(async () => {
    clearPagination();
    await Promise.all([fetchTasks(), setOptions()]);
  });

  onUnmounted(() => {
    clearPagination();
  });

  return {
    state,
    clearPagination,
    fetchTasks,
    handlePrint,
    stateTypeOperationFilter
  };
};

export default useTableEquipmentByProductionTask;
