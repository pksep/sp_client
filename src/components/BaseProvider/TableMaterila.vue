<template>
  <div class="main_content" data-testid="TableMaterila-MainContent-Container">
    <PaginationTable
      ref="typeMaterialRef"
      data-testid="TableMaterila-TypeMaterialPaginationTable-Component"
      :count="state.getMaterialTypesCount"
      :isTypeTable="true"
      :items="state.allTypeMaterials"
      :subTypeId="state.subTypeId"
      :title="'Тип'"
      :type="'material_type'"
      :typeId="state.typeId"
      :width="props.width"
      @clickItem="clickItem"
      @paginationfunction="unmount_pagination_fetch_material_type"
      @unmount_clear_items="clearTypeMaterial"
    />
    <PaginationTable
      ref="subtypeMaterialRef"
      data-testid="TableMaterila-SubtypeMaterialPaginationTable-Component"
      :count="state.getSubtypeMaterialsCount"
      :items="state.allSubTypeMaterial"
      :subTypeId="state.subTypeId"
      :title="'Подтип'"
      :type="'subtype_material'"
      :typeId="state.typeId"
      :width="props.width"
      @clickItem="clickItem"
      @paginationfunction="unmount_pagination_fetch_material_subtype"
      @unmount_clear_items="clearSubtypeMaterial"
    />

    <PaginationTable
      ref="materialRef"
      data-testid="TableMaterila-MaterialPaginationTable-Component"
      :count="state.getMaterialCount"
      :isMainTable="true"
      :items="state.getAllMaterials"
      :subTypeId="state.subTypeId"
      :title="'Наименование'"
      :type="'material'"
      :typeId="state.typeId"
      :width="props.width"
      @clickItem="clickItem"
      @paginationfunction="unmount_pagination_fetch_material"
      @unmount_clear_items="clearMaterial"
    />

    <Loader v-if="state.loader" data-testid="TableMaterila-Loader-Component" />
  </div>
</template>
<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import PaginationTable from '@/UI/PaginationTable';
import { useMaterialStore } from '@/stores/material';
import { ITableMaterilaProps } from '@/components/BaseProvider/interfaces/interfaces';
import { useInventaryStore } from '@/stores/inventary';

const materialStore = useMaterialStore();
const inventaryStore = useInventaryStore();
const props = withDefaults(defineProps<ITableMaterilaProps>(), {
  width: 350
});
const emit = defineEmits(['unmount']);

const state = reactive({
  loader: false,
  typeId: null,
  subTypeId: null,
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  getMaterialTypesCount: computed(() => materialStore.getMaterialTypesCount),
  getSubtypeMaterialsCount: computed(
    () => materialStore.getSubtypeMaterialsCount
  ),
  getOneInventary: computed(() => inventaryStore.getOneInventary),
  getMaterialCount: computed(() => materialStore.getMaterialCount)
});
const materialRef = ref(null);
const subtypeMaterialRef = ref(null);
const typeMaterialRef = ref(null);

const unmount_pagination_fetch_material = async data => {
  state.loader = true;
  await materialStore.fetchGetAllMaterialsProviderPagination(data);
  state.loader = false;
};

const unmount_pagination_fetch_material_type = async data => {
  state.loader = true;
  await materialStore.fetchGetAllMaterialsTypeProviderPagination(data);
  state.loader = false;
};

const unmount_pagination_fetch_material_subtype = async data => {
  state.loader = true;
  await materialStore.fetchGetAllMaterialsSubtypeProviderPagination(data);
  state.loader = false;
};

const clearAllFilters = async () => {
  state.typeId = null;
  state.subTypeId = null;
  materialRef.value.clearFilters();
  subtypeMaterialRef.value.clearFilters();
};

const clickItem = async (material, type) => {
  state.loader = true;

  if (type === 'material_type') {
    if (state.typeId === material.id) {
      state.typeId = null;
      state.subTypeId = null;
      materialRef.value.clearFilters();
      subtypeMaterialRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subTypeId = null;
    state.typeId = material.id;
  }

  if (type === 'subtype_material') {
    if (state.subTypeId === material.id) {
      state.subTypeId = null;
      materialRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subTypeId = material.id;
  }

  if (type === 'material') {
    if (state.getOneInventary?.id !== material.id)
      emit('unmount', material.providers);
    state.loader = false;
  }
  state.loader = false;
};

const clearTypeMaterial = () => {
  materialStore.clearTypeMaterial();
};
const clearSubtypeMaterial = () => {
  materialStore.clearSubtypeMaterial();
};
const clearMaterial = () => {
  materialStore.clearMaterial();
};
defineExpose({
  clearAllFilters
});
</script>

<style scoped>
.main_content {
  width: 1600px;
  display: flex;
  flex-direction: row;
}

.body_table {
  width: 1150px;
  display: flex;
  flex-direction: column;
}

.right_info_block {
  width: 450px;
}

.btn-control-tools-w {
  width: 1100px;
}
</style>
