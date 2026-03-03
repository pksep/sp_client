<template>
  <BasePage class="order-suppliers" data-testid="OrderSuppliers">
    <template #title>{{ $t('sclad.suppliers') }}</template>

    <template #default>
      <div class="order-suppliers__main" data-testid="OrderSuppliers-Main">
        <div
          class="order-suppliers__filters"
          data-testid="OrderSuppliers-Main-Filters"
        >
          <YTooltip
            data-testid="OrderSuppliers-Main-Filters-Tooltip"
            hint="Дата создания"
            position="top-center"
          >
            <YCalendar
              class="order-suppliers__calendar"
              data-testid="OrderSuppliers-Main-Filters-Tooltip-Calendar"
              is-range
              :range
              @change="handleRange"
            />
          </YTooltip>

          <YFilterTag
            class="order-suppliers__filter"
            data-testid="DeficitIzd-Main-Filters-Status"
            :options="stateOrderSuppliersTable.optionStatus"
            :selected-values="stateOrderSuppliersTable.status"
            :title="`Статус:`"
            @change="unmountChangeStatus"
          />
        </div>

        <div
          class="order-suppliers__table-wrapper"
          data-testid="OrderSuppliers-Main-Content"
        >
          <YSwitch
            class="order-suppliers__switch"
            data-testid="OrderSuppliers-Main-Content-Switch"
            theme="contrast"
            :default-value="selecteSwitchLabel"
            :items="switchType"
            @change="handleSwitch"
          />

          <OrderSuppliersTable
            class="order-suppliers__table"
            data-testid="OrderSuppliers-Main-Content-TableWrapper-Table"
            is-show-vertical-scroll
            :items="stateOrderSuppliersTable.items"
            :search-value="stateOrderSuppliersTable.searchString"
            @unmount-delete-stock-order="unmountArchiveStockOrder"
            @unmount-scroll="callPaginationOrderSuppliers"
            @unmount-search="unmountSearch"
          />
        </div>

        <YTooltip
          class="order-suppliers__tooltip"
          data-testid="OrderSuppliers-Main-Button-Tooltip"
          position="top-center"
          :hint="createButtonHint"
          :is-can-show="isShowTooltipCreateButton"
        >
          <YButton
            class="order-suppliers__button"
            data-testid="OrderSuppliers-Main-Button"
            size="small"
            :disabled="!hasAccess"
            @click="handleOpenModalCreate"
          >
            <template #left-icon>
              <YIcon
                class="order-suppliers__icon"
                data-testid="OrderSuppliers-Main-Button-Icon"
                height="16"
                name="plus16"
                width="16"
              />
            </template>

            <template #default> Создать заказ </template>
          </YButton>
        </YTooltip>
      </div>

      <ModalAddOrder
        data-testid="OrderSuppliers-Modal-AddOrder"
        :open="state.isShowModalCreate"
        @unmount-close="unmountCloseModal"
        @unmount-create-delivery="unmountCreateDelivery"
        @unmount-create-stock-order="unmountCreateStockOrder"
      />

      <Loader v-if="state.loader" data-testid="OrderSuppliers-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import {
  EnumStatusOrder,
  ModelDeliveries,
  ModelStockOrder
} from '@pksep/zod-shared';
import { useAuthStore } from '@/stores/auth';
import { reactive, computed, onMounted } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import useOrderSuppliersTable from '@/components/Sclad/OrderSuppliers/extensions/use-order-suppliers-table';
import OrderSuppliersTable from '@/components/Sclad/OrderSuppliers/OrderSuppliersTable.vue';
import ModalAddOrder from '@/components/Sclad/OrderSuppliers/ModalAddOrder.vue';
import { ISwitchEmitItem } from '@/extensions/interface/interface';

const authStore = useAuthStore();

const props = defineProps<{
  q?: string;
  rangeStart?: string | null;
  rangeEnd?: string | null;
  type?: string;
  status?: EnumStatusOrder[];
}>();

const {
  state: stateOrderSuppliersTable,
  range,
  handleRange,
  switchType,
  selecteSwitchLabel,
  unmountSwitch,
  fetchOrderSuppliers,
  callPagination: callPaginationOrderSuppliers,
  addOrderSupplyByStockOrder,
  addOrderSupplyByDelivery,
  unmountArchiveStockOrder,
  unmountSearch,
  unmountChangeStatus
} = useOrderSuppliersTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  },
  filters: {
    type: props.type ? Number(props.type) : undefined,
    q: props.q,
    rangeStart: props.rangeStart
      ? new Date(props.rangeStart)
      : props.rangeStart === null
        ? null
        : undefined,
    rangeEnd: props.rangeEnd
      ? new Date(props.rangeEnd)
      : props.rangeEnd === null
        ? null
        : undefined,
    status: props.status
      ? Array.isArray(props.status)
        ? props.status
        : [props.status]
      : undefined
  }
});

const state = reactive<{
  isShowModalCreate: boolean;
  loader: boolean;
}>({
  loader: false,
  isShowModalCreate: false
});

const hasAccess = computed(() =>
  authStore.hasRoleAccess(
    'sclad',
    'changeEverything',
    'orderingSuppliers',
    true
  )
);

const createButtonHint = computed(() => {
  return !hasAccess.value ? 'Нет прав на создание' : '';
});

const isShowTooltipCreateButton = computed(() => !hasAccess.value);

const unmountCloseModal = (): void => {
  state.isShowModalCreate = false;
};

const unmountCreateStockOrder = async (
  stockOrder: ModelStockOrder
): Promise<void> => {
  addOrderSupplyByStockOrder(stockOrder);
};

const unmountCreateDelivery = async (
  deliver: ModelDeliveries
): Promise<void> => {
  addOrderSupplyByDelivery(deliver);
};

const handleOpenModalCreate = (): void => {
  state.isShowModalCreate = true;
};

const handleSwitch = (choosed: ISwitchEmitItem<number>): void => {
  unmountSwitch(choosed);
};

onMounted(async () => {
  await fetchOrderSuppliers();
});
</script>

<style scoped>
.order-suppliers__filters {
  display: flex;
  gap: 10px;
}

.order-suppliers__main,
.order-suppliers__content,
.order-suppliers__table-wrapper {
  display: flex;
  flex-direction: column;
}

.order-suppliers__main {
  max-width: 1240px;
  gap: 15px;
}

.order-suppliers .order-suppliers__switch {
  width: max-content;
}

:deep(.order-suppliers__calendar button button) {
  padding: 0;
  min-height: auto;
}

.order-suppliers__table-wrapper {
  height: max(calc(100vh - 273px), 300px);
  gap: 10px;
  padding: 12px 3px 12px 12px;
  background-color: var(--white);
  border-radius: 10px;
}

.order-suppliers__table {
  max-height: calc(100vh - 350px);
}

.order-suppliers__tooltip {
  align-self: flex-end;
}
</style>
