<template>
  <BasePage class="deficit-detal" data-testid="DeficitIzd">
    <template #title>{{ $t('sclad.partsDeficit') }}</template>

    <template #default>
      <main class="deficit-detal__content" data-testid="DeficitIzd-Main">
        <OrderFilter
          class="deficit-detal__order-filter"
          data-testid="DeficitIzd-Main-OrderFilter"
          :selected-ids="staticOrderIds"
          :subtype-entity="[IzdType.detal]"
          :type-entity="stateDeficitDetalTable.typeEntity"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="unmountChangeTypeOrderFilter"
        />

        <div
          class="deficit-detal__filters"
          data-testid="DeficitIzd-Main-Filters"
        >
          <YFilterTag
            class="deficit-detal__filter-tag"
            data-testid="DeficitIzd-Main-Filters-Status"
            :multiply="false"
            :options="state.statusWorkings"
            :selected-values="[stateDeficitDetalTable.selectEnumStatus]"
            :title="`${$t('deficit.detal.filters.titles.status')}:`"
            @change="value => unmountSelectFilter('selectEnumStatus', value)"
          />

          <YFilterTag
            class="deficit-detal__filter-tag deficit-detal__filter-tag_deficit"
            data-testid="DeficitIzd-Main-Filters-Deficit"
            :multiply="false"
            :options="state.enumDeficit"
            :selected-values="[stateDeficitDetalTable.selectEnumDeficit]"
            :title="`${$t('deficit.detal.filters.titles.deficit')}:`"
            @change="value => unmountSelectFilter('selectEnumDeficit', value)"
          />
        </div>

        <DeficitDetalTable
          class="deficit-detal__table"
          data-testid="DeficitIzd-Main-Table"
          :detals="stateDeficitDetalTable.items"
          :search-value="stateDeficitDetalTable.searchString"
          @unmount-change-stock-order-item="unmountChangeStockOrderItem"
          @unmount-delete-stock-order="unmountDeleteStockOrder"
          @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
          @unmount-scroll="unmountScroll"
          @unmount-search="unmountSearch"
          @unmount-select="unmountSelect"
        />

        <div class="deficit-detal__footer" data-testid="DeficitIzd-Main-Footer">
          <YButton
            class="deficit-detal__button"
            data-testid="DeficitIzd-Main-Footer-Button-IntoProduction"
            size="small"
            :disabled="!isCanPutIntoProduction"
            @click="handlePutIntoProduction"
          >
            {{ $t('deficit.detal.buttons.putIntoProduction') }}
          </YButton>
        </div>
      </main>

      <ModalStartProduction
        :acess="state.hasAcess"
        :data-testid="`DeficitIzd-ModalStartProduction`"
        :open="state.isShowStartModal"
        :parametrs="state.parametrs"
        @unmount-close="unmountCloseStartModal"
        @unmount-save="unmountStartProduction"
      />

      <Loader v-if="state.loader" data-testid="DeficitIzd-Loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { showMessage } from '@/utils';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction.vue';
import { reactive, computed, onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import {
  enumDeficit,
  IzdType,
  ModelDetal,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import DeficitDetalTable from '@/components/Sclad/DeficitDetal/DeficitDetalTable.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useDeficitDetalTable } from '@/components/Sclad/DeficitDetal/extension/use-deficit-detal-table';
import { TModalStartProductionSave } from '@/components/Sclad/interfaces/interfaces';
import { IDeficitDetalTableItem } from '@/components/Sclad/DeficitDetal/interface/interface';
const authStore = useAuthStore();

const props = defineProps<{
  q?: string;
  statusWorking?: statusWorkingsDeficit;
  statusDeficit?: enumDeficit;
  ordersIds?: string | string[];
  orderType?: OrderTypeEnum;
}>();

const {
  fetchProductDeficit,
  callPagination,
  resetFilters,
  staticOrderIds,
  state: stateDeficitDetalTable,
  clearPagination,
  unmountChangeTypeOrderFilter,
  unmountSelectFilter,
  unmountSelectOrderFilter,
  changeMyQuantity,
  unmountChangeStockOrderItem,
  unmountDeleteStockOrder,
  unmountDeleteStockOrderItem
} = useDeficitDetalTable({
  decorators: {
    fetch: <T extends (...args: any[]) => Promise<any>>(calle: T) => {
      return async (...args: Parameters<T>): Promise<ReturnType<T>> => {
        try {
          state.loader = true;
          return await calle(...args);
        } finally {
          state.loader = false;
        }
      };
    },

    clearPagination: <T extends () => void>(func: T) => {
      return () => {
        func();
        state.toProductionArr = [];
      };
    }
  },
  filters: {
    searchString: props.q,
    statusWorking: props.statusWorking,
    statusDeficit: props.statusDeficit,
    ordersIds: props.ordersIds
      ? Array.isArray(props.ordersIds)
        ? props.ordersIds.map(order => Number(order))
        : [Number(props.ordersIds)]
      : undefined,
    orderType: props.orderType
  }
});

const isCanPutIntoProduction = computed(
  () => state.toProductionArr.length !== 0
);

const state = reactive({
  isShowStartModal: false,
  showDescriptionModal: false,

  parametrs: null,
  description: '',

  toProductionArr: [],

  loader: false,
  statusWorkings: [
    {
      label: 'Заказано',
      value: statusWorkingsDeficit.order,
      type: 'green'
    },
    {
      label: 'Не заказано',
      value: statusWorkingsDeficit.notOrder,
      type: 'red'
    }
  ],
  enumDeficit: [
    {
      label: 'Общие',
      value: enumDeficit.common,
      type: 'blue'
    },
    {
      label: 'По заказам покупателя',
      value: enumDeficit.customerOrders,
      type: 'green'
    }
  ],

  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'deficitDetal', true)
  )
});

