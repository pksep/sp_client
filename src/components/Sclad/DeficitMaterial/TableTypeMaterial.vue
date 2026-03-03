<template>
  <div class="scroll-table table_material" :data-testid="props.dataTestid">
    <table style="width: 200px">
      <thead>
        <tr>
          <th data-testid="TableTypeMaterial-Category-Header">Категория</th>
        </tr>
      </thead>
      <tbody>
        <tr
          class="td-row"
          data-testid="TableTypeMaterial-Category-All"
          @click="e => instansMaterial(0, e.target)"
        >
          <td>Все</td>
        </tr>
        <tr
          class="td-row"
          data-testid="TableTypeMaterial-Category-Materials"
          @click="e => instansMaterial(InstansMaterial.parts, e.target)"
        >
          <td>Материалы</td>
        </tr>
        <tr
          class="td-row"
          data-testid="TableTypeMaterial-Category-Purchased"
          @click="e => instansMaterial(InstansMaterial.purchased, e.target)"
        >
          <td>Покупные детали</td>
        </tr>
        <tr
          class="td-row"
          data-testid="TableTypeMaterial-Category-Consumable"
          @click="e => instansMaterial(InstansMaterial.consumable, e.target)"
        >
          <td>Расходные материалы</td>
        </tr>
      </tbody>
    </table>
    <table style="width: 150px">
      <thead>
        <tr>
          <th data-testid="TableTypeMaterial-Type-Header">Тип</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="typ of state.allTypeMaterials"
          :key="typ"
          class="td-row"
          :data-testid="`TableTypeMaterial-Type-${typ.name}`"
          @click="e => clickMat(typ, 'type', e.target)"
        >
          <td>{{ typ.name }}</td>
        </tr>
      </tbody>
    </table>
    <table style="width: 150px">
      <thead>
        <tr>
          <th data-testid="TableTypeMaterial-Subtype-Header">Подтип</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="p_type of state.allSubTypeMaterial"
          :key="p_type"
          class="td-row"
          :data-testid="`TableTypeMaterial-Subtype-${p_type.id}`"
          @click="e => clickMat(p_type, undefined, e.target)"
        >
          <td>{{ p_type.name }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { eSelectSpan } from '@pksep/zod-shared';
import { useMaterialStore } from '@/stores/material';
import { reactive, onMounted, computed } from 'vue';
import { InstansMaterial } from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

const materialStore = useMaterialStore();

const props = defineProps<IDataTestidProp>();

const state = reactive({
  instansLet: 0,
  e_ptype_material: null,
  e_type_material: null,
  span: null,
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial)
});

const instansMaterial = (instans, span) => {
  state.span = eSelectSpan(state.span, span);
  if (state.instansLet == instans) return 0;

  materialStore.getInstansMaterial(instans);
  state.instansLet = instans;
};

const clickMat = (mat, type = 'podT', e) => {
  materialStore.filterByNameMaterial(mat);
  if (type == 'type') {
    if (mat.instance_type == InstansMaterial.parts) {
      materialStore.getInstansMaterial(InstansMaterial.parts);
      state.instansLet = InstansMaterial.parts;
    } else materialStore.filterMaterialBySubtype(mat.subtypeMaterial);
    state.e_type_material = eSelectSpan(state.e_type_material, e);
  } else state.e_ptype_material = eSelectSpan(state.e_ptype_material, e);
};

onMounted(async () => {
  materialStore.clearCascheMaterial();

  await materialStore.getAllTypeMaterial();
  await materialStore.getAllSubtypeMaterial();
});
</script>

<style scoped>
.table_material {
  height: 600px;
}
.table_material > table {
  height: fit-content;
}
.scroll-table {
  width: fit-content;
}
</style>
