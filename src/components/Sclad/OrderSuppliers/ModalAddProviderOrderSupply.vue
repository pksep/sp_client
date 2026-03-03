<template>
  <TemplateItemModal
    class="modal-add-provider-order-supply"
    v-bind="props"
    width="1255px"
    is-edit
    :data-testid="`${props.dataTestid}`"
    :description="stateForm.description"
    :documents="stateForm.documents"
    :is-action-disabled="!isCanSave"
    :loader="state.loader"
    @unmount-close="unmountClose"
    @unmount-description="unmountDescription"
    @unmount-documents="unmountDocuments"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-save="handleCreateSupply"
    @unmount-unmounted="unmountUnmounted"
  >
    <template #title> Создание заказа поставщика </template>

    <ContrastBlock
      class="modal-add-provider-order-supply__header"
      :data-testid="`${props.dataTestid}-Header`"
    >
      <div
        class="modal-add-provider-order-supply__header-row"
        :data-testid="`${props.dataTestid}-Header-Row`"
      >
        <div
          class="modal-add-provider-order-supply__label modal-add-provider-order-supply__label_vertical"
          :data-testid="`${props.dataTestid}-Header-Row-LabelCheck`"
        >
          <div
            class="modal-add-provider-order-supply__label-title"
            :data-testid="`${props.dataTestid}-Header-Row-LabelCheck-Title`"
          >
            № счёта:
          </div>

          <YInput
            v-model="stateForm.numberAccount"
            class="modal-add-provider-order-supply__input initial"
            :data-testid="`${props.dataTestid}-Header-Row-LabelCheck-Input`"
          />
        </div>

        <div
          class="modal-add-provider-order-supply__label modal-add-provider-order-supply__label_vertical"
          :data-testid="`${props.dataTestid}-Header-Row-LabelSum`"
        >
          <div
            class="modal-add-provider-order-supply__label-title"
            :data-testid="`${props.dataTestid}-Header-Row-LabelSum-Title`"
          >
            Сумма счёта, руб:
          </div>

          <YInputNumber
            v-model="stateForm.sum"
            class="modal-add-provider-order-supply__input-number"
            :data-testid="`${props.dataTestid}-Header-Row-LabelSum-Input`"
          />
        </div>

        <div
          class="modal-add-provider-order-supply__label modal-add-provider-order-supply__label_vertical"
          :data-testid="`${props.dataTestid}-Header-Row-LabelNds`"
        >
          <div
            class="modal-add-provider-order-supply__label-title"
            :data-testid="`${props.dataTestid}-Header-Row-LabelNds-Title`"
          >
            НДС %:
          </div>

          <YInputNumber
            v-model="stateForm.nds"
            class="modal-add-provider-order-supply__input-number"
            :data-testid="`${props.dataTestid}-Header-Row-LabelNds-Input`"
          />
        </div>
      </div>

      <div
        class="modal-add-provider-order-supply__header-row"
        :data-testid="`${props.dataTestid}-Header-Row2`"
      >
        <div
          class="modal-add-provider-order-supply__label modal-add-provider-order-supply__label_horizontal"
          :data-testid="`${props.dataTestid}-Header-Row2-LabelDate`"
        >
          <div
            class="modal-add-provider-order-supply__label-title"
            :data-testid="`${props.dataTestid}-Header-Row2-LabelDate-Title`"
          >
            Планируемая дата прихода:
          </div>

          <YCalendar
            class="modal-add-provider-order-supply__calendar"
            :data-testid="`${props.dataTestid}-Header-Row2-LabelDate-Calendar`"
            :set-date="date"
            @change="handleCalendar"
          />
        </div>

        <FilterSelect
          class="modal-add-provider-order-supply__provider-filter"
          default-value="Не выбрано"
          title="Поставщик:"
          :data-testid="`${props.dataTestid}-Header-Row2-LabelProvider`"
          :is-open-modal="state.isShowProvidersModal"
          :selected-label="stateForm.company?.name"
          @clear="unmountClearProvider"
          @click="handleClickProviders"
        />
      </div>
    </ContrastBlock>

    <div
      class="modal-add-provider-order-supply__block"
      :data-testid="`${props.dataTestid}-BaseEntity`"
    >
      <div
        class="modal-add-provider-order-supply__block-title"
        :data-testid="`${props.dataTestid}-BaseEntity-BlockTitle`"
      >
        База сущностей
      </div>

      <ContrastBlock
        class="modal-add-provider-order-supply__base-entity"
        :data-testid="`${props.dataTestid}-BaseEntity-ContrastBlock`"
      >
        <div
          class="modal-add-provider-order-supply__block"
          :data-testid="`${props.dataTestid}-BaseEntity-ContrastBlock-Block`"
        >
          <RecourcesRepresintation
            class="modal-add-provider-order-supply__recources"
            :data-testid="`${props.dataTestid}-BaseEntity-ContrastBlock-Block-Recources`"
            :hiden-ids="selectedItem"
            :switches-type
            @unmount-select="unmountSelectItem"
          />

          <YButton
            class="modal-add-provider-order-supply__button"
            size="small"
            :data-testid="`${props.dataTestid}-BaseEntity-ContrastBlock-Block-ButtonChoose`"
            :disabled="!isCanChoose"
            @click="handleChoose"
          >
            Выбрать
          </YButton>
        </div>

        <div
          v-if="stateDilveryTable.items.length"
          class="modal-add-provider-order-supply__block"
          :data-testid="`${props.dataTestid}-BaseEntity-ContrastBlock-Block2`"
        >
          <div
            class="modal-add-provider-order-supply__block-title"
            :data-testid="`${props.dataTestid}-BaseEntity-ContrastBlock-Block2-BlockTitle`"
          >
            Выбранные позиции
          </div>

          <DeliveryChoosedTable
            :data-testid="`${props.dataTestid}-BaseEntity-ContrastBlock-Block2-DeliveryChoosedTable`"
            :items="stateDilveryTable.items"
            @unmount-change-item="unmountReplacementDeliveryItem"
            @unmount-delete-item="unmountDeleteDeliver"
          />
        </div>
      </ContrastBlock>
    </div>

    <ModalListBuyer
      v-if="state.isShowProvidersModal"
      :data-testid="`${props.dataTestid}-ModalListBuyer`"
      :default-buyer="stateForm.company"
      :type-company="EnumCompanyType.provider"
      @change="unmountChangeProvider"
      @unmount="unmountCloseModal"
    />
  </TemplateItemModal>
