<template>
  <Filter
    v-if="props.isFilter"
    disable-sort-by-own
    @unmount="unmountFilterParams"
  />
  <div class="tables">
    <PaginationTable
      title="Тип"
      :count="state.getTypeInventaryCount"
      :filter-params="state.filterParams"
      :item-id="state.selectEntities.itemId"
      :items="state.getTypeInventary"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.type"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @pagination-function="paginationFunction.type"
      @unmount-clear-items="clearInventaryType"
    />
    <PaginationTable
      title="Подтип"
      :count="state.getSubtypeInventaryCount"
      :filter-params="state.filterParams"
      :item-id="state.selectEntities.itemId"
      :items="state.getSubtypeInventary"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.subtype"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @pagination-function="paginationFunction.subType"
      @unmount-clear-items="clearInventarySubtype"
    />
    <PaginationTable
      title="Наименование (Марка/Типоразмер)"
      :count="state.getInventaryCount"
      :filter-params="state.filterParams"
      :item-id="state.selectEntities.itemId"
      :items="state.getInventary"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.item"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @dbchange="dblClickItem"
      @pagination-function="paginationFunction.inventary"
      @unmount-clear-items="clearInventary"
    />
    <ModalInformation
      :id="state.getOneInventary?.id"
      :open="state.showModal"
      @unmount-close="unmountCloseModal"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive, watch, onMounted } from 'vue';
import PaginationTable from '@/UI/PaginationTableNew.vue';
import ModalInformation from '@/components/Inventary/ModalInformation.vue';
import { useInventaryStore } from '@/stores/inventary';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import Filter from '@/UI/Filter.vue';
import { ParametrsType } from '@/UI/types/pagination-table';
import { IInventaryTableListProps } from '@/components/Inventary/interfaces/interfaces';
import { IBasePaginationTableNewEmits } from '@/UI/types/pagination-table';
import { ModelInventary } from '@pksep/zod-shared';

const inventaryStore = useInventaryStore();

const props = withDefaults(defineProps<IInventaryTableListProps>(), {
  hiddenIds: () => [],
  isFilter: true
});
const emits = defineEmits<IBasePaginationTableNewEmits<ModelInventary>>();

const state = reactive({
  showModal: false,
  keyWhenModalGenerateFileOpen: random(1, 999),
  getTypeInventary: computed(() => inventaryStore.getTypeInventary),
  getSubtypeInventary: computed(() => inventaryStore.getSubtypeInventary),
  getInventary: computed(() =>
    inventaryStore.getInventary.filter(
      item => !props.hiddenIds.includes(item.id)
    )
  ),
  getTypeInventaryCount: computed(() => inventaryStore.getTypeInventaryCount),
  getSubtypeInventaryCount: computed(
    () => inventaryStore.getSubtypeInventaryCount
  ),
  getInventaryCount: computed(() => inventaryStore.getInventaryCount),
  getOneInventary: computed(() => inventaryStore.getOneInventary),
  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false
  },
  unmountPagination: {
    type: null,
    subType: null,
    inventary: null
  },
  selectEntities: {
    typeId: null,
    subTypeId: null,
    itemId: null
  }
});

const unmountCloseModal = (): void => {
  state.showModal = false;
};

const clickItem = async (parametrs: ParametrsType): Promise<void> => {
  if (parametrs.type === PaginationTableTypes.type) {
    state.selectEntities.itemId = null;
    state.selectEntities.subTypeId = null;

    state.selectEntities.typeId =
      state.selectEntities.typeId === parametrs.id ? null : parametrs.id;
  }
  if (parametrs.type === PaginationTableTypes.subtype) {
    state.selectEntities.itemId = null;

    state.selectEntities.subTypeId =
      state.selectEntities.subTypeId === parametrs.id ? null : parametrs.id;
  }

  if (parametrs.type === PaginationTableTypes.item) {
    state.selectEntities.itemId = parametrs.id;
    if (state.getOneInventary?.id !== parametrs.id && !!parametrs.id)
      await inventaryStore.fetchOneInventary(parametrs.id);
    emits('unmount-set', state.getOneInventary);
  }
};

const dblClickItem = async (id: number): Promise<void> => {
  state.selectEntities.itemId = id;
  setTimeout(() => (state.showModal = true), 300);
};

const clearInventaryType = () => {
  inventaryStore.clearInventaryType();
};
const clearInventarySubtype = () => {
  inventaryStore.clearInventarySubtype();
};
const clearInventary = () => {
  inventaryStore.clearInventary();
};

const updateDataFetch = async (data, fn) =>
  useFilterFetch(data, fn, state.filterParams);

const unmountFilterParams = async filter => (state.filterParams = filter);

const updateFunction = {
  type: type =>
    updateDataFetch(type, {
      fetch: async parametrs =>
        await inventaryStore.fetchInventaryTypePagination(parametrs)
    }),
  subType: subType =>
    updateDataFetch(subType, {
      fetch: async parametrs =>
        await inventaryStore.fetchInventarySubypePagination(parametrs)
    }),
  inventary: inventary =>
    updateDataFetch(inventary, {
      fetch: async parametrs =>
        await inventaryStore.fetchInventaryPagination(parametrs)
    })
};

watch(
  () => state.filterParams,
  () => {
    clearInventaryType();
    clearInventarySubtype();
    clearInventary();
    updateFunction.type(state.unmountPagination.type);
    updateFunction.subType(state.unmountPagination.subType);
    updateFunction.inventary(state.unmountPagination.inventary);
  },
  { deep: true }
);

const paginationFunction = {
  type: data => {
    state.unmountPagination.type = data;
    updateFunction.type(state.unmountPagination.type);
  },
  subType: data => {
    state.unmountPagination.subType = data;
    updateFunction.subType(state.unmountPagination.subType);
  },
  inventary: data => {
    state.unmountPagination.inventary = data;
    updateFunction.inventary(state.unmountPagination.inventary);
  }
};

onMounted(async () => {
  inventaryStore.clearCacheInventary();
});
</script>

<style scoped>
.tables {
  display: grid;
  margin-top: 15px;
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
