<template>
  <Filter
    v-if="!props.noFilter"
    disable-sort-by-own
    @unmount="unmountFilterParams"
  />
  <div class="switch">
    <YSwitch
      class="switch__block"
      :default-value="state.instruments[state.instanceType]"
      :items="state.instruments"
      @change="({ index }) => instansTools(index)"
    />
  </div>
  <div class="tables">
    <PaginationTable
      title="Тип (Инструмента или оснастки)"
      :count="state.allTypeInstrumentCount"
      :filter-params="state.filterParams"
      :instans="state.instanceType"
      :item-id="state.selectEntities.itemId"
      :items="state.allTypeInstrument"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.type"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @pagination-function="paginationFunction.type"
      @unmount-clear-items="clearTypeInstrument"
    />

    <PaginationTable
      title="Подтип"
      :count="state.allSubtypeInstrumentCount"
      :filter-params="state.filterParams"
      :instans="state.instanceType"
      :item-id="state.selectEntities.itemId"
      :items="state.allSubtypeInstrument"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.subtype"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @pagination-function="paginationFunction.subType"
      @unmount-clear-items="clearSubtypeInstrument"
    />

    <PaginationTable
      title="Наименование (Марка/Типоразмер)"
      :count="state.allInstrumentCount"
      :filter-params="state.filterParams"
      :instans="state.instanceType"
      :item-id="state.selectEntities.itemId"
      :items="state.allInstruments"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.item"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @dbchange="dbClickItem"
      @pagination-function="paginationFunction.instrument"
      @unmount-clear-items="clearInstrument"
    />
    <ModalInstrumentInformation
      :id="state.selectEntities.itemId"
      :open="state.showInstrument"
      @unmount-close="state.showInstrument = false"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import ModalInstrumentInformation from '@/components/Instrument/ModalInstrumentInformation.vue';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import Filter from '@/UI/Filter';
import PaginationTable from '@/UI/PaginationTableNew.vue';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import {
  IBasePaginationTableNewEmits,
  ParametrsType
} from '@/UI/types/pagination-table';
import { ITableInstrumentList } from '@/components/Instrument/interfaces/interfaces';
import { ModelInstrument } from '@pksep/zod-shared';

const instrumentStore = useInstrumentStore();

const props = withDefaults(defineProps<ITableInstrumentList>(), {
  instanceTypeIndex: 0,
  noFilter: false,
  hiddenIds: () => []
});

const emits = defineEmits<IBasePaginationTableNewEmits<ModelInstrument>>();

const state = reactive({
  showInstrument: false,
  instanceType: props.instanceTypeIndex,
  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false
  },
  instruments: ['Все', 'Инструмент', 'Оснастка', 'Мерительный инструмент'],
  unmountPagination: {
    type: null,
    subType: null,
    instrument: null
  },
  selectEntities: {
    typeId: null,
    subTypeId: null,
    itemId: null
  },
  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  allInstruments: computed(() =>
    instrumentStore.allInstruments.filter(
      item => !props.hiddenIds.includes(item.id)
    )
  ),
  allTypeInstrumentCount: computed(
    () => instrumentStore.allTypeInstrumentCount
  ),
  allSubtypeInstrumentCount: computed(
    () => instrumentStore.allSubtypeInstrumentCount
  ),
  allInstrumentCount: computed(() => instrumentStore.allInstrumentCount),
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument)
});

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
    if (state.getOneNameInstrument?.id !== parametrs.id && !!parametrs.id) {
      await instrumentStore.fetchOneNameInstrument(parametrs.id);
    }
    emits('unmount-set', state.getOneNameInstrument);
  }
};

const clearTypeInstrument = () => {
  instrumentStore.clearTypeInstrument();
};
const clearSubtypeInstrument = () => {
  instrumentStore.clearSubtypeInstrument();
};
const clearInstrument = () => {
  instrumentStore.clearInstrument();
};

const instansTools = index => (state.instanceType = index);

const unmountFilterParams = async filter => (state.filterParams = filter);

const updateDataFetch = async (data, fn) =>
  useFilterFetch(data, fn, state.filterParams);

const updateFunction = {
  type: type =>
    updateDataFetch(type, {
      fetch: async parametrs =>
        await instrumentStore.fetchAllTypeInstrumentPagination(parametrs)
    }),
  subType: subType =>
    updateDataFetch(subType, {
      fetch: async parametrs =>
        await instrumentStore.fetchAllSubtypeInstrumentPagination(parametrs)
    }),
  instrument: instrument =>
    updateDataFetch(instrument, {
      fetch: async parametrs =>
        await instrumentStore.fetchAllInstrumentPagination(parametrs)
    })
};

watch(
  () => state.filterParams,
  () => {
    clearTypeInstrument();
    clearSubtypeInstrument();
    clearInstrument();
    updateFunction.type(state.unmountPagination.type);
    updateFunction.subType(state.unmountPagination.subType);
    updateFunction.instrument(state.unmountPagination.instrument);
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
  instrument: data => {
    state.unmountPagination.instrument = data;
    updateFunction.instrument(state.unmountPagination.instrument);
  }
};

const dbClickItem = async (id: number): Promise<void> => {
  state.selectEntities.itemId = id;
  setTimeout(() => (state.showInstrument = true), 300);
};
</script>

<style scoped>
.switch {
  display: flex;
  margin-top: 15px;
  & .switch__block {
    gap: 6px;
  }
}

.tables {
  display: grid;
  margin-top: 15px;
  grid-template-columns: repeat(3, 1fr);
  justify-content: start;
  gap: 10px;
}

:deep(.base-pagination-table) {
  min-width: calc(100vw / 3 - 96px);
  --base-pagination-table-height: calc(100vh - 302px);
  padding: 12px;
  padding-right: 2px;
}
</style>
