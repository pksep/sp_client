<template>
  <BasePage class="deficit-izd" data-testid="DeficitIzd">
    <template #title>{{ $t('sclad.deficit') }}</template>

    <template #default>
      <main class="deficit-izd__content" data-testid="DeficitIzd-Main">
        <OrderFilter
          class="deficit-izd__order-filter"
          data-testid="DeficitIzd-Main-OrderFilter"
          :selected-ids="staticOrderIds"
          :subtype-entity="[IzdType.product]"
          :type-entity="stateDeficitIzdTable.typeEntity"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="unmountChangeTypeOrderFilter"
        />

        <div class="deficit-izd__filters" data-testid="DeficitIzd-Main-Filters">
          <YFilterTag
            class="deficit-izd__filter-tag"
            data-testid="DeficitIzd-Main-Filters-Status"
            :multiply="false"
            :options="state.statusWorkings"
            :selected-values="[stateDeficitIzdTable.selectEnumStatus]"
            :title="`${$t('deficit.izd.filters.titles.status')}:`"
            @change="value => unmountSelectFilter('selectEnumStatus', value)"
          />

          <YFilterTag
            class="deficit-izd__filter-tag"
            data-testid="DeficitIzd-Main-Filters-Deficit"
            :multiply="false"
            :options="state.enumDeficit"
            :selected-values="[stateDeficitIzdTable.selectEnumDeficit]"
            :title="`${$t('deficit.izd.filters.titles.deficit')}:`"
            @change="value => unmountSelectFilter('selectEnumDeficit', value)"
          />
        </div>

        <div class="deficit-izd__table-wrapper">
          <DeficitIzdTable
            ref="table"
            class="deficit-izd__table"
            data-testid="DeficitIzd-Main-Table"
            :products="stateDeficitIzdTable.items"
            @unmount-open-description="unmountOpenDescription"
            @unmount-open-order="unmountOpenOrder"
            @unmount-open-product="unmountOpenProduct"
            @unmount-scroll="unmountScroll"
            @unmount-search="unmountSearch"
            @unmount-select="unmountSelect"
          />
        </div>

        <div class="deficit-izd__footer" data-testid="DeficitIzd-Main-Footer">
          <YButton
            class="deficit-izd__button"
            data-testid="DeficitIzd-Main-Footer-Button-IntoProduction"
            size="small"
            :disabled="isDisabledPutIntoProductin"
            @click="handlePutIntoProduction"
          >
            Запустить в производство
          </YButton>
        </div>
      </main>

      <ModalDescription
        :data-testid="`DeficitIzd-ModalDescription`"
        :open="state.showDescriptionModal"
        :parametrs="state.description"
        @unmount-close="state.showDescriptionModal = false"
      />
      <ModalNormTimeOperation
        v-if="state.showNormTimeOperation"
        :key="state.normTimeOperationKey"
        :data-testid="`DeficitIzd-ModalNormTimeOperation${state.normTimeOperationKey}`"
        :izdelie="state.selectIzd"
        :type="IzdType.product"
      />
      <ModalShipmentsToIzed
        v-if="state.shipmentKey"
        :id="state.idForSchipment"
        :key="state.shipmentKey"
        :acess="state.hasAcess"
        :data-testid="`DeficitIzd-ModalShipmentsToIzed${state.idForSchipment}`"
        :type="state.typeForShipment"
        @unmount-change-stock-order-item="unmountChangeStockOrderItem"
        @unmount-delete-stock-order="unmountDeleteStockOrder"
        @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
      />
      <ModalProduct
        :id="state.parametrsProduct"
        :data-testid="`DeficitIzd-ModalProduct${state.parametrsProduct}`"
        :open="state.isShowProductModal"
        @unmount="() => (state.isShowProductModal = false)"
      />
      <ModalStartProduction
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
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction.vue';
import ModalNormTimeOperation from '@/components/Sclad/ModalNormTimeOperation.vue';
import {
  reactive,
  computed,
  onBeforeMount,
  onBeforeUnmount,
  useTemplateRef
} from 'vue';
import { useAuthStore } from '@/stores/auth';
import {
  EntityTypes,
  IzdType,
  ModelProductDeficit,
  ModelStockOrder,
  ModelStockOrderItem,
  OrderTypeEnum,
  enumDeficit,
  moreMinusNum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import DeficitIzdTable from '@/components/Sclad/DeficitIzd/DeficitIzdTable.vue';
import { useDeficitIzdTable } from '@/components/Sclad/DeficitIzd/extension/use-deficit-izd-table';
import { TModalStartProductionSave } from '@/components/Sclad/interfaces/interfaces';

const authStore = useAuthStore();

const props = defineProps<{
  q?: string;
  statusDeficit?: enumDeficit;
  statusWorking?: statusWorkingsDeficit;
  ordersIds?: string[];
  orderType?: OrderTypeEnum;
}>();

const {
  fetchProductDeficit,
  callPagination,
  state: stateDeficitIzdTable,
  clearPagination,
  setProductById,
  staticOrderIds
} = useDeficitIzdTable({
  decorators: {
    fetch: <T extends (...args: any[]) => Promise<any>>(func: T) => {
      return async (...args: Parameters<T>): Promise<ReturnType<T>> => {
        state.loader = true;
        try {
          const res = await func(...args);
          return res;
        } finally {
          state.loader = false;
        }
      };
    },
    clearPagination: <T extends () => void>(func: T) => {
      return () => {
        func();
        resetSelected();
        state.toProductionArr = [];
      };
    }
  },
  filters: {
    ordersIds: props.ordersIds
      ? Array.isArray(props.ordersIds)
        ? props.ordersIds.map(order => Number(order))
        : [Number(props.ordersIds)]
      : undefined,
    orderType: props.orderType,
    selectEnumDeficit: props.statusDeficit,
    selectEnumStatus: props.statusWorking,
    searchString: props.q
  }
});

const isDisabledPutIntoProductin = computed(
  () => state.toProductionArr.length === 0
);

const state = reactive({
  showDescriptionModal: false,
  description: '',

  shipmentKey: null,

  showNormTimeOperation: false,
  normTimeOperationKey: random(1, 999),

  parametrs: null,
  isShowStartModal: false,

  selectIzd: null,

  loader: false,

  idForSchipment: null,
  typeForShipment: null,
  toProductionArr: [],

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
      label: 'Заказы покупателя',
      value: enumDeficit.customerOrders,
      type: 'green'
    }
  ],
  parametrsProduct: null,
  isShowProductModal: false,

  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'deficitProduction',
      true
    )
  ),
  isShowShipments: false
});