</template>

<script setup lang="ts">
import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer.vue';
import DeliveryChoosedTable from '@/components/Delivery/DeliveryChoosedTable.vue';
import { TRecourceEntity } from '@/components/Recources/interface/interface';
import RecourcesRepresintation from '@/components/Recources/RecourcesRepresintation.vue';
import useDeliverySupplyForm from '@/components/Sclad/OrderSuppliers/extensions/use-delivery-supply-form';
import {
  IModalAddProviderOrderSupplyProps,
  IModelAddProviderOrderSupplyEmit
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import FilterSelect from '@/UI/FilterSelect.vue';
import TemplateItemModal from '@/UI/Modal/TemplateItemModal.vue';
import { EnumCompanyType } from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';

defineOptions({
  name: 'ModalAddProviderOrderSupply'
});

const {
  state: stateForm,
  stateDilveryTable,
  date,
  handleCalendar,
  unmountDescription,
  unmountDocuments,
  unmountClearProvider,
  unmountChangeProvider,
  addDeliveryItem,
  deleteDeliveryItem: unmountDeleteDeliver,
  resetForm,
  replacementDeliveryItem: unmountReplacementDeliveryItem,
  createDelivery
} = useDeliverySupplyForm();

const props = withDefaults(defineProps<IModalAddProviderOrderSupplyProps>(), {
  dataTestid: 'ModalAddProviderOrderSupply'
});
const emit = defineEmits<IModelAddProviderOrderSupplyEmit>();

const isCanChoose = computed(() => Boolean(state.selectedItem));

const isCanSave = computed(
  () => stateForm.company && stateDilveryTable.items.length
);

const selectedItem = computed(() =>
  stateDilveryTable.items.map(item => item.entityId)
);

const state = reactive<{
  isShowProvidersModal: boolean;
  selectedItem: TRecourceEntity | null;
  loader: boolean;
}>({
  isShowProvidersModal: false,
  selectedItem: null,
  loader: false
});

const unmountClose = (): void => {
  emit('unmount-close');
};
const unmountUnmounted = (): void => {
  emit('unmount-unmounted');
};
const unmountEndAnimation = (): void => {
  emit('unmount-end-animation');
};

const unmountCloseModal = (): void => {
  state.isShowProvidersModal = false;
};

/**
 * Обрабатывает выбор элемента
 * @param item
 */
const unmountSelectItem = (item: TRecourceEntity): void => {
  state.selectedItem = item;
};

watch(
  () => props.selectedItems,
  () => {
    initParentSelectedItems();
  },
  { deep: true }
);

const handleChoose = (): void => {
  if (state.selectedItem) addDeliveryItem(state.selectedItem);
  state.selectedItem = null;
};

const handleClickProviders = (): void => {
  state.isShowProvidersModal = true;
};

const handleCreateSupply = async (): Promise<void> => {
  state.loader = true;
  try {
    const res = await createDelivery();

    if (!res) {
      return;
    }

    emit('unmount-create', res);
    emit('unmount-close');
  } finally {
    state.loader = false;
  }
};

/**
 * Инициализирует выбранные позиции в родительском компоненте
 *
 * Стирает уже выбранные позиции и добавляет новый из родителя
 */
const initParentSelectedItems = (): void => {
  if (props?.selectedItems?.length) {
    stateDilveryTable.items = [];
    props.selectedItems.forEach(item => addDeliveryItem(item));
  }
};

watch(
  () => props.open,
  () => {
    state.isShowProvidersModal = false;
    state.selectedItem = null;
    resetForm();

    if (props?.selectedItems?.length) {
      stateDilveryTable.items = stateDilveryTable.items.filter(item =>
        props.selectedItems.find(i => i.id === item.entityId)
      );
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.modal-add-provider-order-supply__block,
.modal-add-provider-order-supply__base-entity,
.modal-add-provider-order-supply__header {
  display: flex;
  flex-direction: column;
}

.modal-add-provider-order-supply__header-row {
  display: flex;
  flex-wrap: wrap;
  gap: 15px 20px;
}
.modal-add-provider-order-supply__header-row:first-child
  .modal-add-provider-order-supply__label:first-child {
  flex: 0 1 400px;
}

.modal-add-provider-order-supply__header-row:last-child {
  gap: 15px 15px;
}

.modal-add-provider-order-supply__label {
  display: flex;
  gap: 10px;
}
.modal-add-provider-order-supply__label_vertical {
  flex-direction: column;
}

.modal-add-provider-order-supply__label_horizontal {
  align-items: center;
}

.modal-add-provider-order-supply__label-title {
}

.modal-add-provider-order-supply__input {
  width: 100%;
}

.modal-add-provider-order-supply__input-number {
  width: 144px;
}

:deep(.modal-add-provider-order-supply__calendar button) {
  padding-left: 10px;
}
:deep(.modal-add-provider-order-supply__calendar button button) {
  min-height: auto;
  padding: 0;
}

.modal-add-provider-order-supply__filter {
}

.modal-add-provider-order-supply__block {
  gap: 10px;
}

.modal-add-provider-order-supply__block-title {
  color: var(--text-color);
  font-size: 18px;
}
.modal-add-provider-order-supply__base-entity {
  --max-width-subtype: 300px;
  --max-width-type: 300px;
  --height-table: 480px;
}

.modal-add-provider-order-supply__base-entity,
.modal-add-provider-order-supply__header {
  gap: 15px;
}

.modal-add-provider-order-supply__base-entity:has(
    .table:last-child .scroll-wrapper__track_vertical
  ) {
  padding: 15px 6px 15px 15px;
}

.modal-add-provider-order-supply
  .modal-add-provider-order-supply__base-entity:has(
    .table:last-child .scroll-wrapper__track_vertical
  )
  .modal-add-provider-order-supply__button {
  margin-right: 9px;
}

.modal-add-provider-order-supply__base-entity
  .modal-add-provider-order-supply__button {
  align-self: flex-end;
  transition:
    margin-right 0s linear,
    background-color 0.3s ease-in-out;
}

.modal-add-provider-order-supply__choosed-table {
}

:deep(.switch-yui-kit-list) {
  gap: 6px;
}
</style>
