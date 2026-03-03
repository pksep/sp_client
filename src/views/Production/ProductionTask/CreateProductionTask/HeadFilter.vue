<template>
  <div data-testid="BoardFilters-filter">
    <div class="filter">
      <div>
        <YTooltip
          position="top-center"
          style="z-index: 999"
          :hint="dateTooltip"
        >
          <YCalendar
            is-range
            :data-testid="`BoardFilters-Calendar`"
            :range="state.filterObject.range"
            @change="unmountDatepickerRange"
          />
        </YTooltip>

        <YBaseFilter
          v-model="state.filterObject.typeOperationIds"
          class="modal-operation-teh__filter"
          data-testid="ModalOperationTeh-Content-Block-3-Filter"
          default-option="Все"
          style="width: max-content"
          title="Тип операции:"
          is-posible-to-clear
          is-search
          :options="state.operations"
          @change="unmountWorkingOperation"
        />

        <YFilterTag
          v-if="type === StockOrderType.ass"
          class="board-filters__readiness-to-assembly"
          title="Готовность к сборке: "
          :multiply="false"
          :options="state.readinessOptions"
          @change="unmountChangeReadniess"
        />

        <Chip
          v-if="type === StockOrderType.ass"
          v-model="state.filterObject.shouldReadinessToComplectation"
          class="board-filters__readiness-to-complectation"
          name="read-to-complectation"
          :value="true"
        >
          Готовность к комплектации ({{ countReadinessToComplectation }})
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
import { computed, onMounted, reactive, watch } from 'vue';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import { useUsersStore } from '@/stores/users';
import {
  EntityTypes,
  SortReadinesEnum,
  StockOrderType
} from '@pksep/zod-shared';
import { useOperationStore } from '@/stores/operation';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ProductionFilter from '@/components/OnlineBoard/ProductionFilter.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import type { IParentItems } from '@/UI/interfaces/parent-filter';
import { IProdTaskState } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import type { IRangeForDatePicker } from '@pksep/yui';
import Chip from '@/UI/Chips/Chip.vue';

const userStore = useUsersStore();
const operationStore = useOperationStore();
const props = withDefaults(
  defineProps<{
    type: StockOrderType;
    countReadinessToComplectation?: number;
  }>(),
  {
    countReadinessToComplectation: 0
  }
);

const emit = defineEmits(['unmount', 'unmount-open-order-filter']);

const state = reactive<IProdTaskState>({
  filterObject: {
    range: { start: null, end: null },
    typeOperationIds: [],
    searchStr: '',
    byParents: {
      productIds: [],
      cbedIds: [],
      detalIds: []
    },
    byOrder: {
      customer: OrderTypeEnum.buyer,
      orderId: []
    },
    childrenByProductionTaskIds: [],
    excludeIds: [],
    onlyDeficit: false,
    page: 1,
    workingType: props.type,
    sortReadiness: SortReadinesEnum.any,
    shouldReadinessToComplectation: false
  },
  readinessOptions: [
    {
      value: SortReadinesEnum.yes,
      label: 'Да',
      type: 'green'
    },
    {
      value: SortReadinesEnum.no,
      label: 'Нет',
      type: 'red'
    }
  ],
  operations: []
});

const dateTooltip = computed(() => {
  switch (props.type) {
    case StockOrderType.ass:
      return 'Дата по срочности';

    default:
      return 'По требуемой дате готовности';
  }
});

watch(
  [
    () => state.filterObject.range,
    () => state.filterObject.typeOperationIds,
    () => state.filterObject.sortReadiness
  ],
  () => {
    state.filterObject.shouldReadinessToComplectation = false;
  }
);

watch(
  () => state.filterObject.shouldReadinessToComplectation,
  () => {
    emit('unmount', state.filterObject);
  }
);

const fetchOperations = async (): Promise<void> => {
  const operationResult = await operationStore.getAllTypeOperations(true);

  state.operations = operationResult.map(operation => ({
    key: operation.id,
    value: operation.name
  }));
};

/**
 * Изменяет сортировку по готовности
 * @param value
 */
const unmountChangeReadniess = (value: SortReadinesEnum[]): void => {
  state.filterObject.sortReadiness = value[0] || SortReadinesEnum.any;
  emit('unmount', state.filterObject);
};

const unmountWorkingOperation = () => {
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

const unmountSelectOrderFilter = (ids: number[]): void => {
  state.filterObject.byOrder.orderId = ids.length ? ids : [];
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
  state.filterObject.byOrder.orderId = [];
  emit('unmount', state.filterObject);
};

onMounted(async () => {
  await userStore.getAllUsers({ light: true, checkedCache: false });

  await fetchOperations();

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
    flex-wrap: wrap;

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
  --background: var(--background-light-color);
  border-radius: 5px;
}

:deep(.production-filter) {
  --white: var(--background-light-color);
  border-color: transparent;
  border-radius: 5px;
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

.board-filters__readiness-to-complectation {
  align-self: center;
}
</style>
