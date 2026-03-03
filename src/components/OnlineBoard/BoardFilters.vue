<template>
  <div data-testid="BoardFilters-filter">
    <div class="filter">
      <div>
        <YTooltip
          position="top-center"
          style="z-index: 999"
          :hint="tooltipTextDate"
        >
          <YCalendar
            is-range
            :data-testid="`BoardFilters-Calendar`"
            @change="unmountDatepickerRange"
          />
        </YTooltip>
        <YBaseFilter
          v-model="state.defaultOption"
          default-option="Все"
          style="min-width: 146px; width: fit-content"
          title="Сотрудники:"
          is-posible-to-clear
          is-search
          :options="usersOptions"
          @change="handleSelectUser"
        />
        <YBaseFilter
          v-model="state.defaultSelectedOperations"
          class="board-filters__operation-filter"
          default-option="Все"
          no-option-text="Все"
          title="Тип операции:"
          is-posible-to-clear
          is-search
          :options="state.operations"
          @change="unmountWorkingOperation"
        />

        <Chip
          v-if="props.workingType === StockOrderType.ass"
          v-model="state.filterObject.isReadnessToComplectation"
          class="board-filters__redness"
          name="rendess"
          :value="true"
        >
          Готовность к комплектации ({{
            props.type === OnlineBoardEnum.onlineBoard
              ? countReandessToComplectation
              : countProductionReandessToComplectation
          }})
        </Chip>
      </div>
      <div>
        <OrderFilter
          class="board-filters__order-filter"
          data-testid="BoardFilters-OrderFilter"
          @unmount-open="unmountOpenOrderFilter"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="typeOrderFiltering"
        />
        <ParentFilter
          class="board-filters__parent-filter"
          multiple
          :is-show-detal="workingType === StockOrderType.metall ? true : false"
          @unmount-select="unmountParentFilter"
        />
        <ProductionFilter
          class="board-filters__production-filter"
          data-testid="BoardFilters-ProductionFilter"
          @unmount-select="selectProductionTask"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, watch } from 'vue';
import {
  IStateBoardFilter,
  IBoardFilterProps
} from '@/components/OnlineBoard/interfaces/interface';
import { useRoute } from 'vue-router';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import { useUsersStore } from '@/stores/users';
import {
  EntityTypes,
  EnumSubdivision,
  StockOrderType
} from '@pksep/zod-shared';
import { useOperationStore } from '@/stores/operation';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ProductionFilter from '@/components/OnlineBoard/ProductionFilter.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import type { IParentItems } from '@/UI/interfaces/parent-filter';
import Chip from '@/UI/Chips/Chip.vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { OnlineBoardEnum } from '@/utils/enums';
import type { IRangeForDatePicker } from '@pksep/yui';
import { OptionsObject } from '@/utils/types/types';

const route = useRoute();
const userStore = useUsersStore();
const operationStore = useOperationStore();
const productionTask = useProductionTaskStore();

const props = defineProps<IBoardFilterProps>();

const emit = defineEmits(['unmount', 'unmount-open-order-filter']);

const countReandessToComplectation = computed(
  () => productionTask.getOnlineBoardReandessToComplectation
);

const countProductionReandessToComplectation = computed(
  () => productionTask.getOnlineBoardProductionReandessToComplectation
);

const state = reactive<IStateBoardFilter>({
  keyModalUser: null,
  defaultOption: [],
  defaultSelectedOperations: [],
  filterObject: {
    range: { start: null, end: null },
    productionWorkType: props.workingType,
    typeOperationIds: [],
    employeIds: Number(route.query.userIdByProductionTask)
      ? [Number(route.query.userIdByProductionTask)]
      : [],
    searchStr: '',
    byParents: {
      productIds: [],
      cbedIds: [],
      detalIds: []
    },
    byOrder: {
      customer: null,
      orderId: null
    },
    isReadnessToComplectation: false,
    userByProductioinTask: {
      filterIt: !!route.query.userIdByProductionTask,
      userId: Number(route.query.userIdByProductionTask),
      productionTaskIds: []
    },
    childrenByProductionTaskIds: []
  },
  selectProductionTasks: [],
  userInformation: null,
  operations: []
});

const getUsers = computed(() => userStore.getUsers);

const usersOptions = computed<OptionsObject[]>(() => {
  let options: OptionsObject[] = [];

  options = getUsers.value.map(item => {
    let isCurrentType = false;

    if (props.workingType) {
      isCurrentType =
        props.workingType === StockOrderType.metall &&
        item.subdivision === EnumSubdivision.Metaloworking;

      isCurrentType =
        (props.workingType === StockOrderType.ass &&
          item.subdivision === EnumSubdivision.Assemble) ||
        isCurrentType;
    }

    return { key: item.login, value: item.login, used: isCurrentType };
  });

  options = options.sort(a => (a.used ? -1 : 1));

  return options;
});

