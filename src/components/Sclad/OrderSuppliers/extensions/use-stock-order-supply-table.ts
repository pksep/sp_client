import { IStockOrderSupplyItem } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import { useScladStore } from '@/stores/sclad';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { EntityTypes, ModelRemain } from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, toValue, watch } from 'vue';

const useStockOrderSupplyTable = (
  type: () => EntityTypes,
  options?: IExtenstionOptions
) => {
  const useSclad = useScladStore();

  const { getRemains, getRemainsCount } = storeToRefs(useSclad);

  const state = reactive<{
    isScrolling: boolean;
    searchString: string;
    page: number;
    items: IStockOrderSupplyItem[];
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    items: []
  });

  watch(
    () => state.searchString,
    async newSearchString => {
      state.searchString = newSearchString;
      state.page = 0;
      clearPagination();
      await fetchEntities();
    }
  );

  /**
   * Подгружает значение для таблицы StockOrderSupplyTable
   * @returns
   */
  const fetchEntities = async (): Promise<ModelRemain[] | null> => {
    const func = async (): Promise<ModelRemain[] | null> => {
      const res = await useSclad.fetchRemainsPagination({
        entityId: null,
        page: state.page,
        searchString: state.searchString,
        entityType: toValue(type)
      });

      if (res) state.items = getStockOrderSupply(getRemains.value);

      return res ? res.rows : null;
    };

    // Если есть декоратор для подгрузки, то оборачиваем основную функцию в нее
    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchEntities();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getRemainsCount.value,
      itemsLength: getRemains.value.length,
      state: state,
      scrollElement: '.stock-order-supply-table .scroll-wrapper__slot',
      doc: document
    });
  };

  const resetFilter = (): void => {
    state.searchString = '';
    clearPagination();
  };

  const clearPagination = (): void => {
    const func = () => {
      useSclad.clearRemains();
      state.page = 0;
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const getStockOrderSupply = (
    remainings: ModelRemain[]
  ): IStockOrderSupplyItem[] =>
    remainings.map(remaining => ({
      designation: remaining.designation,
      id: remaining.id,
      image: remaining.ava_path || '',
      minRemeining: remaining.min_remaining,
      name: remaining.name,
      onStorage: remaining.quantity,
      orderedFromCompany: remaining.shipments_kolvo,
      orderedOnProduction: remaining.production_ordered,
      quantity: remaining.in_kit,
      type: toValue(type)
    }));

  return {
    state,
    fetchEntities,
    callPagination,
    resetFilter,
    getRemains,
    getRemainsCount
  };
};

export default useStockOrderSupplyTable;
