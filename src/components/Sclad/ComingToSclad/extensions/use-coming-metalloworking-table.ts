import { IComing } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  EnumMetalloworkinCominFilter,
  ModelMetaloworkingComing,
  ParentTypeEnum
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, toValue, watch } from 'vue';

const useComingMetalloworkingTable = (
  options: IExtenstionOptions & { isCanWatch: () => boolean }
) => {
  const metalWorkingStore = useMetalworkingStore();
  const { getMetaloworkings, getMetaloworkingsCount } =
    storeToRefs(metalWorkingStore);

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
    parentType: ParentTypeEnum | null;
    parentId: number | null;
    filters: EnumMetalloworkinCominFilter;
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    parentId: null,
    parentType: null,
    filters: EnumMetalloworkinCominFilter.all
  });

  watch([() => state.searchString, () => state.filters], async () => {
    if (toValue(options.isCanWatch)) {
      clearPagination();
      await fetchMetaloworkingComing();
    }
  });

  const fetchMetaloworkingComing = async (): Promise<void> => {
    const func = async (): Promise<void> => {
      await metalWorkingStore.fetchMetaloworkingComing({
        page: state.page,
        searchString: state.searchString,
        filters: state.filters,
        parentData: {
          parentId: state.parentId,
          parentType: state.parentType
        }
      });
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchMetaloworkingComing();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getMetaloworkingsCount.value,
      itemsLength: getMetaloworkings.value.length,
      state: state,
      scrollElement: '.coming-table .scroll-wrapper__slot',
      doc: document
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      metalWorkingStore.clearMetallworking();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const getMetalloworkingComing = (
    comming: ModelMetaloworkingComing[]
  ): IComing[] => {
    const result: IComing[] = comming.map(metalloworking => {
      const isSelected: boolean = false;
      const countParish = metalloworking.maxCreateKol;
      const discontinued = metalloworking?.detal?.discontinued || false;
      const attention = metalloworking?.detal?.attention || false;

      return {
        ...metalloworking,
        isSelected,
        countParish,
        discontinued,
        attention
      };
    });

    return result;
  };

  const resetFilter = (): void => {
    state.searchString = '';
    state.filters = EnumMetalloworkinCominFilter.all;
  };

  return {
    state,
    fetchMetaloworkingComing,
    callPagination,
    paginationFetch,
    clearPagination,
    getMetalloworkingComing,
    getMetaloworkings,
    getMetaloworkingsCount,
    resetFilter
  };
};

export default useComingMetalloworkingTable;
