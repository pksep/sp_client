<template>
  <Filter
    v-if="!props.noFilter"
    disable-sort-by-own
    :data-testid="`${props.dataTestid}-Filter`"
    @unmount="unmountFilterParams"
  />
  <div class="switch" :data-testid="`${props.dataTestid}-Switch-Wrapper`">
    <YSwitch
      class="switch__block"
      :data-testid="`${props.dataTestid}-Switch`"
      :defaultValue="switchDefaultValue"
      :items="state.materialCategory"
      @change="({ value }) => instansMaterial(value)"
    />
  </div>
  <div
    class="tables material-table-list"
    :data-testid="`${props.dataTestid}-Table-Wrapper`"
  >
    <PaginationTable
      :count="state.getMaterialTypesCount"
      :data-testid="`${props.dataTestid}-Table-Type`"
      :filter-params="state.filterParams"
      :instans="state.instansLet"
      :item-id="state.selectEntities.materialId"
      :items="state.allTypeMaterials"
      :sub-type-id="state.selectEntities.subTypeId"
      :title="
        state.instansLet != 0 && state.instansLet != 1
          ? 'Тип (Категория)'
          : 'Тип (Тип профиля заготовки)'
      "
      :type="PaginationTableTypes.type"
      :type-id="state.selectEntities.typeId"
      @change="change"
      @pagination-function="paginationFunction.type"
      @unmount-clear-items="clearTypeMaterial"
    />
    <PaginationTable
      :count="state.getSubtypeMaterialsCount"
      :data-testid="`${props.dataTestid}-Table-SubType`"
      :filter-params="state.filterParams"
      :instans="state.instansLet"
      :item-id="state.selectEntities.materialId"
      :items="state.allSubTypeMaterial"
      :sub-type-id="state.selectEntities.subTypeId"
      :title="
        state.instansLet != 0 && state.instansLet != 1
          ? 'Подтип (Материал)'
          : 'Подтип (Материал заготовки)'
      "
      :type="PaginationTableTypes.subtype"
      :type-id="state.selectEntities.typeId"
      @change="change"
      @pagination-function="paginationFunction.subType"
      @unmount-clear-items="clearSubtypeMaterial"
    />
    <PaginationTable
      title="Наименование (Марка / типоразмер)"
      :count="state.getAllMaterialsCount"
      :data-testid="`${props.dataTestid}-Table-Item`"
      :filter-params="state.filterParams"
      :instans="state.instansLet"
      :item-id="state.selectEntities.materialId"
      :items="state.getAllMaterials"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.item"
      :type-id="state.selectEntities.typeId"
      @change="change"
      @dbchange="dbChange"
      @pagination-function="paginationFunction.material"
      @unmount-clear-items="clearMaterial"
    />
    <ModalMaterialInformation
      :id="state.materialModalId"
      :data-testid="`${props.dataTestid}-Table-Modal${state.selectEntities.materialId}`"
      :open="state.showModal"
      @close="closeMaterialInformation"
    />
  </div>
</template>
<script setup lang="ts">
import { useMaterialStore } from '@/stores/material';
import { InstansMaterial } from '@pksep/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';
import Filter from '@/UI/Filter.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import PaginationTable from '@/UI/PaginationTableNew';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import { ParametrsType } from '@/UI/types/pagination-table';
import type {
  IMaterialTableListProps,
  IMaterialTableListEmits
} from '@/components/Materials/interfaces/interfaces';

const materialStore = useMaterialStore();

const props = withDefaults(defineProps<IMaterialTableListProps>(), {
  defaultInstans: 0,
  dataTestid: 'MaterialTableList',
  light: false,
  hiddenIds: () => []
});

const emits = defineEmits<IMaterialTableListEmits>();

const state = reactive({
  instansLet: props.defaultInstans,
  showModal: false,
  loader: false,
  material: null,
  itemFiles: null,
  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false
  },
  activated: false,
  materialCategory: [
    'Все',
    'Материалы для деталей',
    'Покупные детали',
    'Расходные материалы'
  ],
  unmountPagination: {
    type: null,
    subType: null,
    material: null
  },
  selectEntities: {
    typeId: null,
    subTypeId: null,
    materialId: null
  },
  selectTypeEntity: null,
  materialModalId: null,

  controller: new AbortController(),

  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getAllMaterials: computed(() =>
    materialStore.getAllMaterials.filter(
      item => !props.hiddenIds.includes(item.id)
    )
  ),
  getAllMaterialsCount: computed(() => materialStore.getMaterialCount),
  getMaterialTypesCount: computed(() => materialStore.getMaterialTypesCount),
  getSubtypeMaterialsCount: computed(
    () => materialStore.getSubtypeMaterialsCount
  )
});

