import {
  IOrderToWayTableOrder,
  TOrderToWayTableOrderColor
} from '@/components/Sclad/OrderToWay/interface';
import useCalendar from '@/extensions/use-calendar';
import useTransate from '@/extensions/use-translate';
import { useStockOrderStore } from '@/stores/stock-order';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  IResponseRowsPagination,
  ModelDeliveries,
  ModelStockOrder,
  StockOrderType
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import printJS from 'print-js';
import { computed, nextTick, reactive, watch } from 'vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import { useRoute, useRouter } from 'vue-router';
import { IRangeForDatePicker } from '@pksep/yui';
import useSwitch from '@/extensions/use-switch';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import { useDeliveriesStore } from '@/stores/deliveries';
import useOrderTooltip from '@/components/Sclad/Order/extension/use-order-tooltip';
import { TOrderTypeTooltip } from '@/components/Sclad/Order/interface';

const useOrderToWayTable = (
  options?: IExtenstionOptions & {
    filters?: {
      q?: string;
      rangeStart?: Date | null;
      rangeEnd?: Date | null;
      type: number;
    };
  }
) => {
  const useStockOrder = useStockOrderStore();
  const deliveriesStore = useDeliveriesStore();
  const { getStockOrders, getStockOrdersCount } = storeToRefs(useStockOrder);
  const { getAllDeliveries, getAllDeliveriesCount } =
    storeToRefs(deliveriesStore);

  const route = useRoute();
  const router = useRouter();

  const { $tt } = useTransate();

  const { range, handleChange } = useCalendar({
    defaultRange: {
      start:
        options?.filters?.rangeStart !== undefined
          ? options.filters.rangeStart
          : new Date(),
      end:
        options?.filters?.rangeEnd !== undefined
          ? options.filters.rangeEnd
          : new Date()
    }
  });

  const {
    getTooltipByStockOrderItems,
    getTooltipTypeByStockOrder,
    getTooltipItemsByDelivery
  } = useOrderTooltip();

  const {
    types: switchType,
    handleSwitch,
    getLabelByValue
  } = useSwitch([
    {
      label: 'Сборка',
      value: 1
    },
    {
      label: 'Металлообработка',
      value: 2
    },
    {
      label: 'Компания',
      value: 3
    }
  ]);

  const state = reactive<{
    isScrolling: boolean;
    searchString: string;
    page: number;
    isCanFetch: boolean;
    type: number;
    items: IOrderToWayTableOrder[];
  }>({
    isScrolling: false,
    page: 0,
    searchString: options?.filters?.q || '',
    isCanFetch: true,
    type: options?.filters?.type || 1,
    items: []
  });

  const selecteSwitchLabel = computed(() => getLabelByValue(state.type));

  watch(
    () => state.searchString,
    async newSearchString => {
      if (!state.isCanFetch) return;
      state.searchString = newSearchString;
      state.page = 0;
      clearPagination();
      await fetchOrderToWay();
    }
  );

  watch(
    [range, () => state.type],
    async () => {
      if (!state.isCanFetch) return;
      state.page = 0;
      clearPagination();
      await fetchOrderToWay();
    },
    {
      deep: true
    }
  );

  const fetchOrderToWay =
    async (): Promise<IResponseRowsPagination<ModelStockOrder> | null> => {
      const func =
        async (): Promise<IResponseRowsPagination<ModelStockOrder> | null> => {
          const date = getTimeForRequest(range.value);

          let res;

          if ([1, 2].includes(state.type)) {
            const assing = {
              1: StockOrderType.ass,
              2: StockOrderType.metall
            };
            res = await useStockOrder.fetchAllStockOrdersToWayPagination({
              searchString: state.searchString,
              page: state.page,
              dateRange: date,
              type: assing[state.type]
            });

            if (res) {
              state.items = getStockOrdersToWay(getStockOrders.value);
            }
          }

          if (state.type === 3) {
            res = await deliveriesStore.fetchGetDeliveriesPagination({
              dateRange: date,
              page: state.page,
              searchString: state.searchString
            });

            if (res) {
              state.items = getAllDeliveries.value.map(getItemByDelivery);
            }
          }

          return res;
        };

      if (options?.decorators?.fetch) {
        const res = await options.decorators.fetch(func)();

        return res;
      }

      return await func();
    };

  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchOrderToWay();
  };

  const callPagination = (event: Event): void => {
    let itemsCount = 0;
    let itemsLength = 0;

    if ([1, 2].includes(state.type)) {
      itemsCount = getStockOrdersCount.value;
      itemsLength = getStockOrders.value.length;
    }

    if (state.type === 3) {
      itemsCount = getAllDeliveriesCount.value;
      itemsLength = getAllDeliveries.value.length;
    }

    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount,
      itemsLength,
      state: state,
      scrollElement: '.scroll-wrapper__slot',
      doc: document
    });
  };

  const resetFilter = (): void => {
    state.isCanFetch = false;
    state.page = 0;
    state.searchString = '';
    clearPagination();

    nextTick(() => {
      state.isCanFetch = true;
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      useStockOrder.clearStockOrders();
      deliveriesStore.clearDelivery();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const printOrders = (orders: ModelStockOrder[]) => {
    const ordersToWay = getStockOrdersToWay(orders);

    const printedOrders = ordersToWay.map((order, idx) => ({
      ...order,
      idx: idx + 1,
      type: $tt(`orderToWay.table.body.providerType.${order.type}`),
      date_order: getLocalDateAndTime(String(order.date_order)),
      createdAt: getLocalDateAndTime(String(order.createdAt))
    }));

    printJS({
      printable: printedOrders,
      type: 'json',
      properties: [
        {
          field: 'idx',
          displayName: '№'
        },

        {
          field: 'number_order',
          displayName: $tt('orderToWay.table.headers.number')
        },

        {
          field: 'createdAt',
          displayName: $tt('orderToWay.table.headers.dataCreate')
        },

        {
          field: 'type',
          displayName: $tt('orderToWay.table.headers.provider')
        },
        {
          field: 'name',
          displayName: $tt('orderToWay.table.headers.nameProveder')
        },

        {
          field: 'date_order',
          displayName: $tt('orderToWay.table.headers.numberWaybillAndDate')
        },

        {
          field: 'sum',
          displayName: $tt('orderToWay.table.headers.sum')
        }
      ],
      header: 'Заказано/в пути',
      style: 'td:last-child { text-align: center }'
    });
  };

  const getStockOrdersToWay = (
    orders: ModelStockOrder[]
  ): IOrderToWayTableOrder[] => {
    const result = orders.map<IOrderToWayTableOrder>(order => {
      const numberOrder = getNumberOrder(order);
      const [type, typeColor] = getTypeOrder(order);
      const sum = '-';
      const name = getName(order);
      const tooltips = getTooltipByStockOrderItems(order.items);
      const tooltipType = getTooltipTypeByStockOrder(order);

      return {
        isSelected: false,
        numberOrder,
        typeColor,
        sum,
        name,
        type,
        tooltips,
        tooltipType,
        createdAt: order.createdAt,
        id: order.id
      };
    });

    return result;
  };

  const getItemByDelivery = (item: ModelDeliveries): IOrderToWayTableOrder => {
    const numberOrder = item.number_order;
    const numberBill =
      item.number_check + ' от ' + getLocalDate(item.createdAt, '-');
    const type = 'delivery';
    const sum = item.count.toString();
    const name = item.company?.name || '';
    const tooltips = getTooltipItemsByDelivery(item);
    const tooltipType: TOrderTypeTooltip = 'dilivery';
    const createdAt = item.createdAt;

    return {
      id: item.id,
      isSelected: false,
      companyId: item.company_id,
      numberOrder,
      numberBill,
      type,
      sum,
      name,
      tooltips,
      tooltipType,
      createdAt
    };
  };

  const getNumberOrder = (item: ModelStockOrder): string => {
    let numberOrder = '-';

    if (item.number_order) {
      numberOrder = item.number_order;

      if (item.createdAt) {
        numberOrder += ` от ${getLocalDate(item.createdAt, '-')}`;
      }
    }

    return numberOrder;
  };

  const getTypeOrder = (
    item: ModelStockOrder
  ): [StockOrderType, TOrderToWayTableOrderColor] => {
    switch (item.type) {
      case 'ass':
        return [item.type, 'violet'];

      case 'metall':
        return [item.type, 'blue'];

      default:
        return [item.type, 'green'];
    }
  };

  const getName = (item: ModelStockOrder): string => {
    switch (item.type) {
      case StockOrderType.ass:
        return $tt('orderToWay.table.body.names.assembly');

      case 'metall':
        return $tt('orderToWay.table.body.names.metalloworking');

      default:
        return $tt('orderToWay.table.body.names.assembly');
    }
  };

  const unmountSearch = (value: string): void => {
    state.searchString = value;
    setPath();
  };

  const handleRange = (range?: IRangeForDatePicker | null): void => {
    handleChange(range);
    setPath();
  };

  const unmountSwitch = (choosed: ISwitchEmitItem<number>): void => {
    const type = handleSwitch(choosed);

    if (type) state.type = type;
    setPath();
  };

  const setPath = (): void => {
    const { name } = route;

    const query = {
      ...route.query,

      q: state.searchString || undefined,

      type: state.type.toString(),

      rangeStart: range.value?.start ? range.value?.start.toString() : null,

      rangeEnd: range.value?.end ? range.value?.end.toString() : null
    };

    router.replace({
      name,
      query
    });
  };

  return {
    state,
    range,
    handleRange,
    callPagination,
    fetchOrderToWay,
    paginationFetch,
    resetFilter,
    clearPagination,
    printOrders,
    getStockOrdersToWay,
    unmountSearch,
    switchType,
    unmountSwitch,
    selecteSwitchLabel
  };
};

export default useOrderToWayTable;
