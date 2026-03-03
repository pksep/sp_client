<template>
  <YTable
    class="stock-choosed-order-supply-table"
    :data-testid="`${props.dataTestid}`"
  >
    <template #head>
      <YHeadTableRow
        class="stock-choosed-order-supply-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="stock-choosed-order-supply-table__th stock-choosed-order-supply-table__th_designation"
          :data-testid="`${props.dataTestid}-HeadRow-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="stock-choosed-order-supply-table__th stock-choosed-order-supply-table__th_name"
          :data-testid="`${props.dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="stock-choosed-order-supply-table__th stock-choosed-order-supply-table__th_count-by-ordere-company"
          :data-testid="`${props.dataTestid}-HeadRow-ThCountByOrderCompany`"
        >
          Кол-во по заказам покупателя
        </YTableTh>

        <YTableTh
          class="stock-choosed-order-supply-table__th stock-choosed-order-supply-table__th_recommendation"
          :data-testid="`${props.dataTestid}-HeadRow-ThRecommendation`"
        >
          Рекомендация к заказу
        </YTableTh>

        <YTableTh
          class="stock-choosed-order-supply-table__th stock-choosed-order-supply-table__th_quantity"
          :data-testid="`${props.dataTestid}-HeadRow-ThQuantity`"
        >
          Свое кол-во
        </YTableTh>

        <YTableTh
          class="stock-choosed-order-supply-table__th stock-choosed-order-supply-table__th_delete"
          :data-testid="`${props.dataTestid}-HeadRow-ThDelete`"
        />
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="item in state.items"
        :key="item.id"
        class="stock-choosed-order-supply-table__row"
        :data-testid="`${props.dataTestid}-Row${item.id}`"
      >
        <YTableTd
          class="stock-choosed-order-supply-table__td"
          :data-testid="`${props.dataTestid}-Row${item.id}-TdDesignation`"
        >
          {{ item.designation }}
        </YTableTd>

        <YTableTd
          class="stock-choosed-order-supply-table__td link"
          :data-testid="`${props.dataTestid}-Row${item.id}-TdName`"
          @click="handleClickName(item.id)"
        >
          {{ item.name }}
        </YTableTd>

        <YTableTd
          class="stock-choosed-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${item.id}-TdCountByOrderCompany`"
        >
          {{ item.orderedFromCompany }}
        </YTableTd>

        <YTableTd
          class="stock-choosed-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${item.id}-TdRecommendation`"
        >
          {{ item.minRemeining * 3 + item.orderedFromCompany }}
        </YTableTd>

        <YTableTd
          class="stock-choosed-order-supply-table__td"
          :data-testid="`${props.dataTestid}-Row${item.id}-TdQuantity`"
        >
          <YInputNumber
            v-model="item.myQuantity"
            class="stock-choosed-order-supply-table__input minor"
            size="small"
            is-integer
            :data-testid="`${props.dataTestid}-Row${item.id}-TdQuantity-InputNumber`"
            @update:modelValue="handleChangeItem(item.id)"
          />
        </YTableTd>

        <YTableTd
          class="stock-choosed-order-supply-table__td"
          :data-testid="`${props.dataTestid}-Row${item.id}-TdDelete`"
          @click="handleClickDelete(item.id)"
        >
          <div
            class="stock-choosed-order-supply-table__wrapper"
            :data-testid="`${props.dataTestid}-Row${item.id}-TdDelete-Wrapper`"
          >
            <YIcon
              class="stock-choosed-order-supply-table__icon"
              height="24"
              name="trash-small"
              width="24"
              :data-testid="`${props.dataTestid}-Row${item.id}-TdDelete-Wrapper-Icon`"
            />
          </div>
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalProduct
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-Modal-Product`"
          :open="state.isShowProduct"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-Modal-Cbed`"
          :open="state.isShowCbed"
          @unmount="unmountCloseModal"
        />

        <ModalDetal
          v-if="state.isShowDetal && state.selectedId"
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-Modal-Detal`"
          @unmount="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import {
  IStockChoosedOrderSupplyTableEmit,
  IStockChoosedOrderSupplyTableProps,
  IStockOrderSupplyChoosedItem
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import { EntityTypes } from '@pksep/zod-shared';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'StockChoosedOrderSupplyTable'
});

const props = withDefaults(defineProps<IStockChoosedOrderSupplyTableProps>(), {
  dataTestid: 'StockChoosedOrderSupplyTable'
});
const emit = defineEmits<IStockChoosedOrderSupplyTableEmit>();

const state = reactive<{
  items: IStockOrderSupplyChoosedItem[];
  isShowProduct: boolean;
  isShowCbed: boolean;
  isShowDetal: boolean;
  selectedId: number | null;
}>({
  items: [],
  isShowCbed: false,
  isShowDetal: false,
  isShowProduct: false,
  selectedId: null
});

const unmountCloseModal = (): void => {
  state.isShowCbed = false;
  state.isShowDetal = false;
  state.isShowProduct = false;
};

watch(
  () => props.items,
  () => {
    init();
  }
);

/**
 * Обрабатывает клие на удаление элемента
 * @param id
 */
const handleClickDelete = (id: number): void => {
  emit('unmount-delete-item', id);
};

const handleChangeItem = (id: number): void => {
  const item = state.items.find(item => item.id === id);

  if (item)
    emit('unmount-change-item', {
      id: item.id,
      myQuantity: Number(item.myQuantity)
    });
};

/**
 * Открывает модальное окно с доп информацие по id
 * @param id
 */
const handleClickName = (id: number): void => {
  state.selectedId = id;
  switch (props.type) {
    case EntityTypes.cbed:
      state.isShowCbed = true;
      break;

    case EntityTypes.product:
      state.isShowProduct = true;
      break;

    case EntityTypes.detal:
    case EntityTypes.material:
      state.isShowDetal = true;
      break;

    default:
      break;
  }
};

const init = (): void => {
  state.items = props.items.map(item => ({
    ...item
  }));
};

onMounted(() => {
  init();
});
</script>

<style scoped>
th.stock-choosed-order-supply-table__th {
  line-height: 100%;
  height: 66px;
}
.stock-choosed-order-supply-table__th_designation {
  width: 195px;
}

.stock-choosed-order-supply-table__th_name {
  width: 490px;
}

.stock-choosed-order-supply-table__th_count-by-ordere-company {
  width: 180px;
}

.stock-choosed-order-supply-table__th_recommendation {
  width: 160px;
}

.stock-choosed-order-supply-table__th_quantity {
  --th-horizontal-padding: 20px;
  width: 110px;
}

.stock-choosed-order-supply-table__th_delete {
  width: 50px;
}

.stock-choosed-order-supply-table__td {
  --td-vertical-padding: 4px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.stock-choosed-order-supply-table__input {
  width: 100%;
}

.stock-choosed-order-supply-table__wrapper {
  display: flex;
  justify-content: center;
}

.stock-choosed-order-supply-table__icon {
  color: var(--error-color);
}
</style>
