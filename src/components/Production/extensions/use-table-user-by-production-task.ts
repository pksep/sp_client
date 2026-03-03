import { ITableUserByProductionTaskItem } from '@/components/Production/interface';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import useSwitch from '@/extensions/use-switch';
import { useProductionTaskStore } from '@/stores/production-task';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { printFromHtml } from '@/utils/print/print-from-html';
import { getTimeFromMinute } from '@/utils/time';
import {
  EnumSubdivision,
  IUnicalUsers,
  StockOrderType
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { onMounted, onUnmounted, reactive, watch } from 'vue';

const useTableUserByProductionTask = (options?: IExtenstionOptions) => {
  const productionTaskStore = useProductionTaskStore();
  const { handleSwitch, types: switchTypes } = useSwitch([
    {
      label: 'Сборка',
      value: EnumSubdivision.Assemble
    },

    {
      label: 'Склад',
      value: EnumSubdivision.Sclad
    },

    {
      label: 'Металлообработка',
      value: EnumSubdivision.Metaloworking
    }
  ]);

  const { getAllTaskForAllUser } = storeToRefs(productionTaskStore);

  const state = reactive<{
    isScrolling: boolean;
    items: ITableUserByProductionTaskItem[];
    type: EnumSubdivision;
    orderType: StockOrderType;
    isCanWatch: boolean;
  }>({
    isScrolling: false,
    items: [],
    type: EnumSubdivision.Assemble,
    isCanWatch: true,
    orderType: StockOrderType.ass
  });

  watch(
    () => state.type,
    async () => {
      if (!state.isCanWatch) return;

      clearPagination();
      await fetchTasks();
    }
  );

  const fetchTasks = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      const res = await productionTaskStore.fetchGetTaskForAllUser(state.type);

      if (!res) return;

      state.items = getAllTaskForAllUser.value.map(getTableItem);

      return res;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const clearPagination = (): void => {
    const func = (): void => {
      productionTaskStore.cleanProductionTask();
    };

    if (options?.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  const reset = (): void => {
    state.isCanWatch = false;
    state.type = EnumSubdivision.Assemble;
    state.isCanWatch = true;
  };

  const getTableItem = (item: IUnicalUsers): ITableUserByProductionTaskItem => {
    return {
      employee: {
        countEntity: item.employment.quantityEntities,
        countStorageEntity: item.employment.storageQuantityEntities,
        countPostion: item.employment.quantityPositions,
        countStoragePosition: item.employment.storageQuantityPositions,
        time: getTimeFromMinute(item.employment.executionTime),
        storageTime: getTimeFromMinute(item.employment.storageExecutionTime)
      },
      currentEmployee: item.currentEmployment.map(current => ({
        countEntity: current.quantityEntities,
        countStorageEntity: current.storageQuantityEntities,
        countPostion: current.quantityPositions,
        countStoragePosition: current.storageQuantityPositions,
        time: getTimeFromMinute(current.executionTime),
        storageTime: getTimeFromMinute(current.storageExecutionTime),
        operationName: current.full_name,
        operationId: current.tOperationId
      })),
      id: item.userId,
      tabelNumber: item.tabel,
      name: item.login
    };
  };

  const unmountSwitch = (choosed: ISwitchEmitItem<EnumSubdivision>): void => {
    state.type = handleSwitch(choosed);

    if (state.type === EnumSubdivision.Assemble) {
      state.orderType = StockOrderType.ass;
    } else {
      state.orderType = StockOrderType.metall;
    }
  };

  const handlePrint = (): void => {
    printFromHtml('#body-user-by-production-task', {
      documentTitle: 'Пользователи по производственным заданиям'
    });
  };

  onMounted(async () => {
    clearPagination();
    fetchTasks();
  });

  onUnmounted(() => {
    reset();
    clearPagination();
  });

  return {
    unmountSwitch,
    switchTypes,
    state,
    clearPagination,
    fetchTasks,
    handlePrint
  };
};

export default useTableUserByProductionTask;
