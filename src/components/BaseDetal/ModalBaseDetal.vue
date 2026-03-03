<template>
  <BaseModal
    v-model="stateSelect.selected"
    title="База деталей"
    :data-testid="props.dataTestid"
    :is-disabled="stateSelect.isDisabled"
    :is-disabled-add="state.isDisabledAdd"
    :list="props.listDetal"
    :openModal="state.openModal"
    @response="response"
    @response-add="responseAdd"
    @set-ignore-ids="setIgnoreIds"
    @unmount="closeMainModal"
  >
    <TableProduct
      :status="stateSelect.status.product"
      @unmount-db-set="handleModalProduct"
      @unmount-set="setProduct"
    />
    <TableCbed
      :list-cbed="stateSelect.oneProductListCbed"
      :status="stateSelect.status.cbed"
      @unmount-db-set="handleModalCbed"
      @unmount-set="setCbed"
    />
    <TableDetal
      :ids-to-ignore="state.idsToIgnore"
      :list-detal="stateSelect.oneProductListDetal"
      :status="stateSelect.status.detal"
      @unmount-db-set="handleModalDetal"
      @unmount-set="setDetals"
    />
  </BaseModal>
  <ModalProduct
    :id="stateSelect.parametrs.product"
    :open="stateSelect.showModal.product"
    @unmount="closeModal(EntityTypes.product)"
  />
  <ModalCbed
    :id="stateSelect.parametrs.cbed"
    :open="stateSelect.showModal.cbed"
    @unmount="closeModal(EntityTypes.cbed)"
  />
  <ModalDetal
    :id="stateSelect.parametrs.detal"
    :open="stateSelect.showModal.detal"
    @unmount="closeModal(EntityTypes.cbed)"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /product/edit/false/17 Обновление Изделия
 * [DiscoveryConditions]:
 * Кликнул на селект "Добавить" 3 пункт - деталь (тип Д)
 */
import { computed, onMounted, reactive } from 'vue';
import BaseModal from '@/layouts/BaseModal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { useAuthStore } from '@/stores/auth';
import TableProduct from '@/components/BaseProduct/TableProductNew.vue';
import TableCbed from '@/components/CbEd/TableCbedNew.vue';
import TableDetal from '@/components/BaseDetal/TableDetalNew.vue';
import { IModalBaseDetalProps } from '@/components/BaseDetal/interfaces/interfaces';
import { IListType } from '@/layouts/interfaces/interfaces';
import { useDetalsSelection } from '@/extensions/use-detals-selection';
import { EntityTypes } from '@pksep/zod-shared';

const authStore = useAuthStore();

const props = withDefaults(defineProps<IModalBaseDetalProps>(), {
  dataTestid: 'ModalBaseDetal',
  listDetal: () => []
});
const emits = defineEmits(['unmount-response-detal', 'unmount']);

const {
  state: stateSelect,
  setCbed,
  setProduct,
  setDetals,
  handleModalCbed,
  handleModalDetal,
  handleModalProduct,
  closeModal
} = useDetalsSelection([EntityTypes.detal]);

const state = reactive({
  isDisabledAdd: false,
  detalList: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  ),
  openModal: false,
  idsToIgnore: []
});

const setIgnoreIds = (newIdsToIgnore: number[]): void => {
  state.idsToIgnore = [...newIdsToIgnore].filter(id => id);
};

const response = (list: IListType[]): void => {
  emits('unmount-response-detal', list);
};

const responseAdd = (): void => {
  if (!props.get_one) {
    stateSelect.isDisabled = true;
    state.isDisabledAdd = false;
  }
};

onMounted(async () => {
  if (props.listDetal) state.detalList = props.listDetal;
  state.openModal = true;
  const selectedIds = props.listDetal.map(item => item.id);
  state.idsToIgnore = [...selectedIds].filter(id => id);
});

const closeMainModal = (): void => {
  state.openModal = false;

  emits('unmount');
};
</script>

<style scoped>
.base-modal {
  width: 95%;
  max-width: min-content;
  --offset-height: 20px;
  --th-vertical-padding: 13px;
  --th-horizontal-padding: 8px;
  --td-vertical-padding: 11.5px;
  --td-horizontal-padding: 8px;
}
</style>
