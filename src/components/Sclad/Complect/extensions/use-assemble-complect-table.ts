import {
  IComment,
  ITableComplectItem,
  ITableCompletKit
} from '@/components/Sclad/Complect/interfaces/interfaces';
import { useAssembleStore } from '@/stores/assemble';
import { useUsersStore } from '@/stores/users';
import { IParentItems } from '@/UI/interfaces/parent-filter';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  compareShipmentWorkingDate,
  EntityTypes,
  IFiltersByByOrder,
  IFiltersByParents,
  IzdType,
  ModelAssemble,
  ModelAssembleKit,
  moreMinusNum,
  OrderTypeEnum
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import {
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  toValue,
  watch
} from 'vue';

const useAssembleComplectTable = (
  assembleType: IzdType.cbed | IzdType.product,
  options?: IExtenstionOptions
) => {
  const assembleStore = useAssembleStore();
  const usersStore = useUsersStore();

  const { getAssembles, getAssemblesCount } = storeToRefs(assembleStore);
  const { getUsers } = storeToRefs(usersStore);

  const state = reactive<{
    items: ITableComplectItem[];
    isScrolling: boolean;
    page: number;
    searchString: string;
    type: 'all' | 'changed';
    typeEntity: OrderTypeEnum;
    shipmentsIds: number[];
    stockIds: number[];
    isShowDeactivate: boolean;
    countDisactiveKit: number;
    byParents: IFiltersByParents;
    isFetch: boolean;
  }>({
    items: [],
    isScrolling: false,
    page: 0,
    searchString: '',
    type: 'all',
    isShowDeactivate: false,
    countDisactiveKit: 0,
    typeEntity: OrderTypeEnum.buyer,
    shipmentsIds: [],
    stockIds: [],
    byParents: {
      productIds: [],
      cbedIds: [],
      detalIds: []
    },
    isFetch: true
  });

  watch(
    [
      () => state.searchString,
      () => state.isShowDeactivate,
      () => state.stockIds,
      () => state.shipmentsIds,
      () => state.byParents
    ],
    async () => {
      if (!state.isFetch) return;
      clearPagination();
      await nextTick();
      await fetchComplects();
    },
    {
      deep: true
    }
  );

  watch(
    () => state.type,
    () => {
      state.isShowDeactivate = state.type === 'changed';
    }
  );

  watch(
    () => state.typeEntity,
    async () => {
      state.isFetch = false;
      state.shipmentsIds = [];
      state.stockIds = [];
      clearPagination();
      await fetchComplects();
      state.isFetch = true;
    }
  );

  const fetchComplects = async (): Promise<void> => {
    const func = async (): Promise<void> => {
      let orderIds = [];

      if (state.typeEntity === OrderTypeEnum.buyer) {
        orderIds = state.shipmentsIds;
      } else if (state.typeEntity === OrderTypeEnum.sclad) {
        orderIds = state.stockIds;
      }

      let byOrder: IFiltersByByOrder | undefined;
      if (orderIds.length) {
        byOrder = {
          orderId: orderIds,
          customer: state.typeEntity
        };
      }

      await assembleStore.fetchAssemblePlan({
        type: toValue(assembleType),
        isShowDeactivate: state.isShowDeactivate,
        page: state.page,
        searchString: state.searchString,
        byParents: state.byParents,
        byOrder
      });

      state.items = getAssembles.value.map(getTableComplectItem);
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const clearPagination = async (): Promise<void> => {
    const func = async (): Promise<void> => {
      state.page = 0;
      assembleStore.clearAssemble();
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;
    await fetchComplects();
  };

  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getAssemblesCount.value,
      itemsLength: getAssembles.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const resetTable = (): void => {
    clearPagination();
    state.searchString = '';
  };

  const getTableComplectItem = (
    assemble: ModelAssemble &
      IComment & {
        precentCreated: string;
        startTime: string;
        totalNeedsByProductionTask: number;
        quantityToComplect: number;
        deficitByProductionTask: number;
        productionTaskId?: number;
        assemblyKits?: ModelAssembleKit[];
        calculatedCreateTime: string;
        calculateNeedsTime: string;
      }
  ): ITableComplectItem => {
    let readness = 0;

    if (assemble.collected) {
      const result = (assemble.collected / assemble.kolvo_shipments) * 100;
      readness = Math.ceil(result);
    }

    let kits = null;

    if (assemble.assemblyKits && assemble.assemblyKits.length) {
      kits = assemble.assemblyKits
        .filter(kit => !kit.ban)
        .map<ITableCompletKit>(kit => ({
          count: kit.kolvo_collected,
          id: kit.id,
          dataExecute: new Date(kit?.createdAt).toLocaleDateString('ru-RU'),
          executerId: kit.responsible_id,
          executer: getInitalUser(kit.responsible_id) || '-',
          isActualSpecification: kit.actual_spetificatoin,
          description: kit.description
        }));
    }

    return {
      image: assemble?.cbed?.ava_path || '',
      designation: assemble.cbed?.designation,
      description: assemble.cbed?.description,
      quantityToComplect: assemble?.quantityToComplect || 0,
      orderedByProductionTask: assemble.totalNeedsByProductionTask,
      productionTaskNumber: assemble.productionTaskId || '-',
      remainingByProductionTask: assemble.deficitByProductionTask,
      name: assemble.cbed?.name.trim(),
      discontinued: assemble?.cbed?.discontinued || false,
      ordred: assemble.cbed?.production_ordered,
      dateUrgency: getLocalDate(assemble?.shipment?.date_by_urgency, '-'),
      dataShipment: compareShipmentWorkingDate(assemble),
      operations: assemble?.cbed?.techProcesses?.operations?.length || 0,
      status: Number(assemble.precentCreated),
      entityId: assemble.cbed_id,
      readness,
      complited: assemble?.collected,
      remaining: moreMinusNum(
        assemble.kolvo_shipments - assemble.kolvo_create - assemble.collected
      ),
      deficits: assemble?.cbed?.deficit || 0,
      id: assemble.id,
      attention: assemble?.cbed?.attention || false,
      kits,
      comment: assemble.comment,
      startTime: assemble.startTime || null,
      totalTime: assemble.calculatedCreateTime,
      requiredTime: assemble.calculateNeedsTime
    };
  };

  const getInitalUser = (userId: number): string =>
    getUsers.value.find(user => user.id === userId)?.login || '';

  const getDisactiveCount = async (): Promise<void> => {
    state.countDisactiveKit = await assembleStore.fetchСountDisactiveKits(
      toValue(assembleType)
    );
  };

  const unmountParent = (value: IParentItems | IParentItems[] | null): void => {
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

  onMounted(async () => {
    assembleStore.clearAssemble();

    await Promise.all([
      getDisactiveCount(),
      usersStore.getAllUsers({ light: true, checkedCache: false })
    ]);
  });

  onUnmounted(() => {
    resetTable();
    assembleStore.clearAssemble();
  });

  return {
    state,
    fetchComplects,
    clearPagination,
    paginationFetch,
    callPagination,
    resetTable,
    unmountParent
  };
};

export default useAssembleComplectTable;
