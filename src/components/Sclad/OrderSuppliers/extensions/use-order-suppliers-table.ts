import {
  EnumOrderSuppliers,
  EnumOrderSuppliersItemStatus
} from '@/components/Sclad/OrderSuppliers/enum';
import {
  IOrderSuppliersItem,
  TOrderSuppliersBadges,
  TOrderSuppliersNameBadges
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import useCalendar from '@/extensions/use-calendar';
import useSwitch from '@/extensions/use-switch';
import useTransate from '@/extensions/use-translate';
import { useDeliveriesStore } from '@/stores/deliveries';
import { useStockOrderStore } from '@/stores/stock-order';
import { showMessage } from '@/utils';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  AllDeliveryPaginationDtoZodType,
  AllStockOrderPaginationDtoZodType,
  EnumStatusDelivery,
  EnumStatusOrder,
  ModelDeliveries,
  ModelStockOrder,
  StockOrderType
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { computed, onMounted, reactive, watch } from 'vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import { useRoute, useRouter } from 'vue-router';
import { IRangeForDatePicker } from '@pksep/yui';
import { ITagOption } from '@/components/interface';
import { TOrderTypeTooltip } from '@/components/Sclad/Order/interface';
import useOrderTooltip from '@/components/Sclad/Order/extension/use-order-tooltip';
import { getLocalDate } from '@/utils/date/date-to-locale';

const useOrderSuppliersTable = (
  options?: IExtenstionOptions & {
    filters?: {
      type?: number;
      rangeStart?: Date | null;
      rangeEnd?: Date | null;
      q?: string;
      status?: EnumStatusOrder[];
    };
  }
) => {
  const stockOrderStore = useStockOrderStore();
  const deliveriesStore = useDeliveriesStore();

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

  const { getTooltipByStockOrderItems, getTooltipItemsByDelivery } =
    useOrderTooltip();

  const route = useRoute();
  const router = useRouter();

  const {
    types: switchType,
    handleSwitch,
    getLabelByValue
  } = useSwitch([
    {
      label: 'Сборка',
      value: 3
    },
    {
      label: 'Металлообработка',
      value: 4
    },
    {
      label: 'Компания',
      value: 2
    }
  ]);

  const { getStockOrders, getStockOrdersCount } = storeToRefs(stockOrderStore);
  const { getAllDeliveries, getAllDeliveriesCount } =
    storeToRefs(deliveriesStore);

  const overdueOptionStatus = {
    label: 'Просрочено',
    type: 'red',
    value: EnumStatusOrder.overdue
  };

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
    type: number;
    items: IOrderSuppliersItem[];
    status?: EnumStatusOrder[];
    optionStatus: ITagOption<EnumStatusOrder>[];
  }>({
    isScrolling: false,
    page: 0,
    searchString: options?.filters?.q || '',
    type: options?.filters?.type || 3,
    items: [],
    status: options?.filters?.status || [],
    optionStatus: [
      {
        label: 'В пути',
        value: EnumStatusOrder.ordered,
        type: 'yellow'
      },

      {
        label: 'Отгружено',
        type: 'green',
        value: EnumStatusOrder.shipped
      },

      {
        label: 'В архиве',
        type: 'pink',
        value: EnumStatusOrder.archive
      }
    ]
  });

  const selecteSwitchLabel = computed(() => getLabelByValue(state.type));

  watch(
    [() => state.type, () => state.searchString, range, () => state.status],
    async () => {
      clearPagination();
      await fetchOrderSuppliers();
    },
    {
      deep: true
    }
  );

  /**
   * Получает заказы у поставщиков
   * @returns
   */
  const fetchOrderSuppliers = async (): Promise<void> => {
    const isArchive = state.type === 5;
    const func = async (): Promise<void> => {
      const date = getTimeForRequest(range.value);
      let stocks = [];

      if (state.type !== 2) {
        stocks = await fetchStockOrder({
          isArchive,
          page: state.page,
          typeFilter: state.type,
          dateRange: date,
          modelsInclude: '[]',
          searchString: state.searchString,
          status: state.status
        });
      }

      let deliveries = [];

      if (state.type === 2) {
        deliveries = await fetchDeliveries({
          page: state.page,
          dateRange: date,
          searchString: state.searchString,
          status: state.status
        });
      }

      const newOrders = [];

      if (stocks.length)
        newOrders.push(...getOrderSuppliersItemByStock(stocks));

      if (deliveries.length)
        newOrders.push(...getOrderSuppliersItemsByDeliveries(deliveries));

      state.items.push(...newOrders);
    };

    // если есть декоратор, то оборачиваем основную функцию в него
    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  /**
   * Подгружает внутренние заказы
   * @param data
   * @returns
   */
  const fetchStockOrder = async (
    data: AllStockOrderPaginationDtoZodType
  ): Promise<ModelStockOrder[] | null> => {
    const result =
      await stockOrderStore.fetchAllStockOrdersWithPagination(data);

    if (result) return result.rows;

    return null;
  };

  const fetchDeliveries = async (
    data: AllDeliveryPaginationDtoZodType
  ): Promise<ModelDeliveries[] | null> => {
    const result = await deliveriesStore.fetchGetDeliveriesPagination(data);

    if (result) return result.rows;

    return null;
  };

  const paginationFetch = async (): Promise<void> => {
    state.page += 1;
    await fetchOrderSuppliers();
  };

  // Форматирует данные stockOrder в OrderSupplier
  const getOrderSuppliersItemByStock = (
    stocks: ModelStockOrder[]
  ): IOrderSuppliersItem[] => {
    const result: IOrderSuppliersItem[] = stocks.map(stock => {
      return getOneOrderSupplyItem(stock);
    });
    return result;
  };

  /**
   * Получает 1 отформатированный элемент
   * @param stock
   * @returns
   */
  const getOneOrderSupplyItem = (
    stock: ModelStockOrder
  ): IOrderSuppliersItem => {
    let badgesStatus: TOrderSuppliersBadges = stock.ban ? 'pink' : 'yellow';
    let status = stock.ban
      ? $tt(
          `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.archive}`
        )
      : $tt(
          `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.onTheWay}`
        );
    const tooltips = getTooltipByStockOrderItems(stock.items);

    const name =
      stock.type === StockOrderType.ass ? 'Сборка' : 'Металлообработка';

    // Устанавливаем цвет для наименования поставщика
    let nameBadgesStatus: TOrderSuppliersNameBadges = 'blue';
    if (stock.type === StockOrderType.ass) {
      nameBadgesStatus = 'violet';
    }

    const tooltipType: TOrderTypeTooltip = stock.type;

    // Проверяем каждый заказ на отгрузку
    if (stock.items && !stock.ban) {
      // Проходимся по каждому элементу в заказе и суммируем сколько сделано и сколько заказано
      const sum = stock.items.reduce(
        (acc, item) => {
          if (item.ban) return acc;

          acc.created += item.count_create;
          acc.shipment += item.count_shipments;

          return acc;
        },
        {
          shipment: 0,
          created: 0
        }
      );

      // Если сделаного больше или равно заказаному, то заказ - отгружен
      if (sum.created >= sum.shipment) {
        badgesStatus = 'green';
        status = 'Отгружено';
      }
    }
    return {
      badgesStatus,
      dateArrival: '-',
      dateCreation: getLocalDate(stock.createdAt, '-'),
      id: stock.id,
      name,
      nameBadgesStatus,
      stockType: stock.type,
      numberBill: getLocalDate(stock.date_order, '-'),
      numberOrder: stock.number_order,
      sum: 0,
      type: EnumOrderSuppliers.stock,
      status,
      tooltips,
      tooltipType
    };
  };

  const getOrderSuppliersItemsByDeliveries = (
    deliveries: ModelDeliveries[]
  ): IOrderSuppliersItem[] =>
    deliveries.map(delivery => getOneOrderSuppliersItemByDelivery(delivery));

  const getOneOrderSuppliersItemByDelivery = (
    delivery: ModelDeliveries
  ): IOrderSuppliersItem => {
    const currentDate = new Date();

    const isOverdue = currentDate > new Date(delivery.date_shipments);
    let badgesStatus: TOrderSuppliersBadges = 'yellow';
    let status = '';

    if (isOverdue) {
      badgesStatus = 'red';
      status = $tt(
        `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.overdue}`
      );
    } else {
      switch (delivery.status) {
        case EnumStatusDelivery.order:
          badgesStatus = 'yellow';
          break;

        case EnumStatusDelivery.done:
          badgesStatus = 'green';
          break;
      }

      switch (delivery.status) {
        case EnumStatusDelivery.order:
          status = $tt(
            `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.onTheWay}`
          );
          break;

        case EnumStatusDelivery.done:
          status = $tt(
            `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.shipped}`
          );
          break;
      }
    }

    const name = delivery?.company?.name;

    const nameCheck =
      delivery.number_check + ' от ' + getLocalDate(delivery.createdAt, '-');

    const tooltips = getTooltipItemsByDelivery(delivery);

    const createdAt = getLocalDate(delivery.createdAt, '-');

    return {
      badgesStatus,
      dateArrival: getLocalDate(delivery.date_shipments, '-'),
      dateCreation: createdAt,
      id: delivery.id,
      companyId: delivery?.company_id,
      name: name,
      numberBill: nameCheck,
      numberOrder: delivery.number_order,
      status: status,
      sum: delivery.count,
      tooltips,
      tooltipType: 'dilivery',
      type: EnumOrderSuppliers.provider
    };
  };

  /**
   * Добавляет в массив 1 заказ.
   *
   * Если нет комплектаций в переданном заказе, то она подгрузится
   * @param stockOrder
   */
  const addOrderSupplyByStockOrder = async (
    stockOrder: ModelStockOrder
  ): Promise<void> => {
    const order: ModelStockOrder = JSON.parse(JSON.stringify(stockOrder));
    if (!order.items)
      order.items = await stockOrderStore.fetchGetStockOrderItemByStockOrerdId(
        order.id
      );

    const formated = getOneOrderSupplyItem(order);

    // Проеверка текущего выбранного типа
    // и возможности добавления переданного элемента
    let isCanToAddByType = false;
    const isStockType =
      (order.type === StockOrderType.ass && state.type === 3) ||
      (order.type === StockOrderType.metall && state.type === 4);
    if (state.type === 1 || isStockType) isCanToAddByType = true;

    if (isCanToAddByType) state.items.unshift(formated);
  };

  const addOrderSupplyByDelivery = async (
    deliver: ModelDeliveries
  ): Promise<void> => {
    let order: ModelDeliveries = JSON.parse(JSON.stringify(deliver));

    if (
      !order.materials ||
      !order.company ||
      !order.equipments ||
      !order.inventary ||
      !order.tools ||
      !order.documents
    ) {
      order = await deliveriesStore.getOneDelivery(order.id);
    }

    if (!order) {
      showMessage('', 'Ошибка создания заказа', 'e');
      return;
    }

    const formated = getOneOrderSuppliersItemByDelivery(order);

    // Проеверка текущего выбранного типа
    // и возможности добавления переданного элемента
    let isCanToAddByType = false;
    if (state.type === 1 || state.type === 2) isCanToAddByType = true;

    if (isCanToAddByType) state.items.unshift(formated);
  };

  /**
   * Очищает данные
   * @returns
   */
  const clearPagination = (): void => {
    const func = (): void => {
      stockOrderStore.clearStockOrders();
      deliveriesStore.clearDelivery();

      state.items = [];
      state.page = 0;
    };

    // если есть декоратор, то оборачиваем основную функцию в него
    if (options?.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  /**
   * Обрабатывает скрола таблицы
   * @param event
   */
  const callPagination = (event: Event): void => {
    let itemsCount = getStockOrdersCount.value;

    let itemsLength = getStockOrders.value.length;

    if (state.type === 2) {
      itemsCount = getAllDeliveriesCount.value;
      itemsLength = getAllDeliveries.value.length;
    }

    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount,
      itemsLength,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  /**
   * Обрабатывает изменения в YSwitch при измененных заголовках
   * @param choosed
   */
  const unmountSwitch = (choosed: { index: number; value: number }): void => {
    const type = handleSwitch(choosed);

    if (type) state.type = type;

    setTypeOptions();

    setPath();
  };

  /**
   * Убирает из списка элементов заказ, если фильтр не архивный
   * @param id
   */
  const unmountArchiveStockOrder = (id: number): void => {
    if (state.type !== 5) {
      state.items = state.items.filter(item => item.id !== id);
    }
  };

  const unmountSearch = (value: string): void => {
    state.searchString = value;
    setPath();
  };

  const unmountChangeStatus = (value: EnumStatusOrder[]): void => {
    if (value.length) {
      state.status = value;
    } else {
      state.status = [];
    }
    setPath();
  };

  const handleRange = (range?: IRangeForDatePicker | null): void => {
    handleChange(range);
    setPath();
  };

  /**
   * Устанавливает в query путя значения фильтра
   */
  const setPath = (): void => {
    const { name } = route;

    const query = {
      ...route.query,

      q: state.searchString || undefined,

      rangeStart: range.value?.start ? range.value?.start.toString() : null,

      rangeEnd: range.value?.end ? range.value?.end.toString() : null,

      type: state.type.toString(),

      status: state.status || undefined
    };

    router.replace({
      name,
      query
    });
  };

  const setTypeOptions = (): void => {
    // Если выбрана сборка или металлообработка
    if ([4, 3].includes(state.type)) {
      state.optionStatus = state.optionStatus.filter(
        value => value.value !== EnumStatusOrder.overdue
      );
      // Если есть статусы пришедшие из route
      if (state.status) {
        // Ищем статус с "Просрочено"
        const overdue = state.status.find(
          value => value === EnumStatusOrder.overdue
        );

        // Если есть "Просрочено" убираем его
        if (overdue) {
          state.status = state.status.filter(
            value => value !== EnumStatusOrder.overdue
          );

          // Обновляем query с фильтрами
          setPath();
        }
      }
    } else {
      if (!state.optionStatus.includes(overdueOptionStatus))
        state.optionStatus = [...state.optionStatus, overdueOptionStatus];
    }
  };

  onMounted(async () => {
    setTypeOptions();
  });

  return {
    range,
    handleRange,
    state,
    addOrderSupplyByStockOrder,
    addOrderSupplyByDelivery,
    fetchOrderSuppliers,
    callPagination,
    paginationFetch,
    clearPagination,
    switchType,
    unmountSwitch,
    unmountSearch,
    unmountArchiveStockOrder,
    selecteSwitchLabel,
    unmountChangeStatus
  };
};

export default useOrderSuppliersTable;