const table = useTemplateRef<InstanceType<typeof DeficitIzdTable>>('table');

// Выбор дефицита
const unmountSelect = (products: ModelProductDeficit[]): void => {
  state.toProductionArr = products;
};

// Скролл таблицы
const unmountScroll = async (event: Event): Promise<void> => {
  callPagination(event);
};

// Ввод поиска
const unmountSearch = async (value: string): Promise<void> => {
  stateDeficitIzdTable.searchString = value;
};

// Открытие модального окна примечания
const unmountOpenDescription = (description: string): void => {
  state.showDescriptionModal = true;
  state.description = description;
};

// Открытия модального окна списка заказов
const unmountOpenOrder = (id: number): void => {
  state.typeForShipment = EntityTypes.product;
  state.idForSchipment = id;
  state.shipmentKey = random(1, 999);
};

// Откытие модального окна изделия
const unmountOpenProduct = (id: number): void => {
  state.parametrsProduct = id;
  state.isShowProductModal = true;
};

// Закрытие модально окна "Запустить в производство"
const unmountCloseStartModal = (): void => {
  state.isShowStartModal = false;
};

// Получение id выбранных заказов в фильтре заказа
const unmountSelectOrderFilter = (ids: number[]): void => {
  switch (stateDeficitIzdTable.typeEntity) {
    case OrderTypeEnum.buyer:
      stateDeficitIzdTable.shipmentsIds = ids;
      break;

    case OrderTypeEnum.sclad:
      stateDeficitIzdTable.stockIds = ids;
      break;
  }
};
// Смена типа в фильтре заказов
const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
  stateDeficitIzdTable.typeEntity = type;
};

