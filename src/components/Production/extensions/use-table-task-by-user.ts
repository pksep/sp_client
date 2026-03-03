import { ITableTaskByEntityItem } from '@/components/Production/interface';
import { useProductionTaskStore } from '@/stores/production-task';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { getTimeMinutes } from '@/utils/date/default-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  ModelProductionTask,
  StatusProductionTaskEnum,
  StockOrderType
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { onMounted, onUnmounted, reactive } from 'vue';

const useTableTaskByUser = (options?: IExtenstionOptions) => {
  const productionTaskStore = useProductionTaskStore();

  const { getProductionTask, getProductionTaskCount } =
    storeToRefs(productionTaskStore);

  const state = reactive<{
    isScrolling: boolean;
    items: ITableTaskByEntityItem[];
    isCanWatch: boolean;
    page: number;
    status: StatusProductionTaskEnum;
    responsibleUserIds: number[];
  }>({
    isScrolling: false,
    items: [],
    isCanWatch: true,
    page: 0,
    status: StatusProductionTaskEnum.active,
    responsibleUserIds: []
  });

  const fetchTasks = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      const res =
        await productionTaskStore.fetchGetProductionTaskWithOperationsPagination(
          {
            page: state.page,
            isBan: state.status === StatusProductionTaskEnum.archive,
            responsibleUserIds: state.responsibleUserIds
          }
        );

      if (!res) return;

      return res;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      if (!res) return;

      state.items = getProductionTask.value.map(getTableItem);

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    if (getProductionTask.value.length) {
      state.page += 1;
      await fetchTasks();
    }
  };

  const clearPagination = (): void => {
    const func = (): void => {
      state.page = 0;
      productionTaskStore.cleanProductionTask();
    };

    if (options?.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getProductionTaskCount.value,
      itemsLength: getProductionTask.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const getTableItem = (
    item: ModelProductionTask & {
      createdAt: string;
      commonTimeExecution: number;
      description: string;
    }
  ): ITableTaskByEntityItem => {
    return {
      id: item.id,
      dateCreate: getLocalDate(item.createdAt, '-'),
      type: getType(item.working_type),
      timeExecution: getTimeMinutes(item.commonTimeExecution),
      totalPercent: 0,
      dateExecution: getLocalDate(item.due_data),
      description: item.description
    };
  };

  const getType = (type: StockOrderType): string => {
    switch (type) {
      case StockOrderType.ass:
        return 'СБ';
        break;

      default:
        return 'МО';
        break;
    }
  };

  const reset = (): void => {
    state.isCanWatch = false;
    state.responsibleUserIds = [];
    state.status = StatusProductionTaskEnum.active;
    state.items = [];
    state.isCanWatch = true;
  };

  onMounted(async () => {
    clearPagination();
  });

  onUnmounted(() => {
    reset();
    clearPagination();
  });

  return {
    state,
    clearPagination,
    callPagination,
    reset,
    fetchTasks
  };
};

export default useTableTaskByUser;
