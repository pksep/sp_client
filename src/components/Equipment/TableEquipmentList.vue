<template>
  <div class="tables" :data-testid>
    <PaginationTable
      title="Тип"
      :count="state.allEquipmentTypeCount"
      :data-testid="`${dataTestid}-TableType`"
      :filter-params="state.filterParams"
      :item-id="state.selectEntities.itemId"
      :items="state.allEquipmentType"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.type"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @pagination-function="paginationFunction.type"
      @unmount-clear-items="clearEquipmentType"
    />

    <PaginationTable
      title="Подтип"
      :count="state.allEquipmentSubtypeCount"
      :data-testid="`${dataTestid}-TableSubType`"
      :filter-params="state.filterParams"
      :item-id="state.selectEntities.itemId"
      :items="state.allEquipmentSubtype"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.subtype"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @pagination-function="paginationFunction.subType"
      @unmount-clear-items="clearEquipmentSubtype"
    />
    <PaginationTable
      title="Наименование (Марка/Типоразмер)"
      :count="state.allEquipmentCount"
      :data-testid="`${dataTestid}-TableEntity`"
      :filter-params="state.filterParams"
      :item-id="state.selectEntities.itemId"
      :items="state.allEquipment"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.item"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @dbchange="dblclickItem"
      @pagination-function="paginationFunction.equipment"
      @unmount-clear-items="clearEquipment"
    />
    <ModalInformation
      :id="state.equipment?.id"
      :open="state.showModal"
      @unmount-close="state.showModal = false"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive, watch } from 'vue';
import PaginationTable from '@/UI/PaginationTableNew.vue';
import ModalInformation from '@/components/Equipment/ModalInformation.vue';
import { useEquipmentStore } from '@/stores/equipment';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import {
  IBasePaginationTableNewEmits,
  ParametrsType
} from '@/UI/types/pagination-table';
import { ITableEquipmentList } from '@/components/Equipment/interfaces/interfaces';
import { ModelEquipment } from '@pksep/zod-shared';

const props = withDefaults(defineProps<ITableEquipmentList>(), {
  dataTestid: 'TableEquipmentList',
  hiddenIds: () => [],
  isFilters: true,
  isSortedByAttention: false,
  isSortedByDate: false,
  isSortedByOwn: false
});

const equipmentStore = useEquipmentStore();

const state = reactive({
  typeId: null,
  subTypeId: null,
  showModal: false,
  keyWhenModalGenerateFileOpen: random(1, 999),
  isDisabled: true,
  filterParams: {
    isSortedByAttention: props.isSortedByAttention,
    isSortedByDate: props.isSortedByDate,
    isSortedByOwn: props.isSortedByOwn
  },
  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipmentSubtype: computed(() => equipmentStore.allEquipmentSubtype),
  allEquipment: computed(() =>
    equipmentStore.allEquipment.filter(
      item => !props.hiddenIds.includes(item.id)
    )
  ),
  allEquipmentTypeCount: computed(() => equipmentStore.allEquipmentTypeCount),
  allEquipmentSubtypeCount: computed(
    () => equipmentStore.allEquipmentSubtypeCount
  ),
  allEquipmentCount: computed(() => equipmentStore.allEquipmentCount),
  equipment: computed(() => equipmentStore.equipment),
  unmountPagination: {
    type: null,
    subType: null,
    equipment: null
  },
  selectEntities: {
    typeId: null,
    subTypeId: null,
    itemId: null
  }
});

const emits = defineEmits<IBasePaginationTableNewEmits<ModelEquipment>>();

const clickItem = async (parametrs: ParametrsType): Promise<void> => {
  if (parametrs.type === PaginationTableTypes.type) {
    if (state.selectEntities.typeId === parametrs.id) {
      state.selectEntities.typeId = null;
    } else {
      state.selectEntities.typeId = parametrs.id;
    }
    state.selectEntities.itemId = null;
    state.selectEntities.subTypeId = null;
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    if (state.selectEntities.subTypeId === parametrs.id) {
      state.selectEntities.subTypeId = null;
    } else {
      state.selectEntities.subTypeId = parametrs.id;
    }

    state.selectEntities.itemId = null;
  }

  if (parametrs.type === PaginationTableTypes.item) {
    state.selectEntities.itemId = parametrs.id;
    if (state.equipment?.id !== parametrs.id && !!parametrs.id) {
      await equipmentStore.fetchOneEquipment(parametrs.id);
    }
    emits('unmount-set', state.equipment);
  }
};

const dblclickItem = async (id: number): Promise<void> => {
  state.selectEntities.itemId = id;
  setTimeout(() => (state.showModal = true), 300);
};

const clearEquipmentType = () => {
  equipmentStore.clearEquipmentType();
};
const clearEquipmentSubtype = () => {
  equipmentStore.clearEquipmentSubtype();
};
const clearEquipment = () => {
  equipmentStore.clearEquipment();
};

watch(
  [
    () => props.isSortedByAttention,
    () => props.isSortedByDate,
    () => props.isSortedByOwn
  ],
  () => {
    state.filterParams.isSortedByAttention = props.isSortedByAttention;
    state.filterParams.isSortedByDate = props.isSortedByDate;
    state.filterParams.isSortedByOwn = props.isSortedByOwn;
  }
);

watch(
  () => state.filterParams,
  () => {
    clearEquipmentType();
    clearEquipmentSubtype();
    clearEquipment();
    updateFunction.type(state.unmountPagination.type);
    updateFunction.subType(state.unmountPagination.subType);
    updateFunction.equipment(state.unmountPagination.equipment);
  },
  { deep: true }
);

const updateDataFetch = async (data, fn) =>
  await useFilterFetch(data, fn, state.filterParams);

const updateFunction = {
  type: type =>
    updateDataFetch(type, {
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentTypePagination(parametrs)
    }),
  subType: subType =>
    updateDataFetch(subType, {
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentSubtypePagination(parametrs)
    }),
  equipment: equipment =>
    updateDataFetch(equipment, {
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentPagination(parametrs)
    })
};

const paginationFunction = {
  type: data => {
    state.unmountPagination.type = data;
    updateFunction.type(state.unmountPagination.type);
  },
  subType: data => {
    state.unmountPagination.subType = data;
    updateFunction.subType(state.unmountPagination.subType);
  },
  equipment: data => {
    state.unmountPagination.equipment = data;
    state.unmountPagination.equipment.typeOperationId = props.tOperationId;

    updateFunction.equipment(state.unmountPagination.equipment);
  }
};
</script>

<style scoped>
.tables {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  justify-content: start;
  gap: 10px;
}

:deep(.base-pagination-table) {
  min-width: calc(100vw / 3 - 96px);
  --base-pagination-table-height: calc(100vh - 285px);
  padding: 12px;
  padding-right: 2px;
}
</style>