const switchDefaultValue = computed(
  () => state.materialCategory[props.defaultInstans]
);

const unmountFilterParams = async filter => (state.filterParams = filter);

/**
 * Меняем инстанс и изменяем выбранный материал
 */
const instansMaterial = (instans: InstansMaterial) => {
  state.selectEntities.typeId = null;
  state.selectEntities.subTypeId = null;
  state.material = null;
  state.instansLet = state.materialCategory.indexOf(instans);
};

const clearSubtypeMaterial = () => {
  materialStore.clearSubtypeMaterial();
};

const clearMaterial = () => {
  materialStore.clearMaterial();
};

const clearTypeMaterial = () => {
  materialStore.clearTypeMaterial();
};

const updateDataFetch = async (data, fn) =>
  useFilterFetch(data, fn, state.filterParams, [
    'filterByAttention',
    'filterByTime',
    'filterByOwn'
  ]);

const updateFunction = {
  type: type => {
    updateDataFetch(type, {
      fetch: async parametrs =>
        await materialStore.fetchAllTypeMaterialPagination(parametrs)
    });
  },
  subType: subType =>
    updateDataFetch(subType, {
      fetch: async parametrs =>
        await materialStore.fetchAllSubtypeMaterialPagination(parametrs)
    }),
  material: material =>
    updateDataFetch(material, {
      fetch: async parametrs =>
        await materialStore.fetchGetAllMaterialsPagination(parametrs)
    })
};

watch(
  () => state.filterParams,
  () => {
    clearTypeMaterial();
    clearSubtypeMaterial();
    clearMaterial();
    for (const key of Object.keys(state.unmountPagination)) {
      if (updateFunction[key] !== undefined) {
        updateFunction[key](state.unmountPagination[key]);
      }
    }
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
  material: data => {
    state.unmountPagination.material = data;
    updateFunction.material(state.unmountPagination.material);
  }
};

/**
 * взаимодействуем с выбранным материалом при клике
 */

const change = async (parametrs: ParametrsType): Promise<void> => {
  emits('unmount-set', null, PaginationTableTypes.item);
  if (parametrs.type === PaginationTableTypes.type) {
    if (
      state.selectEntities.typeId === parametrs.id &&
      !state.selectEntities.subTypeId
    ) {
      state.selectEntities.typeId = null;
    } else {
      state.selectEntities.typeId = parametrs.id;
    }
    state.selectEntities.subTypeId = null;
    state.selectEntities.materialId = null;
    emits(
      'unmount-set',
      state.selectEntities.typeId,
      PaginationTableTypes.type
    );
  }
  if (parametrs.type === PaginationTableTypes.subtype) {
    if (
      state.selectEntities.subTypeId === parametrs.id &&
      !state.selectEntities.materialId
    ) {
      state.selectEntities.subTypeId = null;
    } else {
      state.selectEntities.subTypeId = parametrs.id;
    }
    state.selectEntities.materialId = null;
    emits(
      'unmount-set',
      state.selectEntities.subTypeId,
      PaginationTableTypes.subtype
    );
  }

  if (parametrs.type === PaginationTableTypes.item) {
    state.selectEntities.materialId = parametrs.id;
    if (parametrs.id && state.selectEntities?.materialId) {
      const materialData = await materialStore.fetchGetOneMaterial(
        {
          id: parametrs.id,
          light: props.light
        },
        {
          signal: state.controller.signal
        }
      );

      if (!materialData) {
        emits('unmount-set', null, PaginationTableTypes.item);
        return;
      }

      state.material = materialData;

      if (!props.light) {
        const includes = await materialStore.getIncludeForMaterial({
          id: materialData.id,
          includes: ['documents', 'detals', 'cbeds', 'products', 'companies']
        });

        if (includes) {
          state.material.documents = includes.documents;
          state.material.detals = includes.detals;
          state.material.cbeds = includes.cbeds;
          state.material.products = includes.products;
          state.material.providers = includes.providers;
        }
      }

      if (state.material?.documents && state.material.documents.length > 0) {
        state.itemFiles = state.material.documents;
      }
      emits('unmount-set', state.material, PaginationTableTypes.item);
    }
  }
};

const dbChange = (id: number): void => {
  state.materialModalId = id;
  if (state.materialModalId) {
    if (state.controller) state.controller.abort();
    state.showModal = true;
  }
};

const closeMaterialInformation = (): void => {
  state.showModal = false;
  state.selectEntities.materialId = null;
  state.controller = new AbortController();
};

onMounted(async () => {
  materialStore.clearCascheMaterial();
});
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
  --base-pagination-table-height: calc(100vh - 336px);
  padding: 12px;
  padding-right: 2px;
}
</style>
