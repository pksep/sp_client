<template>
  <YTableNew
    class="order-to-way-table"
    :data-testid="dataTestid"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRowNew
        class="order-to-way-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="order-to-way-table__th order-to-way-table__th_checkbox"
          :data-testid="`${dataTestid}-HeadRow-ThCheckbox`"
        >
          <div
            class="order-to-way-table__wrapper"
            :data-testid="`${dataTestid}-HeadRow-ThCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isAllSelected"
              class="order-to-way-table__checkbox"
              size="small"
              :data-testid="`${dataTestid}-HeadRow-ThCheckbox-Wrapper-Checkbox`"
              @change="handleSelectAll"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="order-to-way-table__th order-to-way-table__th_count"
          :data-testid="`${dataTestid}-HeadRow-ThCount`"
        >
          №
        </YTableTh>

        <YTableTh
          class="order-to-way-table order-to-way-table__th_number"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          {{ $t('orderToWay.table.headers.number') }}
        </YTableTh>

        <YTableTh
          class="order-to-way-table order-to-way-table__th_date-create"
          :data-testid="`${dataTestid}-HeadRow-ThDateCreate`"
        >
          {{ $t('orderToWay.table.headers.dataCreate') }}
        </YTableTh>

        <YTableTh
          class="order-to-way-table order-to-way-table__th_provider"
          :data-testid="`${dataTestid}-HeadRow-ThProvider`"
        >
          {{ $t('orderToWay.table.headers.provider') }}
        </YTableTh>

        <YTableTh
          class="order-to-way-table order-to-way-table__th_number-waybill"
          :data-testid="`${dataTestid}-HeadRow-ThNumberWaybill`"
        >
          {{ $t('orderToWay.table.headers.numberWaybillAndDate') }}
        </YTableTh>

        <YTableTh
          class="order-to-way-table order-to-way-table__th_sum"
          :data-testid="`${dataTestid}-HeadRow-ThSum`"
        >
          {{ $t('orderToWay.table.headers.sum') }}
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="order-to-way-table__search"
        show-history
        :data-testid="`${dataTestid}-Search`"
        :placeholder="$t('orderToWay.table.search.placeholder')"
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>

    <template #body>
      <template v-for="(material, idx) in state.orders" :key="material.id">
        <OrderTooltip
          :data-testid="`${dataTestid}-Tooltip${material.id}`"
          :items="material.tooltips"
          :total-sum="0"
          :type="material.tooltipType"
        >
          <template #default="{ handleMouseLeave, handleMouseEnter }">
            <YTableRowNew
              class="order-to-way-table__row"
              :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row`"
              @click="handleCheckout(!material.isSelected, material)"
              @mouseenter="handleMouseEnter"
              @mouseleave="handleMouseLeave"
            >
              <YTableTd
                class="order-to-way-table__td"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdCheckbox`"
                @click.stop
              >
                <div
                  class="order-to-way-table__wrapper"
                  :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdCheckbox-Wrapper`"
                >
                  <YCheckbox
                    v-model="material.isSelected"
                    class="order-to-way-table__checkbox"
                    size="small"
                    :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdCheckbox-Wrapper-Checkbox`"
                    @change="isSelected => handleCheckout(isSelected, material)"
                  />
                </div>
              </YTableTd>

              <!-- Порядковый номер -->
              <YTableTd
                class="order-to-way-table__td order-to-way-table__td_center"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdNumber`"
              >
                {{ idx + 1 }}
              </YTableTd>

              <!-- Номер заказа -->
              <YTableTd
                class="order-to-way-table__td"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdNumberOrder`"
              >
                {{ material.numberOrder }}
              </YTableTd>

              <!-- Дата создания -->
              <YTableTd
                class="order-to-way-table__td center"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdDateCreate`"
              >
                {{ getLocalDate(material.createdAt, '-') }}
              </YTableTd>

              <!-- Тип поставщика -->
              <YTableTd
                v-if="material.type !== 'delivery'"
                class="order-to-way-table__td"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdProviderType`"
              >
                <YBadges
                  disabled
                  :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdProviderType-Badge`"
                  :text="
                    $t(`orderToWay.table.body.providerType.${material.type}`)
                  "
                  :type="material.typeColor"
                />
              </YTableTd>

              <YTableTd
                v-else
                class="order-to-way-table__td link"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdProviderName`"
                @click.stop="handleClickName(material)"
              >
                {{ material.name }}
              </YTableTd>

              <!-- Номер счета и дата -->
              <YTableTd
                class="order-to-way-table__td order-to-way-table__td_center"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdNumberBill`"
              >
                {{
                  material.numberBill
                    ? material.numberBill
                    : material.createdAt
                      ? getLocalDate(material.createdAt)
                      : '-'
                }}
              </YTableTd>

              <!-- Сумма, руб -->
              <YTableTd
                class="order-to-way-table__td order-to-way-table__td_center"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdSum`"
              >
                {{ material.sum }}
              </YTableTd>
            </YTableRowNew>
          </template>
        </OrderTooltip>
      </template>

      <Teleport to="body">
        <ModalCompany
          :id="state.selectedId"
          view-only
          :data-testid="`${props.dataTestid}-ModalCompany`"
          :open="state.isShowCompanyModal"
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import ModalCompany from '@/components/Company/ModalCompany.vue';
import OrderTooltip from '@/components/Sclad/Order/OrderTooltip.vue';
import {
  IOrderToWayTableEmit,
  IOrderToWayTableOrder,
  IOrderToWayTableProps
} from '@/components/Sclad/OrderToWay/interface';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'OrderToWayTable'
});

