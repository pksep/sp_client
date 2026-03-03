import useCbed from '@/api/cbed';
import useShipments from '@/api/shipments';
import useStockOrder from '@/api/stock-order';
import { ITagOption } from '@/components/interface';
import { IDeficitCbedItem } from '@/components/Sclad/DeficitCbed/interface/interface';
import useFilters from '@/extensions/filters/use-filter';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { getTimeFromHour } from '@/utils/time';
import {
  enumDeficit,
  IResponseRowsPagination,
  ModelCbed,
  ModelStockOrder,
  ModelStockOrderItem,
  moreMinusNum,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import { nextTick, reactive, watch } from 'vue';

const useDeficitCbedTable = (
  options?: IExtenstionOptions & {
    filters?: {
      searchValue?: string;
      statusWorking?: statusWorkingsDeficit;
      statusDeficit?: enumDeficit;
      ordersIds?: number[];
      orderType?: OrderTypeEnum;
    };
  }
) => {
  const shipmentStore = useShipmentStore();
  const { fetchAllShipmentsById } = useShipments();
  const stockStore = useStockOrderStore();
  const { fetchOneStockOrder } = useStockOrder();

  const { fetchPaginateDeficit } = useCbed();
  const { setQueries } = useFilters();

  const state = reactive<{
    searchValue: string;
    page: number;
    statusWorking: statusWorkingsDeficit;
    optionsWorking: ITagOption<statusWorkingsDeficit>[];
    statusDeficit: enumDeficit;
    optionsDeficit: ITagOption<enumDeficit>[];
    stockIds: number[];
    shipmentsIds: number[];
    typeEntity: OrderTypeEnum;
    items: IDeficitCbedItem[];
    itemsTotalCount: number;
    isCanFetch: boolean;
  }>({
    searchValue: options?.filters?.searchValue || '',
    page: 0,
    statusWorking: options?.filters?.statusWorking || statusWorkingsDeficit.all,
    statusDeficit: options?.filters?.statusDeficit || enumDeficit.all,
    stockIds:
      options?.filters?.orderType === OrderTypeEnum.sclad
        ? options?.filters?.ordersIds || []
        : [],
    shipmentsIds:
      options?.filters?.orderType === OrderTypeEnum.buyer
        ? options?.filters?.ordersIds || []
        : [],
    typeEntity: options?.filters?.orderType || OrderTypeEnum.buyer,
    items: [],
    itemsTotalCount: 0,
    isCanFetch: false,
    optionsWorking: [
      {
        label: 'Заказано',
        value: statusWorkingsDeficit.order,
        type: 'green'
      },
      {
        label: 'Не заказано',
        value: statusWorkingsDeficit.notOrder,
        type: 'red'
      }
    ],
    optionsDeficit: [
      {
        label: 'Общие',
        value: enumDeficit.common,
        type: 'blue'
      },
      {
        label: 'Заказы покупателя',
        value: enumDeficit.customerOrders,
        type: 'green'
      }
    ]
  });

  // используется для первой иницилизации фильтра по заказам, при переходе на страницу с сохраненными query параметрами
  const staticOrderIds = options?.filters?.ordersIds || [];

  watch(
    [
      () => state.searchValue,
      () => state.statusDeficit,
      () => state.statusWorking,
      () => state.stockIds,
      () => state.shipmentsIds
    ],
    async () => {
      setPath();
      if (!state.isCanFetch) return;
      clearPagination();
      await fetchCbedDeficit();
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

  const unmountSearch = (value: string): void => {
    state.searchValue = value;
  };

  const unmountPaginate = async (value: boolean): Promise<void> => {
    if (!state.isCanFetch || !value) return;
    if (state.items.length >= state.itemsTotalCount) return;
    state.isCanFetch = false;

    await paginationFetch();
  };

  const unmountChangeStatusWorking = (value: statusWorkingsDeficit[]): void => {
    state.statusWorking = value[0] || statusWorkingsDeficit.all;
  };

  const unmountChangeStatusDeficit = (value: enumDeficit[]): void => {
    state.statusDeficit = value[0] || enumDeficit.all;
  };

  const fetchCbedDeficit = async (): Promise<
    IResponseRowsPagination<ModelCbed>
  > => {
    let cbedIds = [];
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

      cbedIds = shipmentsList
        .filter(
          shipment =>
            state.shipmentsIds.includes(shipment.id) && shipment.product
        )
        .flatMap(shipment => shipment.cbeds)
        .map(cbed => cbed.id);

      shipmentsIds = state.shipmentsIds;

      if (state.shipmentsIds.length && !cbedIds.length) {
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

      cbedIds = stockOrderList
        .filter(
          stock =>
            state.stockIds.includes(stock.id) &&
            stock.items.some(item => item.cbed_id)
        )
        .flatMap(stock => stock.items.map(item => item.cbed_id));

      cbedIds = cbedIds.flat();

      if (state.stockIds.length && !cbedIds.length) {
        clearPagination();
        return null;
      }
    }

    const func = async (): Promise<IResponseRowsPagination<ModelCbed>> => {
      const res = await fetchPaginateDeficit({
        statusWorking: state.statusWorking,
        statusDeficit: state.statusDeficit,
        cbedIds: cbedIds || [],
        shipmentIds: shipmentsIds || [],
        searchString: state.searchValue,
        page: state.page
      });

      state.items = state.items.concat(res.rows.map(getDeficiCbedItem));
      state.itemsTotalCount = res.count;

      nextTick(() => {
        state.isCanFetch = true;
      });

      return res;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();
      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;

    await fetchCbedDeficit();
  };

  const clearPagination = (): void => {
    const func = (): void => {
      state.page = 0;
      state.items = [];
      state.itemsTotalCount = 0;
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
      itemsCount: state.itemsTotalCount,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const getDeficiCbedItem = (cbed: ModelCbed): IDeficitCbedItem => {
    const statusType: 'green' | 'red' =
      cbed.production_ordered > 0 &&
      cbed.production_ordered + cbed.quantity - cbed.deficit_by_sclad >=
        cbed.min_remaining
        ? 'green'
        : 'red';

    let status: 'Заказано' | 'Не заказано' = 'Не заказано';
    if (statusType === 'green') {
      status = 'Заказано';
    }
    return {
      id: cbed.id,
      name: cbed.name,
      designation: cbed.designation,
      dateByShipment: cbed.actual_shipment?.date_shipments
        ? getLocalDate(cbed.actual_shipment.date_shipments)
        : '-',
      dateByUrgency: cbed?.actual_shipment?.date_by_urgency
        ? getLocalDate(cbed.actual_shipment.date_by_urgency)
        : '-',
      attention: cbed.attention,
      discontinued: cbed.discontinued,
      description: cbed.description,
      deficit: cbed.deficit,
      demand: cbed.deficit_by_sclad,
      remaining: cbed.quantity,
      minRemaining: cbed.min_remaining,
      recommendedRemaining: cbed.min_remaining * 3,
      timeNorm: cbed.parametrs[0]?.znach
        ? getTimeFromHour(+cbed.parametrs[0]?.znach)
        : '0 / 0',
      myQuantity: moreMinusNum(
        cbed.deficit_by_sclad - cbed.quantity - cbed.production_ordered
      ),
      orderedByProduction: cbed.production_ordered,
      realRemaining:
        cbed.production_ordered + cbed.quantity - cbed.deficit_by_sclad,
      status,
      statusType,
      shipmentsCount: cbed.shipments_kolvo,
      listCbed: cbed.listCbed
    };
  };

  const setCbedById = (cbed: IDeficitCbedItem): void => {
    const item = state.items.find(item => item.id === cbed.id);

    if (item) {
      Object.assign(item, cbed);
    }
  };

  /**
   * Изменяем количество "реального остатка" и "заказано на приозводстве"
   * @param id
   * @param minusValue
   */
  const changeMyQuantity = (
    id: number,
    minusValue: number,
    isChild: boolean = false
  ): void => {
    const item = state.items.find(item => item.id === id);

    if (!isChild) {
      item.myQuantity = moreMinusNum(item.myQuantity - minusValue);
      item.orderedByProduction = item.orderedByProduction + minusValue;
    } else {
      item.deficit = item.deficit - minusValue;
      item.demand = item.demand + minusValue;
    }

    item.realRemaining =
      item.orderedByProduction + item.remaining - item.demand;

    const statusType: 'green' | 'red' =
      item.orderedByProduction > 0 &&
      item.orderedByProduction + item.remaining - item.demand >=
        item.minRemaining
        ? 'green'
        : 'red';

    let status: 'Заказано' | 'Не заказано' = 'Не заказано';
    if (statusType === 'green') {
      status = 'Заказано';
    }

    item.status = status;
    item.statusType = statusType;

    for (const childrenCbed of item.listCbed) {
      const childrenItem = state.items.find(
        item => item.id === childrenCbed.id
      );

      if (!childrenItem) {
        continue;
      }

      const value = minusValue * childrenCbed.quantity;

      changeMyQuantity(childrenItem.id, value, true);
    }

    setCbedById(item);
  };

  /**
   * Обрабатывает перенос заказа склада в архив
   * @param item
   */
  const unmountDeleteStockOrder = (item: ModelStockOrder): void => {
    const unfinishedStockOrderItems = item.items.filter(item => !item.ban);

    unfinishedStockOrderItems.forEach(orderItem => {
      unmountDeleteStockOrderItem(orderItem);
    });
  };

  /**
   * Обрабатывает перенос в архив элемента заказа склада
   * @param stockOrderItem
   */
  const unmountDeleteStockOrderItem = (
    stockOrderItem: ModelStockOrderItem
  ): void => {
    const value = -stockOrderItem.count_shipments;

    changeMyQuantity(stockOrderItem.cbed_id, value);
  };

  /**
   * Обрабатывает изменения элемента заказа склада
   * @param newItem
   * @param oldItem
   */
  const unmountChangeStockOrderItem = (
    newItem: ModelStockOrderItem,
    oldItem: ModelStockOrderItem
  ): void => {
    const value = newItem.count_shipments - oldItem.count_shipments;
    changeMyQuantity(newItem.cbed_id, value);
  };

  // Получение id выбранных заказов в фильтре заказа
  const unmountSelectOrderFilter = (ids: number[]): void => {
    switch (state.typeEntity) {
      case OrderTypeEnum.buyer:
        state.shipmentsIds = ids;
        break;

      case OrderTypeEnum.sclad:
        state.stockIds = ids;
        break;
    }
  };

  // Смена типа в фильтре заказов
  const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
    state.typeEntity = type;
  };

  const setPath = (): void => {
    const ordersIds =
      state.typeEntity === OrderTypeEnum.buyer
        ? state.shipmentsIds
        : state.stockIds;

    setQueries({
      q: state.searchValue,
      statusDeficit: state.statusDeficit,
      statusWorking: state.statusWorking,
      ordersIds: ordersIds.map(order => order.toString()),
      orderType: state.typeEntity
    });
  };

  return {
    state,
    staticOrderIds,
    fetchCbedDeficit,
    clearPagination,
    callPagination,
    unmountSearch,
    unmountPaginate,
    changeMyQuantity,
    unmountChangeStockOrderItem,
    unmountDeleteStockOrderItem,
    unmountDeleteStockOrder,
    unmountChangeStatusWorking,
    unmountChangeStatusDeficit,
    unmountSelectOrderFilter,
    unmountChangeTypeOrderFilter
  };
};

export default useDeficitCbedTable;
