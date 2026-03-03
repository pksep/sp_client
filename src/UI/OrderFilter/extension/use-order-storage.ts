import { IStockOrderWithItems } from '@/stores/interfaces/sclad';
import { useStockOrderStore } from '@/stores/stock-order';
import { handleScroll } from '@/utils/pagination';
import { IzdType } from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { computed, ref, watch } from 'vue';

const useOrderStorage = (
  options: {
    scrollSelector?: string;
    modelsInclude?: IzdType[];
  } = {
    scrollSelector: '.scroll-wrapper__slot'
  }
) => {
  const useStorage = useStockOrderStore();

  const { getStockOrdersCount } = storeToRefs(useStorage);

  const getStockOrders = computed(
    () => useStorage.getStockOrders as IStockOrderWithItems[]
  );

  const searchString = ref<string>('');
  const page = ref<number>(1);
  const modelsInclude = ref<IzdType[]>(options.modelsInclude || []);

  const state = ref<{
    isScrolling: boolean;
  }>({
    isScrolling: false
  });

  watch(
    () => searchString.value,
    async newSearchString => {
      searchString.value = newSearchString;
      page.value = 1;
      useStorage.clearStockOrders();
      await fetchAllStockOrdersWithPagination();
    }
  );

  const fetchAllStockOrdersWithPagination = async (): Promise<any> => {
    const res = await useStorage.fetchAllStockOrdersPagination({
      archive: false,
      currentPage: page.value,
      searchString: searchString.value,
      modelsInclude: JSON.stringify(modelsInclude.value)
    });

    return res;
  };

  const paginationFetch = async (): Promise<void> => {
    page.value++;
    await fetchAllStockOrdersWithPagination();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getStockOrdersCount.value,
      itemsLength: getStockOrders.value.length,
      state: state,
      scrollElement: options.scrollSelector || '.scroll-wrapper__slot',
      doc: document
    });
  };

  const resetFilter = (): void => {
    page.value = 1;
    searchString.value = '';
    useStorage.clearStockOrders();
  };

  return {
    page,
    searchString,
    getStockOrders,
    fetchAllStockOrdersWithPagination,
    callPagination,
    paginationFetch,
    resetFilter
  };
};

export default useOrderStorage;
