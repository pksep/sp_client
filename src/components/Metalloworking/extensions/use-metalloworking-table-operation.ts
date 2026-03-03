import {
  IMetalloworkingTableOperationItem,
  IMetalloworkingTableOperationItemExtenasion,
  IShortOperationItem
} from '@/components/Metalloworking/interfaces/interfaces';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { IExportTableItems } from '@/UI/ExportTable/interface/interface';
import { IFilterTypeOption } from '@/UI/Filters/interface';
import { IParentItems } from '@/UI/interfaces/parent-filter';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { handleCalculateTime } from '@/utils/date/operation-time';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { getTimeFromMinute } from '@/utils/time';
import {
  EntityTypes,
  IFiltersByByOrder,
  IFiltersByParents,
  leftToDoByMarks,
  MetalloworkingStatus,
  ModelMarks,
  ModelMetaloworkingByOperation,
  ModelOperation,
  moreMinusNum,
  OrderTypeEnum,
  workingForMarks
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import printJS from 'print-js';
import { onMounted, onUnmounted, reactive, toValue, watch } from 'vue';

const useMetalloworkingTableOperation = (
  typeOperationId: () => number,
  options?: IExtenstionOptions
) => {
  const metalloworkinStore = useMetalworkingStore();

  const { getMetaloworkings, getMetaloworkingsCount } =
    storeToRefs(metalloworkinStore);

  const state = reactive<{
    isScrolling: boolean;
    items: IMetalloworkingTableOperationItemExtenasion[];
    page: number;
    searchString: string;
    status: MetalloworkingStatus[];
    isCanWatch: boolean;
    byParents: IFiltersByParents;
    typeOptions: IFilterTypeOption<MetalloworkingStatus>[];
    orderTypeEntity: OrderTypeEnum;
    shipmentsIds: number[];
    stockIds: number[];
    optionsSelectedColumns: IExportTableItems<
      keyof IMetalloworkingTableOperationItem
    >[];
    selectedColumns: Set<keyof IMetalloworkingTableOperationItem>;
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    isCanWatch: true,
    items: [],
    status: [MetalloworkingStatus.all],
    byParents: {
      cbedIds: [],
      detalIds: [],
      productIds: []
    },
    shipmentsIds: [],
    stockIds: [],
    orderTypeEntity: OrderTypeEnum.buyer,
    typeOptions: [
      {
        label: 'В очереди',
        type: 'orange',
        value: MetalloworkingStatus.calculating
      },
      {
        label: 'Выполняется',
        type: 'blue',
        value: MetalloworkingStatus.processing
      }
    ],
    selectedColumns: new Set(),
    optionsSelectedColumns: [
      {
        label: '№',
        field: 'number'
      },
      {
        label: 'Изображение',
        field: 'image'
      },
      {
        label: 'Обозначение',
        field: 'designation'
      },
      {
        label: 'Наименование',
        field: 'name'
      },
      {
        label: 'Кол-во, шт',
        field: 'count'
      },
      {
        label: 'Дата по срочности',
        field: 'dateUrgency'
      },
      {
        label: 'Дата плановой отгрузки',
        field: 'dateShipment'
      },
      {
        label: 'Параметры заготовки',
        field: 'parametrs'
      },
      {
        label: 'Заготовка',
        field: 'workpiece'
      },
      {
        label: 'Операции',
        field: 'operations'
      },
      {
        label: 'Предыдущая операция',
        field: 'prevOperation'
      },
      {
        label: 'Статус',
        field: 'status'
      },
      {
        label: 'Сделано, шт',
        field: 'complited'
      },
      {
        label: 'Осталось, шт',
        field: 'remaining'
      },
      {
        label: 'Норма времени',
        field: 'standartTime'
      },
      {
        label: 'Дата исполнения',
        field: 'dataExecution'
      },
      {
        label: 'Исполнитель',
        field: 'executer'
      },
      {
        label: 'Отработано, н.ч.',
        field: 'worked'
      },
      {
        label: 'Следущая операция',
        field: 'nextOperation'
      }
    ]
  });

  watch(
    [() => state.searchString, () => state.shipmentsIds, () => state.stockIds],
    async () => {
      if (state.isCanWatch) {
        clearPagination();
        await fetchOperations();
      }
    }
  );

  watch(
    [() => state.byParents, () => state.status],
    async () => {
      if (state.isCanWatch) {
        clearPagination();
        await fetchOperations();
      }
    },
    { deep: true }
  );

  watch(
    () => state.orderTypeEntity,
    async () => {
      try {
        state.isCanWatch = false;
        clearPagination();
        state.stockIds = [];
        state.shipmentsIds = [];
        await fetchOperations();
      } finally {
        state.isCanWatch = true;
      }
    }
  );

  const fetchOperations = async (): Promise<any | null> => {
    let orderIds = [];

    if (state.orderTypeEntity === OrderTypeEnum.buyer) {
      orderIds = state.shipmentsIds;
    } else if (state.orderTypeEntity === OrderTypeEnum.sclad) {
      orderIds = state.stockIds;
    }

    let byOrder: IFiltersByByOrder | undefined;
    if (orderIds.length) {
      byOrder = {
        orderId: orderIds,
        customer: state.orderTypeEntity
      };
    }

    // функция запроса данных
    const func = async (): Promise<any | null> => {
      const res =
        await metalloworkinStore.fetchAllMetalloworkingOperationPagination({
          page: state.page,
          byParents: state.byParents,
          byOrder,
          searchString: state.searchString,
          operationId: toValue(typeOperationId),
          status: state.status[0] || MetalloworkingStatus.all
        });

      if (res) {
        state.items = state.items.concat(
          res.rows.map(item => getOperationItems(item))
        );
        return res;
      }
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

    await fetchOperations();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getMetaloworkingsCount.value,
      itemsLength: getMetaloworkings.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      state.items = [];
      metalloworkinStore.clearMetallworking();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const resetFilters = (): void => {
    state.isCanWatch = false;
    state.searchString = '';
    state.isCanWatch = true;
  };

  const getOperationItems = (
    item: ModelMetaloworkingByOperation
  ): IMetalloworkingTableOperationItemExtenasion => {
    const [status, statusBadgesType] = getStatus(item);
    const count = moreMinusNum(item.kolvo_shipments - item.kolvo_create);
    return {
      id: item.id,
      shipmentId: item.shipment_id,
      attention: item.entity.attention,
      discontinued: item.entity.discontinued,
      complited: item.current.createCount,
      count: count,
      dataExecution: getDateExecuter(item),
      currentId: item.current.id,
      currentTypeId: item.current.tOperationId,
      dateShipment: getLocalDate(item?.shipment?.date_shipments, '-'),
      dateUrgency: getLocalDate(item?.shipment?.date_by_urgency, '-'),
      designation: item.entity.designation,
      executer: getUser(item),
      documents: item.entity?.documents || [],
      image: item.entity.ava_path || '',
      name: item.entity.name,
      descriptions: item.entity.description,
      operations: item?.entity?.techProcesses?.operations?.length || 0,
      parametrs: item.entity.workpiece_characterization,
      remaining: leftToDoByMarks(item.current, item),
      standartTime: getStandartTime(item),
      status,
      detalId: item.detal_id,
      worked: getTimeFromMinute(
        workingForMarks(item.current, item.current.marks)
      ),
      workpiece: item.entity?.mat_za_obj?.name || 'Нет заготовки',
      prevOperation: item.before ? getShortOperation(item, item.before) : null,
      nextOperation: item.after ? getShortOperation(item, item.after) : null,
      statusBadgesType
    };
  };

  const getStandartTime = (item: ModelMetaloworkingByOperation): string => {
    if (!item.current) return getTimeFromMinute(0);

    const count = moreMinusNum(item.kolvo_shipments - item.kolvo_create);

    const totalTime = handleCalculateTime(item.current, count);

    return getTimeFromMinute(totalTime);
  };

  const getStatus = (
    item: ModelMetaloworkingByOperation
  ): [string, 'blue' | 'orange' | 'green'] => {
    const countShipment = item.kolvo_shipments - item.kolvo_create;

    const countCreate = item.current.createCount;

    if (countShipment - countCreate <= 0) return ['Готово', 'green'];
    else if (countCreate) return ['Выполняется', 'blue'];
    else return ['В очереди', 'orange'];
  };

  const getUser = (item: ModelMetaloworkingByOperation): string =>
    item?.current?.typeOperation?.users?.[0]?.login || '-';

  const getShortOperation = (
    item: ModelMetaloworkingByOperation,
    operation: ModelOperation
  ): IShortOperationItem => {
    const total = item.entity.production_ordered;
    let complited = 0;

    if (operation.marks) {
      for (const mark of operation.marks) {
        if (!mark.ban && !mark.brak)
          complited += mark.kol - mark.quantity_shipped;
      }
    }

    return {
      id: operation.id,
      tOperationId: operation.tOperationId,
      name: operation.full_name,
      total,
      complited
    };
  };

  const findMark = (
    operationId: number,
    marks: ModelMarks[]
  ): ModelMarks | null => {
    return marks.find(mark => mark.oper_id === operationId);
  };

  const getDateExecuter = (item: ModelMetaloworkingByOperation): string => {
    if (!item.current?.marks && !item.current?.marks.length) return '-';

    const mark = findMark(item.current.id, item.current.marks);
    if (!mark || !mark.date_build) return '-';

    return getLocalDate(mark.date_build, '-');
  };

  const unmountChangePrantData = (
    value: IParentItems | IParentItems[] | null
  ): void => {
    state.byParents = {
      cbedIds: [],
      detalIds: [],
      productIds: []
    };

    if (!value) return;

    const addToFilter = (value: IParentItems): void => {
      switch (value.type) {
        case EntityTypes.cbed:
          state.byParents.cbedIds.push(value.id);
          break;

        case EntityTypes.product:
          state.byParents.productIds.push(value.id);
          break;

        case EntityTypes.detal:
          state.byParents.detalIds.push(value.id);
          break;

        default:
          break;
      }
    };

    if (Array.isArray(value)) {
      for (const item of value) {
        addToFilter(item);
      }
    } else {
      addToFilter(value);
    }
  };

  // Получение id выбранных заказов в фильтре заказа
  const unmountSelectOrderFilter = (ids: number[]): void => {
    switch (state.orderTypeEntity) {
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
    state.orderTypeEntity = type;
  };

  const unmountSelectColumns = (
    columns: Set<keyof IMetalloworkingTableOperationItem>
  ): void => {
    state.selectedColumns = columns;
  };

  const unmountPrint = (): void => {
    // Получаем все исппользуемые стили
    const styles = Array.from(
      document.querySelectorAll('link[rel="stylesheet"], style')
    )
      .map(node => node.outerHTML)
      .join('\n');

    printJS({
      printable: 'metalloworking-operation',
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Сборка',

      style: `
      ${styles}

      @page {
          size: A4 landscape !important;
          margin: 10mm
        }

      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          position: static !important;
        }
        body {
          zoom: 0.65;
        }
        
        body .link {
          color: black !important;
          text-decoration:none !important;
        }

        .no-print{
          display: none !important;
        }
      }
    `
    });
  };

  const unmountSearch = (value: string): void => {
    state.searchString = value;
  };

  onMounted(() => {
    clearPagination();
  });

  onUnmounted(() => {
    clearPagination();
  });

  return {
    state,
    resetFilters,
    clearPagination,
    callPagination,
    fetchOperations,
    paginationFetch,
    unmountChangePrantData,
    unmountChangeTypeOrderFilter,
    unmountSelectOrderFilter,
    unmountSelectColumns,
    unmountPrint,
    unmountSearch
  };
};

export default useMetalloworkingTableOperation;
