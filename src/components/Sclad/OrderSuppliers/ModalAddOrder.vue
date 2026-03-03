<template>
  <BaseModal
    v-bind="props"
    class="modal-create-order-supliers"
    :data-testid="`${props.dataTestid}`"
    @unmount-close="unmountClose"
  >
    <DefaultTransition>
      <div
        v-if="state.isShowCard"
        class="modal-create-order-supliers__content"
        :data-testid="`${props.dataTestid}-Content`"
      >
        <YCard
          class="modal-create-order-supliers__card"
          :data-testid="`${props.dataTestid}-Content-ProviderCard`"
          @click="handleClickCard(EnumOrderSuppliersItem.provider)"
        >
          <template #left>
            <YIcon
              class="modal-create-order-supliers__icon"
              height="40"
              name="supplier-database"
              width="40"
              :data-testid="`${props.dataTestid}-Content-ProviderCard-Icon`"
            />
          </template>

          <template #default>Поставщик</template>
        </YCard>

        <YCard
          class="modal-create-order-supliers__card"
          :data-testid="`${props.dataTestid}-Content-AssembleCard`"
          @click="handleClickCard(EnumOrderSuppliersItem.assemble)"
        >
          <template #left>
            <YIcon
              class="modal-create-order-supliers__icon"
              height="40"
              name="base-of-assembly-units"
              width="40"
              :data-testid="`${props.dataTestid}-Content-AssembleCard-Icon`"
            />
          </template>

          <template #default>Сборка</template>
        </YCard>

        <YCard
          class="modal-create-order-supliers__card"
          :data-testid="`${props.dataTestid}-Content-ProductCard`"
          @click="handleClickCard(EnumOrderSuppliersItem.product)"
        >
          <template #left>
            <YIcon
              class="modal-create-order-supliers__icon"
              height="40"
              name="the-base-of-the-tool"
              width="40"
              :data-testid="`${props.dataTestid}-Content-ProductCard-Icon`"
            />
          </template>

          <template #default>Изделие</template>
        </YCard>

        <YCard
          class="modal-create-order-supliers__card"
          :data-testid="`${props.dataTestid}-Content-DetalCard`"
          @click="handleClickCard(EnumOrderSuppliersItem.detal)"
        >
          <template #left>
            <YIcon
              class="modal-create-order-supliers__icon"
              height="40"
              name="base-detail"
              width="40"
              :data-testid="`${props.dataTestid}-Content-DetalCard-Icon`"
            />
          </template>

          <template #default>Детали</template>
        </YCard>
      </div>
    </DefaultTransition>

    <ModalAddStockOrderSupply
      :data-testid="`${props.dataTestid}-ModalAddStockOrderSupply`"
      :open="state.isShowStockOrder"
      :type-item="state.typeModal"
      @unmount-close="unmountCloseModal"
      @unmount-create-stock-order="unmountCreateStockOrder"
      @unmount-end-animation="unmountEndAnimation"
    />

    <ModalAddProviderOrderSupply
      :data-testid="`${props.dataTestid}-ModalAddProviderOrderSupply`"
      :open="state.isShowProviderModal"
      @unmount-close="unmountCloseModal"
      @unmount-create="unmountCreateDelivery"
      @unmount-end-animation="unmountEndAnimation"
    />
  </BaseModal>
</template>

<script setup lang="ts">
import { EnumOrderSuppliersItem } from '@/components/Sclad/OrderSuppliers/enum';
import { IModalCreateOrderSuppliersEmit } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import ModalAddProviderOrderSupply from '@/components/Sclad/OrderSuppliers/ModalAddProviderOrderSupply.vue';
import ModalAddStockOrderSupply from '@/components/Sclad/OrderSuppliers/ModalAddStockOrderSupply.vue';
import { IYModal } from '@/UI/interfaces/interfaces';
import BaseModal from '@/UI/Modal/BaseModal.vue';
import DefaultTransition from '@/UI/Transitions/DefaultTransition.vue';
import { IDataTestidProp } from '@/utils/types/types';
import {
  EntityTypes,
  ModelDeliveries,
  ModelStockOrder
} from '@pksep/zod-shared';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'ModalCreateOrderSuppliers'
});

const props = withDefaults(defineProps<IYModal & IDataTestidProp>(), {
  dataTestid: 'ModalAddOrder'
});
const emit = defineEmits<IModalCreateOrderSuppliersEmit>();

const state = reactive<{
  typeModal: EntityTypes;
  isShowCard: boolean;
  isShowStockOrder: boolean;
  isShowProviderModal: boolean;
  isCreate: boolean;
}>({
  typeModal: EntityTypes.product,
  isShowCard: true,
  isShowStockOrder: false,
  isShowProviderModal: false,
  isCreate: false
});

/**
 * Обрабатывает событие закрытия модального окна
 */
const unmountClose = (): void => emit('unmount-close');

/**
 * Обрабатывает событие закрытия модальных окон создания заказов
 */
const unmountCloseModal = (): void => {
  state.isShowProviderModal = false;
  state.isShowStockOrder = false;
};

/**
 * Обрабатывает событие конца анимации закрытия модальных окон создания заказов
 */
const unmountEndAnimation = (): void => {
  if (state.isCreate) {
    unmountClose();
  } else {
    state.isShowCard = true;
  }
};

/**
 * Обрабатывает событие создания заказа
 * @param stockOrder
 */
const unmountCreateStockOrder = (stockOrder: ModelStockOrder): void => {
  emit('unmount-create-stock-order', stockOrder);
  state.isCreate = true;
};

/**
 * Обрабатывает событие создания заказа от поставщика
 * @param stockOrder
 */
const unmountCreateDelivery = (delivery: ModelDeliveries): void => {
  emit('unmount-create-delivery', delivery);
  state.isCreate = true;
};

/**
 * Обарбатывает выбор создаваемого закза
 * @param type
 */
const handleClickCard = (type: EnumOrderSuppliersItem): void => {
  state.isShowCard = false;

  if (type !== EnumOrderSuppliersItem.provider) {
    switch (type) {
      case EnumOrderSuppliersItem.assemble:
        state.typeModal = EntityTypes.cbed;
        break;
      case EnumOrderSuppliersItem.product:
        state.typeModal = EntityTypes.product;
        break;

      case EnumOrderSuppliersItem.detal:
        state.typeModal = EntityTypes.detal;
        break;

      default:
        state.typeModal = EntityTypes.material;
        break;
    }
    state.isShowStockOrder = true;
  } else {
    state.isShowProviderModal = true;
  }
};

const init = (): void => {
  if (props.open) {
    state.isShowCard = true;
    state.isShowStockOrder = false;
    state.isShowProviderModal = false;
    state.isCreate = false;
  }
};

watch(
  () => props.open,
  () => {
    init();
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.modal-create-order-supliers {
  width: min(100%, 540px);
}

.modal-create-order-supliers__content {
  padding: 60px 40px;

  display: flex;
  flex-wrap: wrap;
  gap: 20px;

  border-radius: 15px;

  background-color: var(--primary-hover-light-color);
}

.modal-create-order-supliers__card {
  max-width: 50%;
  height: 140px;

  flex: 1 1 45%;
}
</style>
