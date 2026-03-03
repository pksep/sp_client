import useCalendar from '@/extensions/use-calendar';
import { useExpenditureStore } from '@/stores/expenditure';
import { IFilterTypeOption } from '@/UI/Filters/interface';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  IConsumptionItem,
  IConsumptionOrder,
  IUnmountSaveExpenditureWaybill
} from '@/views/Sclad/ConsumptionSclad/interfaces/interface';
import {
  ExpenditureTypeEnum,
  ModelCompany,
  ModelDocuments,
  ModelExpenditureConsumption,
  ModelShComplit,
  ModelWaybill,
  PositionItemType
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { nextTick, reactive, watch } from 'vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import { getLocalDate } from '@/utils/date/date-to-locale';

const useConsumptionScladTable = (options?: IExtenstionOptions) => {
  const useExpentiture = useExpenditureStore();

  const { getExpenditures, getExpendituresCount } = storeToRefs(useExpentiture);

  const { range, handleChange: handleRange } = useCalendar({
    defaultRange: {
      start: new Date(),
      end: new Date()
    }
  });

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
    consumer: ModelCompany | null;
    items: IConsumptionOrder[];
    type: ExpenditureTypeEnum[] | null;
    optionsType: IFilterTypeOption<ExpenditureTypeEnum>[];
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    consumer: null,
    items: [],
    type: [],
    optionsType: [
      {
        label: 'Склад',
        type: 'light-blue',
        value: ExpenditureTypeEnum.waybill
      },
      {
        label: 'Покупатель',
        type: 'blue',
        value: ExpenditureTypeEnum.shipment
      }
    ]
  });

  watch(
    () => state.searchString,
    async () => {
      clearPagination();
      await fetchConsumptions();
    }
  );

  watch(
    [range, () => state.type],
    async () => {
      clearPagination();
      await nextTick();
      await fetchConsumptions();
    },
    {
      deep: true
    }
  );

  const fetchConsumptions = async (): Promise<
    ModelExpenditureConsumption[] | null
  > => {
    const func = async (): Promise<ModelExpenditureConsumption[] | null> => {
      const date = getTimeForRequest(range.value);

      const customer: ExpenditureTypeEnum | null = state.type[0] || null;

      const res = await useExpentiture.fetchGetExpenditures({
        page: state.page,
        customer,
        dateRange: date,
        searchString: state.searchString
      });

      if (!res) return null;

      state.items = getConsumptionOrder(getExpenditures.value);
      return res.rows;
    };

    if (options?.decorators?.fetch) {
      return await options.decorators.fetch(func)();
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;

    await fetchConsumptions();
  };

  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getExpendituresCount.value,
      itemsLength: getExpenditures.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      useExpentiture.clearExpenditures();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const resetFilters = (): void => {
    clearPagination();
    state.searchString = '';
  };

  const getConsumptionOrder = (
    orders: ModelExpenditureConsumption[]
  ): IConsumptionOrder[] => orders.map(order => getOneConsumptionOrder(order));

  /**
   * Возвращает форматированный элемент для таблицы из ModelExpenditureConsumption
   * @param order
   * @returns
   */
  const getOneConsumptionOrder = (
    order: ModelExpenditureConsumption
  ): IConsumptionOrder => {
    const type = order.sh_complit_id
      ? ExpenditureTypeEnum.shipment
      : ExpenditureTypeEnum.waybill;

    let document: ModelDocuments | null = null;

    let items: IConsumptionItem[] = [];

    let orderId = null;

    switch (type) {
      case ExpenditureTypeEnum.shipment:
        document = order.sh_complit?.documents[0] || null;
        orderId = order.sh_complit_id;
        if (order.sh_complit)
          items = getConsumptionItemsByShComplit(order.sh_complit);
        break;

      case ExpenditureTypeEnum.waybill:
        document = order.waybill?.documents[0] || null;
        orderId = order.waybill_id;
        if (order.waybill) items = getConsumptionItemsByWaybill(order.waybill);
        break;
    }

    return {
      type,
      base: document?.name || '',
      baseId: document?.id || null,
      date: getLocalDate(order.createdAt, '-'),
      id: order.id,
      orderId,
      items
    };
  };

  /**
   * Получение элементов заказа из заказа на отгрузку
   * @param shComplit
   * @returns
   */
  const getConsumptionItemsByShComplit = (
    shComplit: ModelShComplit
  ): IConsumptionItem[] => {
    const items: IConsumptionItem[] = [];

    for (const shipment of shComplit.shipments) {
      let consumator = 'Склад';
      let consumatorId = null;
      const typeLabel = 'ИЗД';

      if (shipment.company_id) {
        consumator = shipment.company.name;
        consumatorId = shipment.company_id;
      }

      if (shipment.buyer) {
        consumator = shipment.buyer.name;
        consumatorId = shipment.buyer.id;
      }

      const shipped = shComplit.shipped_shipments.find(
        shiiped => shiiped.id === shipment.id
      );
      let count = 0;

      if (shipped) {
        count = shipped.shipped;
      }

      const item: IConsumptionItem = {
        shipmentsId: shipment.id,
        consumator,
        consumatorId,
        count,
        entityId: shipment.product.id,
        entityType: PositionItemType.product,
        name: shipment.product.name,
        numberOrder: shipment.number_order,
        attention: shipment.product.attention || false,
        discontinued: shipment.product.discontinued || false,
        description: shipment.product.description,
        typeLabel
      };

      items.push(item);
    }

    return items;
  };

  /**
   * Получение элементов заказа из накладной
   * @param waybill
   * @returns
   */
  const getConsumptionItemsByWaybill = (
    waybill: ModelWaybill
  ): IConsumptionItem[] => {
    const items: IConsumptionItem[] = [];

    for (const product of waybill.waybill_product) {
      let consumator = 'Склад';
      let consumatorId = null;
      let typeLabel = 'Д';

      if (waybill.company) {
        consumator = waybill.company.name;
        consumatorId = waybill.company_id;
      }

      switch (product.entity_type) {
        case PositionItemType.cbed:
          typeLabel = 'СБ';
          break;

        case PositionItemType.equipment:
          typeLabel = 'ОБ';
          break;

        case PositionItemType.instrument:
          typeLabel = 'ИНС';
          break;

        case PositionItemType.inventary:
          typeLabel = 'ИНВ';
          break;

        case PositionItemType.material:
          typeLabel = 'Д';
          break;

        case PositionItemType.product:
          typeLabel = 'ИЗД';
          break;

        default:
          break;
      }

      const entity =
        product.cbed ||
        product.product ||
        product.detal ||
        product.equipment ||
        product.tools ||
        product.instrument ||
        product.inventary ||
        product.material;

      const item: IConsumptionItem = {
        consumator,
        consumatorId,
        count: product.quantity,
        entityId: entity.id,
        entityType: product.entity_type,
        name: entity.name,
        numberOrder: waybill.name,
        discontinued: entity?.discontinued || false,
        attention: entity?.attention || false,
        description: entity?.description || '',
        typeLabel
      };

      items.push(item);
    }

    return items;
  };

  const unmountChangeWaybill = (data: IUnmountSaveExpenditureWaybill): void => {
    const originItem = getExpenditures.value.find(
      item => item.id === data.expenditure
    );

    if (originItem) {
      const cloned: ModelExpenditureConsumption = JSON.parse(
        JSON.stringify(originItem)
      );

      cloned.waybill.description = data.waybill.description;
      cloned.waybill.documents = data.waybill.documents;

      const newOrder = getOneConsumptionOrder(cloned);

      const oldOrder = state.items.find(item => item.id === newOrder.id);

      if (oldOrder) Object.assign(oldOrder, newOrder);
    }
  };

  const unmountSearch = (value: string): void => {
    state.searchString = value;
  };

  return {
    state,
    handleRange,
    range,
    fetchConsumptions,
    callPagination,
    resetFilters,
    clearPagination,
    getOneConsumptionOrder,
    unmountChangeWaybill,
    unmountSearch
  };
};

export default useConsumptionScladTable;
