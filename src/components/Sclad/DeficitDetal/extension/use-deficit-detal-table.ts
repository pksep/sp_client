import useDetal from '@/api/detal';
import useShipments from '@/api/shipments';
import useStockOrder from '@/api/stock-order';
import {
  IDeficitDetalTableItem,
  TDetalDeficitStatus
} from '@/components/Sclad/DeficitDetal/interface/interface';
import useFilters from '@/extensions/filters/use-filter';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';
import { showMessage } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { getTimeFromHour } from '@/utils/time';
import { isClientError } from '@pksep/reqi';
import {
  enumDeficit,
  IResponseRowsPagination,
  lessPlusNum,
  ModelDetalDeficit,
  ModelStockOrder,
  ModelStockOrderItem,
  moreMinusNum,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import { nextTick } from 'process';
import { reactive, watch } from 'vue';

export const useDeficitDetalTable = (
  options?: IExtenstionOptions & {
    filters?: {
      searchString?: string;
      statusWorking?: statusWorkingsDeficit;
      statusDeficit?: enumDeficit;
      ordersIds?: number[];
      orderType?: OrderTypeEnum;
    };
  }
) => {
  const { fetchDetalDeficit } = useDetal();
  const shipmentStore = useShipmentStore();
  const { fetchAllShipmentsById } = useShipments();
  const stockStore = useStockOrderStore();
  const { fetchOneStockOrder } = useStockOrder();

  const { setQueries } = useFilters();

  const state = reactive<{
    isScrolling: boolean;
    selectEnumDeficit: enumDeficit;
    selectEnumStatus: statusWorkingsDeficit;
    stockIds: number[];
    shipmentsIds: number[];
    searchString: string;
    page: number;
    typeEntity: OrderTypeEnum;
    isCanFetch: boolean;
    items: IDeficitDetalTableItem[];
    countTotalItems: number;
  }>({
    isScrolling: false,
    page: 0,
    searchString: options?.filters?.searchString || '',
    selectEnumDeficit: options?.filters?.statusDeficit || enumDeficit.all,
    selectEnumStatus:
      options?.filters?.statusWorking || statusWorkingsDeficit.all,
    stockIds:
      options?.filters?.orderType === OrderTypeEnum.sclad
        ? options?.filters?.ordersIds || []
        : [],
    shipmentsIds:
      options?.filters?.orderType === OrderTypeEnum.buyer
        ? options?.filters?.ordersIds || []
        : [],
    typeEntity: options?.filters?.orderType || OrderTypeEnum.buyer,
    isCanFetch: true,
    items: [],
    countTotalItems: 0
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
    async () => {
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
    async (): Promise<IResponseRowsPagination<ModelDetalDeficit> | null> => {
      let detalIds = [];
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

        detalIds = shipmentsList.flatMap(shipment =>
          state.shipmentsIds.includes(shipment.id) && shipment.detals
            ? shipment.detals.map(detal => detal.id)
            : []
        );

        shipmentsIds = state.shipmentsIds;

        if (state.shipmentsIds.length && !detalIds.length) {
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

        detalIds = stockOrderList
          .filter(
            stock =>
              state.stockIds.includes(stock.id) &&
              stock.items.some(item => item.detal_id)
          )
          .flatMap(stock => stock.items.map(item => item.detal_id));

        detalIds = detalIds.flat();

        if (state.stockIds.length && !detalIds.length) {
          clearPagination();
          return null;
        }
      }

      // функция запроса данных
      const func =
        async (): Promise<IResponseRowsPagination<ModelDetalDeficit> | null> => {
          try {
            const res = await fetchDetalDeficit({
              statusWorking: state.selectEnumStatus,
              statusDeficit: state.selectEnumDeficit,
              shipmentIds: shipmentsIds,
              detalIds: detalIds,
              searchString: state.searchString,
              page: state.page
            });

            state.items = state.items.concat(res.rows.map(getDeficitDetal));
            state.countTotalItems = res.count;

            return res;
          } catch (error) {
            if (isClientError(error)) {
              showMessage('', error.message, 'e');
              return;
            }

            throw error;
          } finally {
            nextTick(() => {
              state.isCanFetch = true;
            });
          }
        };

      // если передан декоратор, то оборачиваем функию запрос в нее
      // в основном для loder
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

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.countTotalItems,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      state.items = [];
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const getDeficitDetal = (
    originDetal: ModelDetalDeficit
  ): IDeficitDetalTableItem => {
    let statusColor: TDetalDeficitStatus = 'red';
    let status = statusWorkingsDeficit.notOrder;

    const cnc = isCnc(originDetal) ? 'yes' : 'no';

    const normalTime = getTimeFromHour(+getNormalTime(originDetal));

    const deficitTakeIntoAccount = lessPlusNum(
      originDetal.deficit + originDetal.production_ordered
    );

    const dateUrgency = originDetal.shipment?.date_by_urgency
      ? getLocalDate(originDetal.shipment.date_by_urgency)
      : '-';

    const datePlane = originDetal.shipment?.date_shipments
      ? getLocalDate(originDetal.shipment.date_shipments)
      : '-';

    if (
      originDetal.production_ordered +
        originDetal.quantity -
        originDetal.deficit_by_sclad >=
      originDetal.min_remaining
    ) {
      status = statusWorkingsDeficit.order;
      statusColor = 'green';
    } else {
      status = statusWorkingsDeficit.notOrder;
      statusColor = 'red';
    }

    return {
      id: originDetal.id,
      cnc,
      datePlane,
      dateUrgency,
      deficitTakeIntoAccount,
      normalTime,
      status,
      statusType: statusColor,
      deficit: originDetal.deficit,
      demand: originDetal.deficit_by_sclad,
      designation: originDetal.designation,
      description: originDetal.description,
      document: originDetal.documents,
      minRemaining: originDetal.min_remaining,
      recommendedRemaining: originDetal.min_remaining * 3,
      myQuantity: originDetal.myQuantity,
      name: originDetal.name,
      parametrs: originDetal.parametrs,
      productionOrdered: originDetal.production_ordered,
      quantity: originDetal.quantity,
      quantityWithCbedAndProduct: moreMinusNum(
        originDetal.remainder_after_coming - originDetal.min_remaining
      ),
      realRemaining: deficitTakeIntoAccount,
      techProcess: originDetal.techProcesses,
      attention: originDetal.attention,
      discontinued: originDetal.discontinued,
      shipmentsCount: originDetal.shipments_kolvo || 0
    };
  };

  const isCnc = (detal: ModelDetalDeficit): boolean => {
    if (!detal?.techProcesses?.operations?.length) return false;
    const op = detal.techProcesses.operations;
    for (const item of op) {
      if (item?.typeOperation?.cpu) return true;
    }
    return false;
  };

  const getNormalTime = (detal: ModelDetalDeficit): string => {
    if (!detal.techProcesses?.id) return '0';
    try {
      let time = detal.techProcesses.operations.reduce((sum, operation) => {
        if (operation.ban) return sum;
        sum += operation.preTime + operation.helperTime + operation.mainTime;

        return sum;
      }, 0);

      time = time / 60;

      return time.toFixed(2);
    } catch (e) {
      console.error(e);
    }
  };

  const resetFilters = (): void => {
    clearPagination();
    state.searchString = '';
    state.selectEnumDeficit = enumDeficit.all;
    state.selectEnumStatus = statusWorkingsDeficit.all;
    state.shipmentsIds = [];
    state.stockIds = [];
  };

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

  // выбор в фильтре тега
  const unmountSelectFilter = (
    select: string,
    value: statusWorkingsDeficit | enumDeficit
  ): void => {
    if (value.length > 0) {
      state[select] = value[0];
    } else {
      if (Object.values(enumDeficit).some(val => val === value)) {
        state[select] = enumDeficit.all;
      } else {
        state[select] = statusWorkingsDeficit.all;
      }
    }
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

    console.log('stockOrderItem', stockOrderItem);

    changeMyQuantity(stockOrderItem.detal_id, value);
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
    changeMyQuantity(newItem.detal_id, value);
  };

  const changeMyQuantity = (id: number, minusValue: number): void => {
    const item = state.items.find(item => item.id === id);
    if (!item) return;

    item.myQuantity = moreMinusNum(item.myQuantity - minusValue);
    item.productionOrdered = item.productionOrdered + minusValue;
    item.realRemaining = item.realRemaining + minusValue;
    item.deficitTakeIntoAccount = item.deficitTakeIntoAccount + minusValue;

    let status = statusWorkingsDeficit.order;
    let statusColor: TDetalDeficitStatus = 'green';
    if (
      item.productionOrdered + item.quantity - item.demand >=
      item.minRemaining
    ) {
      status = statusWorkingsDeficit.order;
      statusColor = 'green';
    } else {
      status = statusWorkingsDeficit.notOrder;
      statusColor = 'red';
    }

    item.status = status;
    item.statusType = statusColor;
  };

  return {
    state,
    fetchProductDeficit,
    callPagination,
    staticOrderIds,
    clearPagination,
    resetFilters,
    getDeficitDetal,
    unmountSelectOrderFilter,
    unmountChangeTypeOrderFilter,
    unmountSelectFilter,
    changeMyQuantity,
    unmountChangeStockOrderItem,
    unmountDeleteStockOrderItem,
    unmountDeleteStockOrder
  };
};