// Выбор дефицита
const unmountSelect = (products: IDeficitDetalTableItem[]): void => {
  state.toProductionArr = products;
};

// Скролл таблицы
const unmountScroll = async (event: Event): Promise<void> => {
  callPagination(event);
};

// Ввод поиска
const unmountSearch = async (value: string): Promise<void> => {
  stateDeficitDetalTable.searchString = value;
};

// Закрытие модально окна "Запустить в производство"
const unmountCloseStartModal = (): void => {
  state.isShowStartModal = false;
};

// Меняем параметры с учетом заказа
const unmountStartProduction = (
  data: TModalStartProductionSave<ModelDetal>[]
) => {
  if (!data && data.length === 0) return;

  data.forEach(item => {
    changeMyQuantity(item.id, Number(item.myQuantity));
  });
};

const handlePutIntoProduction = (): void => {
  if (!state.toProductionArr.length)
    return showMessage('', 'Для начала выберите Д и заказ', 'w');
  state.parametrs = {
    izd: state.toProductionArr,
    type: IzdType.detal
  };
  state.isShowStartModal = true;
};

onMounted(async () => {
  /**
   * очищаем все данные при загрузке страницы, потому что на других страницах
   * в store могли загрузить не корректные данные и забыть очистить
   */
  clearPagination();
  await fetchProductDeficit();
});

onUnmounted(() => {
  // сбрасываем фильтры и очищаем данные из store
  resetFilters();
});
</script>

<style scoped>
.table_block {
  display: flex;
  gap: 4px;
}

.block {
  padding: 5px;
}

.block .btn {
  margin: 0px;
}

th {
  font-size: 11px;
}

.defdet_table {
  overflow: scroll;
  width: 100%;
  height: 75vh;
}

.scroll-table {
  user-select: none;
  width: 100%;
  display: inline-block;
  height: 67vh !important;
  overflow: scroll;
}

.min_width-100 {
  width: 100px;
  overflow: hidden;
  word-break: normal;
}

.min_width-120 {
  word-break: normal;
  overflow: hidden;
  width: 120px;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}

.deficit-detal {
  width: 100%;
}
.deficit-detal__content {
  width: 100%;
  display: grid;
  gap: 15px 10px;
  grid-template-columns: 382px auto;
  grid-template-rows: 44px auto;
  grid-template-areas:
    'order filter'
    'table table'
    'footer footer';
}

.deficit-detal:has(.order-filter_open) .deficit-detal__content {
  grid-template-areas:
    'order filter'
    'order table'
    'footer footer';
}

.deficit-detal__order-filter {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 326px);
}

.deficit-detal__filters {
  display: flex;
  gap: 10px;
}

.deficit-detal__filter-tag {
  grid-area: filter;
}

.deficit-detal__table-wrapper {
  width: 100%;
}

.deficit-detal__table {
  padding: 10px;
  background-color: var(--white);
  grid-area: table;
  overflow: auto;
  width: 100%;
  height: calc(100vh - 285px);
}

.deficit-detal__footer {
  grid-area: footer;
  display: flex;
  justify-content: flex-end;
}

:deep(.deficit-detal__filter-tag_deficit) {
  min-width: 175px;
}

button.deficit-detal__button {
  height: 40px;
  padding: 11.5px 13px;
}
</style>
