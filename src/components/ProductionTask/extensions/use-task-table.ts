import { useProductionTaskStore } from '@/stores/production-task';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handlePagination, handleScroll } from '@/utils/pagination';
import {
  GetProductionTaskDtoZodType,
  StatusProductionTaskEnum,
  StockOrderType
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { onUnmounted, reactive, watch } from 'vue';

const useTaskTable = (options?: IExtenstionOptions) => {
  const productionTaskStore = useProductionTaskStore();

  const { getProductionTask, getProductionTaskCount } =
    storeToRefs(productionTaskStore);

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    status: StatusProductionTaskEnum;
    responsibleUserIds: number[] | number | null;
    productionOperationType: StockOrderType | undefined | null;
    searchValue?: string;
    isCanWatch: boolean;
    isCanPaginate: boolean;
    isFetching: boolean;
  }>({
    isScrolling: false,
    page: 0,
    status: StatusProductionTaskEnum.active,
    responsibleUserIds: null,
    productionOperationType: null,
    searchValue: '',
    isCanWatch: true,
    isCanPaginate: false,
    isFetching: false
  });

  watch(
    [() => state.status, () => state.searchValue],
    async () => {
      if (!state.isCanWatch) return;
      clearPagination();
      await fetchProductionTask();
    },
    {
      deep: true
    }
  );

  /**
   * Подгружает произодственные задания
   * @returns
   */
  const fetchProductionTask = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      state.isFetching = true;
      const params: GetProductionTaskDtoZodType = {
        page: state.page,
        isBan: state.status !== StatusProductionTaskEnum.active,
        responsibleUserIds: [],
        searchValue: state.searchValue
      };

      if (
        Array.isArray(state.responsibleUserIds) &&
        state.responsibleUserIds.length
      )
        params.responsibleUserIds = state.responsibleUserIds;

      if (state.productionOperationType)
        params.productionOperationType = state.productionOperationType;

      const res =
        await productionTaskStore.fetchGetProductionTaskPagination(params);

      if (state.isCanPaginate) {
        return await paginationFetch();
      }

      state.isFetching = false;

      return res;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  /**
   * Очищает данный
   * @returns
   */
  const clearPagination = () => {
    const func = (): void => {
      productionTaskStore.cleanProductionTask();
      state.page = 0;
    };

    if (options?.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  const reset = (): void => {
    clearPagination();
    state.isCanWatch = false;
    state.status = StatusProductionTaskEnum.active;
    state.page = 0;
    state.productionOperationType = null;
    state.searchValue = '';
    state.isCanWatch = true;
  };

  /**
   * Подгружает ещё произодственные задания
   */
  const paginationFetch = async (): Promise<void> => {
    if (getProductionTask.value.length) {
      // Блокируем возможность прямой пагинации из-за множества событий
      state.isCanPaginate = false;
      state.page += 1;
      return await handlePagination({
        fetchFunction: fetchProductionTask,
        itemsCount: getProductionTaskCount.value,
        itemsLength: getProductionTask.value.length
      });
    }
  };

  /**
   * Обновляет состояние флага пагинации
   * @param isCanPaginate
   */
  const unmountPaginate = async (isCanPaginate: boolean): Promise<void> => {
    state.isCanPaginate = isCanPaginate;

    // Если пагинация разрешена и не происходит загрузка данных - загружаем данные
    if (isCanPaginate && !state.isFetching) {
      await paginationFetch();
    }
  };

  // Заменяет значение поиска
  const unmountSearchValue = (value: string): void => {
    state.searchValue = value;
  };

  // Обрабатывает изменение статуса
  const unmountChangeStatus = (status: StatusProductionTaskEnum): void => {
    state.status = status;
  };

  /**
   * Обработчик скролла таблицы
   * @param event
   */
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

  onUnmounted(() => {
    reset();
  });

  return {
    clearPagination,
    callPagination,
    fetchProductionTask,
    paginationFetch,
    state,
    unmountSearchValue,
    unmountChangeStatus,
    unmountPaginate,
    reset
  };
};

export default useTaskTable;