// Меняем параметры с учетом заказа
const unmountStartProduction = (
  data: TModalStartProductionSave<ModelProductDeficit>[]
) => {
  if (!data.length) return;

  data.forEach(item => {
    changeMyQuantity(item.id, Number(item.myQuantity));
  });
};

// выбор в фильтре тега
const unmountSelectFilter = (
  select: string,
  value: statusWorkingsDeficit | enumDeficit
): void => {
  if (value.length > 0) {
    stateDeficitIzdTable[select] = value[0];
  } else {
    if (Object.values(enumDeficit).some(val => val === value)) {
      stateDeficitIzdTable[select] = enumDeficit.all;
    } else {
      stateDeficitIzdTable[select] = statusWorkingsDeficit.all;
    }
  }
};

/**
 * Обрабатывает перенос заказа склада в архив
 * @param item
 */
const unmountDeleteStockOrder = (item: ModelStockOrder): void => {
  const unfinishedStockOrderItems = item.items.filter(item => !item.ban);

  unfinishedStockOrderItems.forEach(orderItem => {
    unmountDeleteStockOrderItem(orderItem);
  });
};

/**
 * Обрабатывает перенос в архив элемента заказа склада
 * @param stockOrderItem
 */
const unmountDeleteStockOrderItem = (
  stockOrderItem: ModelStockOrderItem
): void => {
  const value = -stockOrderItem.count_shipments;

  changeMyQuantity(stockOrderItem.product_id, value);
};

/**
 * Обрабатывает изменения элемента заказа склада
 * @param newItem
 * @param oldItem
 */
const unmountChangeStockOrderItem = (
  newItem: ModelStockOrderItem,
  oldItem: ModelStockOrderItem
): void => {
  const value = newItem.count_shipments - oldItem.count_shipments;
  changeMyQuantity(newItem.product_id, value);
};

const handlePutIntoProduction = () => {
  if (!state.toProductionArr.length)
    return showMessage('', 'Для начала выберите Изделие', 'w');
  state.parametrs = {
    izd: state.toProductionArr,
    type: IzdType.product
  };

  state.isShowStartModal = true;
};

/**
 * Изменяем количество "реального остатка" и "заказано на приозводстве"
 * @param id
 * @param minusValue
 */
const changeMyQuantity = (id: number, minusValue: number): void => {
  const item = stateDeficitIzdTable.items.find(item => item.id === id);

  item.myQuantity = moreMinusNum(item.myQuantity - minusValue);
  item.production_ordered = item.production_ordered + minusValue;
  setProductById(item.id, item);
};

const resetSelected = (): void => {
  if (table.value) {
    table.value.resetSelected();
  }
};

onBeforeMount(async () => {
  clearPagination();
  await fetchProductDeficit();
});

onBeforeUnmount(() => {
  clearPagination();
});
</script>
<style scoped>
.deficit-izd {
  width: 100%;
}
.deficit-izd__content {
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

.deficit-izd:has(.order-filter_open) .deficit-izd__content {
  grid-template-areas:
    'order filter'
    'order table'
    'footer footer';
}

.deficit-izd__order-filter {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 338px);
}

.deficit-izd__filters {
  display: flex;
  gap: 10px;
}

.deficit-izd__filter-tag {
  grid-area: filter;
}

.deficit-izd__table-wrapper {
  grid-area: table;
  overflow: auto;
  padding: 10px 10px 10px 10px;
  background-color: var(--white);
  border-radius: 10px;
}

.deficit-izd__table-wrapper:not(:has(.scroll-wrapper__track_vertical)) {
  padding: 10px;
}

.deficit-izd:has(.order-filter_open) .deficit-izd__table-wrapper {
  padding: 10px;
}

.deficit-izd__table {
  width: 100%;
  height: calc(100vh - 305px);
}

.deficit-izd__footer {
  grid-area: footer;
  display: flex;
  justify-content: flex-end;
}

button.deficit-izd__button {
  padding: 11.5px 13px;
  height: 40px;
}
</style>