const props = defineProps<IOrderToWayTableProps>();
const emit = defineEmits<IOrderToWayTableEmit>();

const selectedIds = computed(() =>
  state.orders.filter(order => order.isSelected).map(order => order.id)
);

const state = reactive<{
  orders: IOrderToWayTableOrder[];
  isAllSelected: boolean;
  searchString: string;
  isShowCompanyModal: boolean;
  selectedId: number | null;
}>({
  orders: [],
  isAllSelected: false,
  searchString: props.searchValue || '',
  isShowCompanyModal: false,
  selectedId: null
});

const unmountCloseModal = (): void => {
  state.isShowCompanyModal = false;
  state.selectedId = null;
};

const handleClickName = (item: IOrderToWayTableOrder): void => {
  if (item.type === 'delivery' && item.companyId) {
    state.isShowCompanyModal = true;
    state.selectedId = item.companyId;
  }
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

watch(
  () => props.items,
  () => {
    setMaterial();
  }
);

const handleSelectAll = (isSelected: boolean): void => {
  state.isAllSelected = isSelected;
  state.orders.forEach(item => {
    item.isSelected = isSelected;
  });

  emit('unmount-select', selectedIds.value);
};

const handleCheckout = (
  isSelected: boolean,
  order: IOrderToWayTableOrder
): void => {
  order.isSelected = isSelected;

  setAllSelected();

  emit('unmount-select', selectedIds.value);
};

const handleSearch = (value: string): void => {
  emit('unmount-search', value);
};

const setAllSelected = (): void => {
  const isAllSelected = state.orders.every(order => order.isSelected);

  state.isAllSelected = isAllSelected;
};

const setMaterial = (): void => {
  // клонируем id чтобы не потерять из-за computed
  let selected = [];
  if (selectedIds.value.length) selected = structuredClone(selectedIds.value);

  state.orders = JSON.parse(JSON.stringify(props.items));

  state.orders = state.orders.map(order => ({
    ...order,
    isSelected: selected.includes(order.id)
  }));
};

const resetSelect = (): void => {
  state.isAllSelected = false;
};

defineExpose({
  resetSelect
});

onMounted(() => {
  setMaterial();
});
</script>

<style scoped>
th.order-to-way-table__th {
  height: 66px;
}

.order-to-way-table__th_checkbox {
  width: 50px;
}

.order-to-way-table__th_count {
  width: 65px;
}

.order-to-way-table__th_number {
  width: 200px;
}

.order-to-way-table__th_date-create,
.order-to-way-table__th_sum {
  width: 120px;
}

.order-to-way-table__th_provider {
  width: 350px;
}

.order-to-way-table__th_number-waybill {
  width: 145px;
}

.order-to-way-table__wrapper {
  display: flex;
  justify-content: center;
}

.order-to-way-table__search {
  max-width: 655px;
}

.order-to-way-table__row {
  transition: all 0.2s ease;
}

.order-to-way-table__row:hover {
  background-color: var(--primary-pressed-light-color);
}

.order-to-way-table__td {
  --td-vertical-padding: 10px;
}
.order-to-way-table__td_link {
  color: var(--link-color);
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-skip-ink: none;
}

.order-to-way-table__td_center {
  text-align: center;
}
</style>
