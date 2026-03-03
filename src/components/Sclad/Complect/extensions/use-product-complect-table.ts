import {
  ITableComplectItem,
  ITableCompletKit
} from '@/components/Sclad/Complect/interfaces/interfaces';
import { useAssembleStore } from '@/stores/assemble';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';
import { useUsersStore } from '@/stores/users';
import { IParentItems } from '@/UI/interfaces/parent-filter';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  AssembleType,
  ByParenType,
  compareShipmentWorkingDate,
  EntityTypes,
  IzdType,
  ModelAssemble,
  moreMinusNum,
  OrderTypeEnum
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { nextTick, onMounted, onUnmounted, reactive, watch } from 'vue';

const useAssembleComplectTable = (options?: IExtenstionOptions) => {
  const assembleStore = useAssembleStore();
  const shipmentStore = useShipmentStore();
  const stockStore = useStockOrderStore();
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
    parent: IParentItems | null;
    isFetch: boolean;
  }>({
    items: [],
    isScrolling: false,
    page: 1,
    searchString: '',
    type: 'all',
    isShowDeactivate: false,
    countDisactiveKit: 0,
    typeEntity: OrderTypeEnum.buyer,
    shipmentsIds: [],
    stockIds: [],
    parent: null,
    isFetch: true
  });

  watch(
    [
      () => state.searchString,
      () => state.isShowDeactivate,
      () => state.stockIds,
      () => state.shipmentsIds,
      () => state.parent
    ],
    async () => {
      if (!state.isFetch) return;
      clearPagination();
      await nextTick();
      await fetchComplects();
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
      let cbedsIds = [];
      let shipmentsIds = null;

      if (state.typeEntity === OrderTypeEnum.buyer) {
        cbedsIds = shipmentStore.getShipments.flatMap(shipment =>
          state.shipmentsIds.includes(shipment.id) && shipment.cbeds
            ? shipment.cbeds.map(cbed => cbed.id)
            : []
        );

        shipmentsIds = state.shipmentsIds;

        if (state.shipmentsIds.length && !cbedsIds.length) {
          clearPagination();
          return null;
        }
      } else if (state.typeEntity === OrderTypeEnum.sclad) {
        cbedsIds = stockStore.getStockOrders
          .filter(
            stock =>
              state.stockIds.includes(stock.id) &&
              stock.items.some(item => item.cbed_id)
          )
          .flatMap(stock => stock.items.map(item => item.cbed_id));

        cbedsIds = cbedsIds.flat();

        if (state.stockIds.length && !cbedsIds.length) {
          clearPagination();
          return null;
        }
      }

      const byWorkers = cbedsIds.length
        ? {
            cbed_ids: cbedsIds,
            product_ids: []
          }
        : undefined;

      let byParent: ByParenType | undefined = undefined;

      if (state.parent) {
        let parent_type: AssembleType;
        if (state.parent?.type === EntityTypes.product) {
          parent_type = IzdType.product;
        } else {
          parent_type = IzdType.cbed;
        }

        byParent = {
          parent_id: state.parent.id,
          parent_type: parent_type
        };
      }

      await assembleStore.fetchAssemblePlan({
        type: IzdType.cbed,
        isShowDeactivate: state.isShowDeactivate,
        page: state.page,
        searchString: state.searchString,
        byWorkers,
        byParent,
        shipmentId: shipmentsIds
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
      state.page = 1;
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
    assemble: ModelAssemble & {
      precentCreated: string;
      quantityToComplect: number;
    }
  ): ITableComplectItem => {
    let readness = 0;

    if (assemble.collected) {
      const result = (assemble.collected / assemble.kolvo_shipments) * 100;
      readness = Math.ceil(result);
    }

    let kits = null;

    if (assemble.assembly_kits && assemble.assembly_kits.length) {
      kits = assemble.assembly_kits.map<ITableCompletKit>(kit => ({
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
      name: assemble.cbed?.name,
      discontinued: assemble?.cbed?.discontinued || false,
      ordred: assemble.cbed?.production_ordered,
      dateUrgency: getLocalDate(assemble?.shipment?.date_by_urgency, '-'),
      dataShipment: compareShipmentWorkingDate(assemble),
      operations: assemble?.cbed?.techProcesses?.operations?.length || 0,
      status: Number(assemble.precentCreated),
      entityId: assemble.cbed_id,
      readness,
      quantityToComplect: assemble?.quantityToComplect || 0,
      complited: assemble?.collected,
      remaining: moreMinusNum(
        assemble.kolvo_shipments - assemble.kolvo_create - assemble.collected
      ),
      id: assemble.id,
      deficits: assemble.cbed.deficit,
      kits
    };
  };

  const getInitalUser = (userId: number): string =>
    getUsers.value.find(user => user.id === userId)?.login || '';

  const getDisactiveCount = async (): Promise<void> => {
    state.countDisactiveKit = await assembleStore.fetchСountDisactiveKits(
      IzdType.cbed
    );
  };

  onMounted(async () => {
    await Promise.all([
      getDisactiveCount(),
      usersStore.getAllUsers({ light: true, checkedCache: false })
    ]);
  });

  onUnmounted(() => {
    resetTable();
  });

  return {
    state,
    fetchComplects,
    clearPagination,
    paginationFetch,
    callPagination,
    resetTable
  };
};

export default useAssembleComplectTable;
