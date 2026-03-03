<template>
  <ModalRight
    class="modal-all-product"
    v-bind="props"
    :data-testid="props.dataTestid"
    :loader="state.loader"
    @close="closeModal"
  >
    <template #title>Выбрать изделие</template>

    <template #default>
      <TableProduct
        class="modal-add-product__table"
        data-testid="ModalAllProducts-TableProduct"
        light
        :status="state.status"
        @unmount-db-set="infoModalProduct"
        @unmount-set="setProduct"
      />
    </template>

    <template #bottom>
      <div
        class="base-modal__section-button-return"
        data-testid="ModalAllProduct-Buttons"
      >
        <YButton
          data-testid="ModalAllProducts-Button-Cancel"
          type="outline"
          @click="closeModal"
        >
          Отменить
        </YButton>
        <YButton
          data-testid="ModalAllProducts-Button-Select"
          :disabled="state.status !== 'active'"
          @click="responseProduct"
        >
          Выбрать
        </YButton>
      </div>

      <ModalProduct
        :id="state.productId"
        :data-testid="`ModalAllProducts-ModalProduct${state.productId}`"
        :open="state.showProduct"
        @unmount="state.showProduct = false"
      />
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/false/1/0 Прикрепить к заказу
 * [DiscoveryConditions]:
 * Кликнул на "Выбрать изделие - Выбрать"
 */

import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { ModelProduct, ModuleInclude } from '@pksep/zod-shared';
import { computed, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProductNew.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { IYModal } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';

const productStore = useProductStore();
const authStore = useAuthStore();

const emits = defineEmits(['unmount', 'close']);

const props = withDefaults(defineProps<IYModal & IDataTestidProp>(), {
  dataTestid: 'ModalAllProduct'
});

const state = reactive({
  showProduct: false,
  productId: null,
  loader: false,
  status: null,

  selecteProduct: null,
  allProduct: computed(() => productStore.allProduct),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProduct', 'changeEverything')
  )
});

const setProduct = (product: ModelProduct): void => {
  if (state.selecteProduct?.id === product.id) {
    state.status = null;
    state.selecteProduct = null;
    return;
  }

  state.selecteProduct = product;

  productStore
    .getAllProductById({
      id: product.id,
      modelsInclude: [ModuleInclude.detal, ModuleInclude.cbed]
    })
    .then(res => {
      if (!res) return false;
      state.selecteProduct = res;
    });
  state.status = 'active';
};

const closeModal = (): void => {
  emits('close');
};

const infoModalProduct = (product: ModelProduct): void | false => {
  if (!product) return false;
  state.showProduct = true;
  state.productId = product.id;
};

const responseProduct = (): void => {
  if (!state.selecteProduct) return;
  closeModal();
  emits('unmount', state.selecteProduct);
};
</script>

<style scoped>
.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  gap: 20px;
}
.modal-all-product {
  --width: 27.5vw;
}
:deep(div.table-yui-kit__border) {
  margin: 0;
}
</style>
