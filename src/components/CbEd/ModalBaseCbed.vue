<template>
  <BaseModal
    v-model="stateSelect.selected"
    title="База сборочных единиц"
    :data-testid="props.dataTestid"
    :is-disabled="stateSelect.isDisabled"
    :is-disabled-add="state.isDisabledAdd"
    :list="props.listCbed"
    :open-modal="state.openModal"
    :relative-cbed-id="props.relativeCbedId"
    @response="response"
    @response-add="responseAdd"
    @set-ignore-ids="setIgnoreIds"
    @unmount="closeMainModal"
  >
    <TableProduct
      light
      :data-testid="`${props.dataTestid}-TableProduct`"
      :status="stateSelect.status.product"
      @unmount-db-set="handleModalProduct"
      @unmount-set="setProduct"
    />
    <TableCbed
      light
      :data-testid="`${props.dataTestid}-TableCbed`"
      :ids-to-ignore="state.idsToIgnore"
      :list-cbed="stateSelect.oneProductListCbed"
      :status="stateSelect.status.cbed"
      @unmount-db-set="handleModalCbed"
      @unmount-set="setCbed"
    />
  </BaseModal>
  <ModalCbed
    :id="stateSelect.parametrs.cbed"
    :data-testid="`${props.dataTestid}-ModalCbed`"
    :open="stateSelect.showModal.cbed"
    @unmount="closeModal(EntityTypes.cbed)"
  />
  <ModalProduct
    :id="stateSelect.parametrs.product"
    :data-testid="`${props.dataTestid}-ModalProduct`"
    :open="stateSelect.showModal.product"
    @unmount="closeModal(EntityTypes.product)"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /cbed/create Создать сборочную единицу
 * [DiscoveryConditions]:
 * Кликнул на селект "Добавить" - "Сборочную единицу (тип СБ)"
 */
// import { ModuleInclude } from '@pksep/zod-shared';
import BaseModal from '@/layouts/BaseModal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { onMounted, reactive } from 'vue';
import TableProduct from '@/components/BaseProduct/TableProductNew.vue';
import TableCbed from '@/components/CbEd/TableCbedNew.vue';
import { IModalBaseCbedProps } from '@/components/CbEd/interfaces/interfaces';
import { useDetalsSelection } from '@/extensions/use-detals-selection';
import { EntityTypes } from '@pksep/zod-shared';

const {
  state: stateSelect,
  setCbed,
  setProduct,
  handleModalCbed,
  handleModalProduct,
  closeModal
} = useDetalsSelection([EntityTypes.cbed]);

const emits = defineEmits(['unmount', 'responsCbed']);

const props = withDefaults(defineProps<IModalBaseCbedProps>(), {
  listCbed: () => [],
  openModal: false,
  getOne: false,
  dataTestid: 'ModalBaseCbed',
  parentCbeds: () => [],
  relativeCbedId: 0
});

const state = reactive({
  isDisabledAdd: true,
  units: ['шт', 'л', 'кг', 'м', 'м.куб'],
  selectedItem: {
    id: null,
    name: null,
    type: null
  },
  idsToIgnore: [],
  selecteProductId: null,
  cbedList: [],
  openModal: false,
  isShowProductModal: false,
  isShowCbedModal: false
});

const setIgnoreIds = (newIdsToIgnore: number[]): void => {
  const parentCbedIds = props.parentCbeds.map(item => item.id);
  state.idsToIgnore = [...newIdsToIgnore, ...parentCbedIds].filter(id => id);
};

const response = (list): void => {
  emits('responsCbed', list);
};

const responseAdd = (): void => {
  state.isDisabledAdd = true;
  stateSelect.isDisabled = true;
};

onMounted(() => {
  state.openModal = true;
  const parentCbedIds = props.parentCbeds.map(item => item.id);
  const selectedIds = props.listCbed.map(item => item.id);
  state.idsToIgnore = [
    ...selectedIds,
    ...parentCbedIds,
    props.relativeCbedId
  ].filter(id => id);
});

const closeMainModal = (): void => {
  state.openModal = false;

  emits('unmount');
};
</script>

<style scoped>
.base-modal {
  width: 64%;
  max-width: min-content;
  --offset-height: -45px;
}

:deep(.table-yui-kit__border) {
  --table-width: min-content;
}
</style>
