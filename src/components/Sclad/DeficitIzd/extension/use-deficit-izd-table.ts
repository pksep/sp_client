import useProduct from '@/api/product';
import useShipments from '@/api/shipments';
import useStockOrder from '@/api/stock-order';
import useFilters from '@/extensions/filters/use-filter';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  enumDeficit,
  IResponseRowsPagination,
  ModelProductDeficit,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import { nextTick, reactive, watch } from 'vue';

export const useDeficitIzdTable = (
  options?: IExtenstionOptions & {
    filters?: {
      searchString?: string;
      selectEnumDeficit?: enumDeficit;
      selectEnumStatus?: statusWorkingsDeficit;
      ordersIds?: number[];
      orderType?: OrderTypeEnum;
    };
  }
) => {
  const { fetchDeficit } = useProduct();
  const shipmentStore = useShipmentStore();
  const { fetchAllShipmentsById } = useShipments();
  const stockStore = useStockOrderStore();
  const { fetchOneStockOrder } = useStockOrder();

  const { setQueries } = useFilters();

  const state = reactive<{
    isScrolling: boolean;
    isCanFetch: boolean;
    selectEnumDeficit: enumDeficit;
    selectEnumStatus: statusWorkingsDeficit;
    stockIds: number[];
    shipmentsIds: number[];
    searchString: string;
    page: number;
    typeEntity: OrderTypeEnum;
    items: ModelProductDeficit[];
    itemsTotalCount: number;
  }>({
    isScrolling: false,
    isCanFetch: true,
    page: 0,
    searchString: options?.filters?.searchString || '',
    selectEnumDeficit: options?.filters?.selectEnumDeficit || enumDeficit.all,
    selectEnumStatus:
      options?.filters?.selectEnumStatus || statusWorkingsDeficit.all,
    shipmentsIds:
      options?.filters?.orderType === OrderTypeEnum.buyer
        ? options?.filters?.ordersIds || []
        : [],
    stockIds:
      options?.filters?.orderType === OrderTypeEnum.sclad
        ? options?.filters?.ordersIds || []
        : [],
    typeEntity: options?.filters?.orderType || OrderTypeEnum.buyer,
    items: [],
    itemsTotalCount: 0
  });

  // используется для первой иницилизации фильтра по заказам, при переходе на страницу с сохраненными query параметрами
  const staticOrderIds = options?.filters?.ordersIds || [];

  watch(
    [
      () => state.searchString,
      () => state.selectEnumDeficit,
      () => state.selectEnumStatus,
      () => state.stockIds,
      () => state.shipmentsIds
    ],
    async () => {
      setPath();

      if (!state.isCanFetch) return;
      clearPagination();
      await fetchProductDeficit();
    }
  );

  watch(
    () => state.typeEntity,
    () => {
      // Если не были выбраны фильтро до, то ставим флаг на то, чтобы не грузить новый набор дефицитов
      if (!state.shipmentsIds.length && !state.stockIds.length) {
        state.isCanFetch = false;
        nextTick(() => {
          state.isCanFetch = true;
        });
      }

      state.shipmentsIds = [];
      state.stockIds = [];
    }
  );

  const fetchProductDeficit =
    async (): Promise<IResponseRowsPagination<ModelProductDeficit> | null> => {
      let productIds = [];
      let shipmentsIds = null;

      if (state.typeEntity === OrderTypeEnum.buyer) {
        const shipmentsList = shipmentStore.getShipments;

        // Если данные не подгружены, но фильтры переданы, то подгружаем значения для фильтров отдельно
        // Для ситуаций с сохраненными фильтрами
        if (!shipmentsList.length && state.shipmentsIds.length) {
          const promises = [];

          state.shipmentsIds.forEach(id => {
            promises.push(
              (async () => {
                const shipments = await fetchAllShipmentsById(id);

                if (shipments) {
                  shipmentsList.push(shipments);
                }
              })()
            );
          });

          await Promise.all(promises);
        }

        productIds = shipmentsList
          .filter(
            shipment =>
              state.shipmentsIds.includes(shipment.id) && shipment.product
          )
          .map(shipment => shipment.product.id);

        shipmentsIds = state.shipmentsIds;

        if (state.shipmentsIds.length && !productIds.length) {
          clearPagination();
          return null;
        }
      } else if (state.typeEntity === OrderTypeEnum.sclad) {
        const stockOrderList = stockStore.getStockOrders;
        // Если данные не подгружены, но фильтры переданы, то подгружаем значения для фильтров отдельно
        // Для ситуаций с сохраненными фильтрами
        if (!stockOrderList.length && state.stockIds.length) {
          const promises = [];

          state.stockIds.forEach(id => {
            promises.push(
              (async () => {
                const stockOrder = await fetchOneStockOrder({
                  id,
                  light: true
                });

                if (stockOrder) {
                  stockOrderList.push(stockOrder);
                }
              })()
            );
          });

          await Promise.all(promises);
        }

        productIds = stockOrderList
          .filter(
            stock =>
              state.stockIds.includes(stock.id) &&
              stock.items.some(item => item.product_id)
          )
          .flatMap(stock => stock.items.map(item => item.product_id));

        productIds = productIds.flat();

        if (state.stockIds.length && !productIds.length) {
          clearPagination();
          return null;
        }
      }
      // функция запроса данных
      const func =
        async (): Promise<IResponseRowsPagination<ModelProductDeficit> | null> => {
          const res = await fetchDeficit({
            statusWorking: state.selectEnumStatus,
            statusDeficit: state.selectEnumDeficit,
            shipmentIds: shipmentsIds,
            productIds: productIds,
            searchString: state.searchString,
            page: state.page
          });

          state.items = state.items.concat(res.rows);
          state.itemsTotalCount = res.count;

          return res;
        };

      // если передан декоратор, то оборачиваем функию запрос в нее
      // в основном для loader
      if (options?.decorators?.fetch) {
        const res = await options.decorators.fetch(func)();

        return res;
      }

      const res = await func();

      return res;
    };

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;

    await fetchProductDeficit();
  };

  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.itemsTotalCount,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      state.items = [];
      state.itemsTotalCount = 0;
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const resetFilters = (): void => {
    state.isCanFetch = false;
    nextTick(() => {
      state.isCanFetch = true;
    });

    clearPagination();
    state.searchString = '';
    state.selectEnumDeficit = enumDeficit.all;
    state.selectEnumStatus = statusWorkingsDeficit.all;
    state.shipmentsIds = [];
    state.stockIds = [];
  };

  /**
   * Сохраняет фильтры в url
   */
  const setPath = (): void => {
    const ordersIds =
      state.typeEntity === OrderTypeEnum.buyer
        ? state.shipmentsIds
        : state.stockIds;

    setQueries({
      q: state.searchString,
      statusDeficit: state.selectEnumDeficit,
      statusWorking: state.selectEnumStatus,
      ordersIds: ordersIds.map(order => order.toString()),
      orderType: state.typeEntity
    });
  };

  /**
   * Заменяем дефецит продукта по id
   * @param id
   * @param product
   */
  const setProductById = (id: number, product: ModelProductDeficit): void => {
    const item = state.items.find(item => item.id === id);

    if (item) {
      Object.assign(item, product);
    }
  };

  return {
    state,
    staticOrderIds,
    fetchProductDeficit,
    callPagination,
    clearPagination,
    resetFilters,
    setProductById
  };
};