const fetchOperations = async (): Promise<void> => {
  const operationResult = await operationStore.getAllTypeOperationsStatic({
    forWorking: props.workingType
  });
  state.operations = operationResult.map(operation => ({
    key: operation.name,
    value: operation.name,
    id: operation.id
  }));
};

watch(
  () => props.workingType,
  async () => {
    fetchOperations();
    state.filterObject.isReadnessToComplectation = false;
  },
  { immediate: true }
);

watch(
  () => state.filterObject.isReadnessToComplectation,
  async () => {
    await nextTick();
    emit('unmount', state.filterObject);
  }
);

const unmountWorkingOperation = (operationNames?: string) => {
  if (typeof operationNames === 'string') {
    const names = new Set(operationNames.split(','));

    state.filterObject.typeOperationIds = state.operations
      .filter(item => names.has(item.key))
      .map(item => item?.id);
  } else {
    state.filterObject.typeOperationIds = [];
  }

  emit('unmount', state.filterObject);
};

const selectProductionTask = (ids: number[]): void => {
  if (!ids) return;
  state.filterObject.childrenByProductionTaskIds = ids;
  return emit('unmount', state.filterObject);
};

const unmountDatepickerRange = (range: IRangeForDatePicker): void => {
  state.filterObject.range = range;
  emit('unmount', state.filterObject);
};

const handleSelectUser = (val: string) => {
  if (!val?.length) {
    state.filterObject.employeIds = [];
    emit('unmount', state.filterObject);
    return;
  }
  const logins = new Set(val.split(','));

  state.filterObject.employeIds = getUsers.value
    .filter(item => logins.has(item.login))
    .map(user => user?.id);

  emit('unmount', state.filterObject);
  state.keyModalUser = null;
};

const unmountSelectOrderFilter = (ids: number[]): void => {
  state.filterObject.byOrder.orderId = ids.length ? ids : null;
  if (!state.filterObject.byOrder.customer) {
    state.filterObject.byOrder.customer = OrderTypeEnum.buyer;
  }
  emit('unmount', state.filterObject);
};

const unmountOpenOrderFilter = (open: boolean): void => {
  emit('unmount-open-order-filter', open);
};

const unmountParentFilter = async (data: IParentItems[]): Promise<void> => {
  state.filterObject.byParents = {
    productIds: [],
    cbedIds: [],
    detalIds: []
  };

  data.forEach(item => {
    if (item.type === EntityTypes.product) {
      state.filterObject.byParents.productIds.push(item.id);
    } else if (item.type === EntityTypes.cbed) {
      state.filterObject.byParents.cbedIds.push(item.id);
    } else if (item.type === EntityTypes.detal) {
      state.filterObject.byParents.detalIds.push(item.id);
    }
  });

  emit('unmount', state.filterObject);
};

const typeOrderFiltering = (filter: OrderTypeEnum): void => {
  state.filterObject.byOrder.customer = filter;
  state.filterObject.byOrder.orderId = null;
  emit('unmount', state.filterObject);
};

onMounted(async () => {
  state.userInformation = Number(route.query.userIdByProductionTask)
    ? await userStore.getUserById(Number(route.query.userIdByProductionTask))
    : null;

  await userStore.getAllUsers({ light: true, checkedCache: false });
  await fetchOperations();

  const initialUser = userStore.getUsers.find(
    user => user.id === state.userInformation?.id
  );

  if (initialUser) {
    state.defaultOption = [initialUser.login];
  }

  emit('unmount', state.filterObject);
});
</script>

<style scoped>
.filter {
  display: grid;
  gap: 10px;
  & > div {
    display: flex;
    gap: 10px;
    flex-wrap: nowrap;

    @media screen and (width <= 1500px) {
      flex-wrap: wrap-reverse;
    }
  }
}

.board-filters__order-filter {
  min-width: 380px;
  width: 380px;
  z-index: 9;
  --order-filter-table-height: calc(100vh - 326px);
}

.board-filters__production-filter {
  min-width: 410px;
  width: 410px;
  z-index: 9;
  --order-filter-table-height: calc(100vh - 326px);
}

:deep(.parent-filter) {
  --width: 400px;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
  min-height: fit-content;
}

.order-filter {
  padding-block: 9px;
}

:deep(.filter__header) {
  height: 44px;
  max-width: 310px !important;
}

.board-filters__redness {
  align-self: center;
}

.board-filters__operation-filter {
  --width: auto;
}
</style>
