import { IOptionWithHint } from '@/components/interface';
import {
  IMetalloworkingExtensionTableItem,
  IMetalloworkingTableItem
} from '@/components/Metalloworking/interfaces/interfaces';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { IExportTableItems } from '@/UI/ExportTable/interface/interface';
import { IParentItems } from '@/UI/interfaces/parent-filter';
import useExportTable from '@/UI/ExportTable/extensions/use-export-table';
import { showMessage } from '@/utils';
import { IExtensionDecorators } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import numword from '@/utils/word/numword';
import {
  ModelMetaloworking,
  ModelTechProcess,
  moreMinusNum,
  OrderTypeEnum,
  precentWorksAsOperation,
  IFiltersByParents,
  EntityTypes,
  ModelDetal
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, watch } from 'vue';
import printJS from 'print-js';
import { $tt } from '@/utils/translate';
import { getTimeMinutes } from '@/utils/date/default-date';
import { calculateTotalProductionTime } from '@/utils/date/operation-time';
import { getLocalDate } from '@/utils/date/date-to-locale';

const useMetalloworkinTable = (options?: {
  decorators: IExtensionDecorators & {
    archive?: <T extends () => any>(calle: T) => () => Promise<void>;
  };
}) => {
  const metalWorkingStore = useMetalworkingStore();

  const {
    isOpen: isOpenSelectTablePrint,
    handleClose: handleCloseSelectTablePrint,
    handleOpen: handleOpenSelectTablePrint
  } = useExportTable();

  const { getMetaloworkings, getMetaloworkingsCount } =
    storeToRefs(metalWorkingStore);

  const state = reactive<{
    isScrolling: boolean;
    optionsSelectColumn: IExportTableItems<
      keyof (IMetalloworkingTableItem & { number: string })
    >[];
    items: IMetalloworkingExtensionTableItem[];
    page: number;
    shipmentsIds: number[] | null;
    childrenByProductionTaskIds: number[];
    stockIds: number[];
    searchString: string;
    selectColumns: Set<keyof (IMetalloworkingTableItem & { number: string })>;
    typeEntity: OrderTypeEnum | null;
    isCanWatch: boolean;
    usersOptions: IOptionWithHint[];
    usersId: string[];
    byParents: IFiltersByParents;
  }>({
    isScrolling: false,
    items: [],
    page: 0,
    childrenByProductionTaskIds: [],
    shipmentsIds: [],
    stockIds: [],
    searchString: '',
    typeEntity: OrderTypeEnum.buyer,
    selectColumns: new Set(),
    optionsSelectColumn: [
      {
        label: 'number',
        field: 'number'
      },
      {
        label: 'image',
        field: 'image'
      },
      {
        label: 'designation',
        field: 'designation'
      },
      {
        label: 'name',
        field: 'name'
      },
      {
        label: 'orderedByProduction',
        field: 'orderedByProduction'
      },
      {
        label: 'ordered',
        field: 'ordered'
      },
      {
        label: 'calculateNeedsTime',
        field: 'calculateNeedsTime'
      },
      {
        label: 'calculatedCreateTime',
        field: 'calculatedCreateTime'
      },
      {
        label: 'dateByUrgency',
        field: 'dateByUrgency'
      },
      {
        label: 'dateShipment',
        field: 'dateShipment'
      },
      {
        label: 'workpieceParameters',
        field: 'workpieceParameters'
      },
      {
        label: 'material',
        field: 'material'
      },

      {
        label: 'readness',
        field: 'readness'
      },

      {
        label: 'operations',
        field: 'operations'
      },
      {
        label: 'timeToProduction',
        field: 'timeToProduction'
      },
      {
        label: 'waste',
        field: 'waste'
      }
    ],
    isCanWatch: true,
    usersOptions: [],
    usersId: [],
    byParents: {
      productIds: [],
      cbedIds: [],
      detalIds: []
    }
  });

  const unmountUpdateByDetalId = async (detalId: number): Promise<void> => {
    const item = state.items.find(item => item.entityId === detalId);

    const newMetalloworking =
      await metalWorkingStore.fetchMetalloworkingByDetalIdLight(detalId);

    const newItemWithAdditionalData = {
      ...newMetalloworking,
      precentCreated: String(precentWorksAsOperation(newMetalloworking)),
      tech_process: newMetalloworking.detal.techProcesses
    };

    const formtedItem = getMetalloworkingExtensionTableItem(
      newItemWithAdditionalData
    );

    Object.assign(item, formtedItem);
  };

  watch(
    [
      () => state.searchString,
      () => state.stockIds,
      () => state.shipmentsIds,
      () => state.usersId,
      () => state.byParents
    ],
    async () => {
      if (!state.isCanWatch) return;
      clearPagination();
      await fetchOrderPagination();
    },
    {
      deep: true
    }
  );

  watch(
    () => state.typeEntity,
    async () => {
      clearPagination();
      state.isCanWatch = false;
      state.shipmentsIds = [];
      state.stockIds = [];
      await fetchOrderPagination();
      state.isCanWatch = true;
    }
  );

  const fetchOrderPagination = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      let orderIds = [];

      if (state.typeEntity === OrderTypeEnum.buyer) {
        orderIds = state.shipmentsIds;
      } else if (state.typeEntity === OrderTypeEnum.sclad) {
        orderIds = state.stockIds;
      }

      const userId = state.usersId[0] ? Number(state.usersId[0]) : null;

      let byOrder;
      if (orderIds.length) {
        byOrder = {
          orderId: orderIds,
          customer: state.typeEntity
        };
      }

      const res = await metalWorkingStore.fetchMetaloworkingPagination({
        page: state.page,
        isBan: false,
        childrenByProductionTaskIds: state.childrenByProductionTaskIds,
        byParents: state.byParents,
        byOrder,
        searchString: String(state.searchString),

        responsibleUserId: userId
      });

      state.items = getMetalloworkingExtensionTableItems(
        getMetaloworkings.value
      );

      return res;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    if (getMetaloworkings.value.length) {
      state.page += 1;
      await fetchOrderPagination();
    }
  };

  const clearPagination = (): void => {
    const func = (): void => {
      state.page = 0;
      metalWorkingStore.clearMetallworking();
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
      itemsCount: getMetaloworkingsCount.value,
      itemsLength: getMetaloworkings.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const getMetalloworkingExtensionTableItems = (
    items: (ModelMetaloworking & {
      tech_process?: ModelTechProcess;
      precentCreated: string;
      calculatedCreateTime: string;
      calculateNeedsTime: string;
    })[]
  ): IMetalloworkingExtensionTableItem[] =>
    items.map(item => getMetalloworkingExtensionTableItem(item));

  const getMetalloworkingExtensionTableItem = (
    item: ModelMetaloworking & {
      tech_process?: ModelTechProcess;
      precentCreated: string;
      calculatedCreateTime: string;
      calculateNeedsTime: string;
    }
  ): IMetalloworkingExtensionTableItem => {
    const orderedByProduction = item?.production_operation_pos.reduce(
      (sum: number, item: ModelDetal) => sum + item.quantity,
      0
    );

    const ordered = moreMinusNum(item?.kolvo_shipments - item?.kolvo_create);

    const totalTime = calculateTotalProductionTime(
      item.tech_process?.operations,
      ordered
    );

    const wasteFormated = item.detal?.workpiece_characterization?.trash
      ? Number(item.detal?.workpiece_characterization?.trash) || 0
      : 0;

    const waste = Number((wasteFormated * ordered).toFixed(3));

    const material =
      item.detal && item.detal.mat_za_obj
        ? item.detal.mat_za_obj.name
        : 'Нет заготовки';

    const workpieceParameters = item.detal?.workpiece_characterization;

    return {
      material,
      timeToProduction: getTimeMinutes(totalTime),
      waste,
      attention: item.detal?.attention || false,
      discontinued: item?.detal?.discontinued || false,
      workpieceParameters: workpieceParameters,
      dateByUrgency: getLocalDate(item?.shipment?.date_by_urgency, '-'),
      operations: item?.tech_process?.operations?.length || 0,
      dateShipment: getLocalDate(item?.shipment?.date_shipments, '-'),
      designation: item?.detal?.designation || '-',
      name: item?.detal?.name || '-',
      entityId: item?.detal_id,
      id: item?.id,
      description: item.detal?.description || '',
      documents: item?.detal?.documents || [],
      image: item?.detal?.ava_path || '',
      ordered,
      orderedByProduction,
      readness: Number(item?.precentCreated),
      calculatedCreateTime: item.calculatedCreateTime,
      calculateNeedsTime: item.calculateNeedsTime
    };
  };

  const unmountSelectColumn = (
    cols: Set<keyof IMetalloworkingTableItem>
  ): void => {
    state.selectColumns = cols;
  };

  const unmountSearch = (value: string): void => {
    state.searchString = String(value);
  };

  const unmountCloseSelectTablePrint = (): void => {
    state.selectColumns.clear();
    handleCloseSelectTablePrint();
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

  const unmountArchive = async (metalloworkingIds: number[]): Promise<void> => {
    const func = async (): Promise<void> => {
      const promises = [];

      for (const id of metalloworkingIds) {
        const func = async (): Promise<number> => {
          const res = await metalWorkingStore.fetchMetalloworkingDelete(id);

          return res.id;
        };

        promises.push(func());
      }

      const res = await Promise.allSettled(promises);

      for (const response of res) {
        if (response.status === 'fulfilled') {
          state.items = state.items.filter(item => item.id !== response.value);
        }
      }

      if (res.every(item => item.status === 'fulfilled')) {
        const label = numword(res.length, ['Заказ', 'Заказы', 'Заказы']);
        const action = numword(res.length, [
          'перемещен',
          'перемещены',
          'перемещены'
        ]);
        showMessage(
          '',
          `${label} склада на металлообработку ${action} в архив`,
          's'
        );
      }

      if (res.some(item => item.status === 'rejected')) {
        if (res.some(item => item.status === 'fulfilled')) {
          showMessage('', 'Не все выбранные заказы перемещены в архив', 'w');
        } else {
          showMessage('', 'Не удалось переместить заказы в архив', 'e');
        }
      }
    };

    if (options?.decorators?.archive) {
      await options.decorators.archive(func)();
    }

    await func();
  };

  const handlePrint = (): void => {
    let items: Partial<IMetalloworkingTableItem>[] = state.items;

    if (state.selectColumns.has('number'))
      items = items.map((item, idx) => ({
        ...item,
        number: idx + 1
      }));

    const availableColumn = state.optionsSelectColumn.filter(column =>
      state.selectColumns.has(column.field)
    );

    printJS({
      printable: items,
      properties: availableColumn.map(column => ({
        field: column.field,
        displayName: $tt(`metalloworkingTable.${column.label}`)
      })),
      type: 'json',
      documentTitle: 'Металлобработка',
      onPrintDialogClose: () => unmountCloseSelectTablePrint()
    });
  };

  return {
    state,
    isOpenSelectTablePrint,
    unmountSelectColumn,
    unmountCloseSelectTablePrint,
    unmountSearch,
    unmountUpdateByDetalId,
    handleOpenSelectTablePrint,
    unmountChangePrantData,
    callPagination,
    clearPagination,
    fetchOrderPagination,
    paginationFetch,
    unmountArchive,
    handlePrint
  };
};

export default useMetalloworkinTable;
