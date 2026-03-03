<template>
  <div>
    <BasePaginationTable
      ref="basePaginationTable"
      type="product"
      :is-show-responsible-filter="false"
      :items-length="state.allProduct?.length || 0"
      :light="props.light"
      :loader="state.loader"
      :placeholder="$tt('tables.product.placeholder')"
      :title="$tt('tables.product.title')"
      :total-items-count="productStore.allProductsCount"
      :with-operations-items-count="state.withOperationsProductsCount.length"
      @clear-all-items-mutation="productStore.clearProduct"
      @unmount-pagination="unmountPagination"
    >
      <template v-slot:header>
        <YTableTh
          class="table-product__designation"
          data-testid="TableProduct-TableHead-Designation"
        >
          Обозначение
        </YTableTh>
        <YTableTh
          class="table-product__articl"
          data-testid="TableProduct-TableHead-Article"
        >
          Артикул
        </YTableTh>
        <YTableTh
          class="table-product__name"
          data-testid="TableProduct-TableHead-Name"
        >
          Наименование
        </YTableTh>
      </template>
      <template v-slot:table-body>
        <YTableRow
          v-for="product in state.allProduct"
          :key="product.id"
          :class="['table-yui-kit__tr', activateElement(product.id)]"
          :data-testid="`TableProduct-TableBody-TableRow${product.id}`"
          @click="umountSetElements(product)"
          @dblclick="unmountDbClick(product)"
        >
          <YTableTd
            width="25%"
            :data-testid="`TableProduct-TableBody-Designation${product.id}`"
          >
            {{ product.designation }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td break-word"
            width="20%"
            :data-testid="`TableProduct-TableBody-Designation${product.id}`"
          >
            {{ product.articl }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            width="55%"
            :data-testid="`TableProduct-TableBody-Name${product.id}`"
          >
            {{ product.name }}
            <div>
              <AlertTriangle
                v-if="product?.attention"
                :text="product?.description"
              />
              <DiscontinuedIcon v-if="product.discontinued" />
            </div>
          </YTableTd>
        </YTableRow>
      </template>
    </BasePaginationTable>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, watch, ref } from 'vue';
import { isClientError } from '@pksep/reqi';
import { useProductStore } from '@/stores/product';
import { useActiveElements } from '@/extensions/use-active-elements';
import BasePaginationTable from '@/UI/BasePaginationTable.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import type { ModelProduct } from '@pksep/zod-shared';
import type { IUnmountPagination } from '@/UI/interfaces/base-pagination-table';
import type { ITableProductNewProps } from '@/components/BaseProduct/interfaces/interfaces';
import type { IBasePaginationTableNewEmits } from '@/UI/types/pagination-table';
import { showMessage } from '@/utils';

const productStore = useProductStore();

const props = withDefaults(defineProps<ITableProductNewProps>(), {});

const emits = defineEmits<IBasePaginationTableNewEmits<ModelProduct>>();

const state = reactive({
  loader: false,
  withOperationsProductsCount: [],
  allProduct: computed(() =>
    productStore.allProduct.filter(item =>
      props.idsToIgnore !== undefined
        ? !props.idsToIgnore.includes(item.id)
        : item
    )
  ),
  unmountPaginationData: null
});

const basePaginationTable = ref(null);

const { entity, activateElement } = useActiveElements(props);

watch(
  () => props.filterParams,
  async () => {
    basePaginationTable.value.clearFilters();
    state.unmountPaginationData.page = 0;
    await updateDataFetch(true);
  },
  { deep: true }
);

const unmountPagination = async (data: IUnmountPagination): Promise<void> => {
  state.unmountPaginationData = data;
  await updateDataFetch();
};

const umountSetElements = (product: ModelProduct): void => {
  entity.id = product.id;
  emits('unmount-set', product);
};

const unmountDbClick = (product: ModelProduct): void =>
  emits('unmount-dbl-set', product);

const updateDataFetch = async (deleteOlds = false): Promise<void> => {
  const parametrs = {
    ...state.unmountPaginationData,
    isSortedByAttention: props.filterParams?.isSortedByAttention,
    isSortedByDate: props.filterParams?.isSortedByDate,
    isSortedByOwn: props.filterParams?.isSortedByOwn,
    isDiscontinued: props.filterParams?.isDiscontinued,
    enableIsDiscontinuedView: props.enableDiscontinuedView
  };

  try {
    state.withOperationsProductsCount =
      await productStore.fetchAllProductOperation(parametrs);
  } catch (error) {
    if (isClientError(error)) {
      console.error('Ошибка при получении данных на клиенте', error);
      showMessage('', 'Ошибка при получении данных на клиенте', 'e');
    }
    throw error;
  }
  productStore.getAllProductPagination(parametrs, deleteOlds);
};

onMounted(async () => {
  try {
    state.loader = true;
    state.withOperationsProductsCount =
      await productStore.fetchAllProductOperation({
        ...state.unmountPaginationData,
        isSortedByAttention: props.filterParams?.isSortedByAttention,
        isSortedByDate: props.filterParams?.isSortedByDate,
        isSortedByOwn: props.filterParams?.isSortedByOwn,
        isDiscontinued: props.filterParams?.isDiscontinued,
        idsToIgnore: props.idsToIgnore || [],
        enableIsDiscontinuedView: props.enableDiscontinuedView
      });
  } catch (error) {
    if (isClientError(error)) {
      console.error('Ошибка при получении данных на клиенте', error);
      showMessage('', 'Ошибка при получении данных на клиенте', 'e');
    }
    throw error;
  } finally {
    state.loader = false;
  }
});
</script>

<style scoped>
.table-product__designation {
  width: 112px;
}
.table-product__name {
  width: 297px;
}
.table-product__articl {
  width: 112px;
}
</style>
