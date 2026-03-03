import { handleScroll } from '@/utils/pagination';
import { reactive } from 'vue';
import type { PaginationProps } from './interface/interface';

interface PaginationReturn {
  update?: () => Promise<void>;
  callPagination: (event: Event) => void;
  fetchData: () => Promise<void>;
  updateItemsCount: (props: { count: number; length: number }) => void;
}

export const usePagination = (props: PaginationProps): PaginationReturn => {
  const state = reactive({
    page: 0,
    isActive: false,
    isTableScrolling: false,
    itemsCount: props.itemsCount,
    itemsLength: props.itemsLength
  });

  const fetchData = async (page: number = 0): Promise<void> => {
    await props.paginationFunction({ page });
  };

  const paginationFetch = async (): Promise<void> => {
    state.page += 1;
    await fetchData(state.page);
  };

  const update = async (): Promise<void> => {
    clearPaginationData();
    await fetchData();
  };

  const clearPaginationData = (): void => {
    state.page = 0;
  };

  const updateItemsCount = (items: { count: number; length: number }): void => {
    state.itemsCount = items.count;
    state.itemsLength = items.length;
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.itemsCount,
      itemsLength: state.itemsLength,
      state: state,
      scrollElement: `.${props.type} .scroll-wrapper__slot`
    });
  };

  return {
    update,
    updateItemsCount,
    fetchData,
    callPagination
  };
};
