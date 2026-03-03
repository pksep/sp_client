<template>
  <div data-testid="OstatkiMat-Div-Container">
    <h3 data-testid="OstatkiMat-Heading-Title">Остатки материалов на складе</h3>
    <div data-testid="OstatkiMat-Div-HeaderContainer">
      <div class="block header_block" data-testid="OstatkiMat-Div-HeaderBlock">
        <YCalendar
          data-testid="OstatkiMat-DatePicterRange-DatePicterRange"
          is-range
        />
      </div>
    </div>

    <div data-testid="OstatkiMat-Div-ContentContainer">
      <div
        class="scroll-table table_material"
        data-testid="OstatkiMat-ScrollTable-TableContainer"
        style="height: 100%"
      >
        <table
          data-testid="OstatkiMat-Table-CategoryTable"
          style="width: 200px"
        >
          <thead>
            <tr data-testid="OstatkiMat-Tr-TableHeader">
              <th data-testid="OstatkiMat-Th-Category">Категория</th>
            </tr>
          </thead>
          <tbody>
            <tr
              data-testid="OstatkiMat-Tr-CategoryRow-All"
              :class="`td-row + ${state.typeCategory == 'all' ? ' td-row-all' : ''}`"
              @click="setCategories('all')"
            >
              <td data-testid="OstatkiMat-Td-Category-All">Все</td>
            </tr>
            <tr
              data-testid="OstatkiMat-Tr-CategoryRow-Materials"
              :class="`td-row + ${state.typeCategory == 'mat' ? ' td-row-all' : ''}`"
              @click="setCategories('mat')"
            >
              <td data-testid="OstatkiMat-Td-Category-Materials">Материалы</td>
            </tr>
            <tr
              data-testid="OstatkiMat-Tr-CategoryRow-Tools"
              :class="`td-row + ${state.typeCategory == 'tools' ? ' td-row-all' : ''}`"
              @click="setCategories('tools')"
            >
              <td data-testid="OstatkiMat-Td-Category-Tools">Инструмент</td>
            </tr>
            <tr
              data-testid="OstatkiMat-Tr-CategoryRow-Equipment"
              :class="`td-row + ${state.typeCategory == 'eq' ? ' td-row-all' : ''}`"
              @click="setCategories('eq')"
            >
              <td data-testid="OstatkiMat-Td-Category-Equipment">Обдование</td>
            </tr>
            <tr
              data-testid="OstatkiMat-Tr-CategoryRow-Inventary"
              :class="`td-row + ${state.typeCategory == 'inventary' ? ' td-row-all' : ''}`"
              @click="setCategories('inventary')"
            >
              <td data-testid="OstatkiMat-Td-Category-Inventary">
                Техника и Инвенарь
              </td>
            </tr>
            <tr class="td-row" data-testid="OstatkiMat-Tr-CategoryRow-Waste">
              <td data-testid="OstatkiMat-Td-Category-Waste">Склад Отходов</td>
            </tr>
          </tbody>
        </table>
        <table data-testid="OstatkiMat-Table-TypeTable" style="width: 150px">
          <thead>
            <tr data-testid="OstatkiMat-Tr-TableHeader">
              <th data-testid="OstatkiMat-Th-Type">Тип</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="typ of state.allTypeMaterials"
              :key="typ"
              class="td-row"
              :data-testid="`OstatkiMat-TypeRow-Material${typ.id}`"
              @click="clickMat(typ, 'type')"
            >
              <td data-testid="OstatkiMat-Td-Type-Material">{{ typ.name }}</td>
            </tr>
            <tr
              v-for="typ of state.allEquipmentType"
              :key="typ"
              class="td-row"
              :data-testid="`OstatkiMat-Tr-TypeRow-Equipment${typ.id}`"
              @click="clickEq(typ, 'type')"
            >
              <td data-testid="OstatkiMat-Td-Type-Equipment">{{ typ.name }}</td>
            </tr>
            <tr
              v-for="typ of state.allTypeInstrument"
              :key="typ"
              class="td-row"
              :data-testid="`OstatkiMat-TypeRow-Tools${typ.id}`"
              @click="clickTools(typ, 'type')"
            >
              <td data-testid="OstatkiMat-Td-Type-Tools">{{ typ.name }}</td>
            </tr>
            <tr
              v-for="typ of state.getTypeInventary"
              :key="typ"
              class="td-row"
              :data-testid="`OstatkiMat-Tr-TypeRow-Inventary${typ.id}`"
              @click="clickInventary(typ, 'type')"
            >
              <td data-testid="OstatkiMat-Td-Type-Inventary">{{ typ.name }}</td>
            </tr>
          </tbody>
        </table>
        <table data-testid="OstatkiMat-Table-SubtypeTable" style="width: 150px">
          <thead>
            <tr data-testid="OstatkiMat-Tr-TableHeader">
              <th data-testid="OstatkiMat-Th-Subtype">Подтип</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="p_type of state.allSubTypeMaterial"
              :key="p_type.id"
              class="td-row"
              :data-testid="`OstatkiMat-Tr-SubtypeRow-Material${p_type.id}`"
              @click="clickMat(p_type, 'subtypeMaterial')"
            >
              <td data-testid="OstatkiMat-Td-Subtype-Material">
                {{ p_type.name }}
              </td>
            </tr>
            <tr
              v-for="p_type of state.allEquipmentSubtype"
              :key="p_type.id"
              class="td-row"
              :data-testid="`OstatkiMat-Tr-SubtypeRow-Equipment${p_type.id}`"
              @click="clickEq(p_type, 'podT')"
            >
              <td data-testid="OstatkiMat-Td-Subtype-Equipment">
                {{ p_type.name }}
              </td>
            </tr>
            <tr
              v-for="p_type of state.allSubtypeInstrument"
              :key="p_type"
              class="td-row"
              :data-testid="`OstatkiMat-Tr-SubtypeRow-Tools${p_type.id}`"
              @click="clickTools(p_type, 'podT')"
            >
              <td data-testid="OstatkiMat-Td-Subtype-Tools">
                {{ p_type.name }}
              </td>
            </tr>
            <tr
              v-for="p_type of state.getSubtypeInventary"
              :key="p_type"
              class="td-row"
              :data-testid="`OstatkiMat-Tr-SubtypeRow-Inventary${p_type.id}`"
              @click="clickInventary(p_type, 'podT')"
            >
              <td data-testid="OstatkiMat-Td-Subtype-Inventary">
                {{ p_type.name }}
              </td>
            </tr>
          </tbody>
        </table>

        <TableItems
          :key="state.typeCategory"
          data-testid="OstatkiMat-TableItems-TableItems"
          :items="state.selectItems"
          :typeCategory="state.typeCategory"
        />
        <h3
          v-if="!state.selectItems.length"
          data-testid="OstatkiMat-Heading-NoResults"
          style="margin-left: 10px"
        >
          Результаты отстутствуют
        </h3>
      </div>
    </div>
    <Loader
      v-if="state.loader"
      data-testid="OstatkiMat-Loader-LoadingIndicator"
    />
  </div>
</template>
<script setup lang="ts">
import TableItems from '@/components/Sclad/OstatkiMat/TableItems';
import { useMaterialStore } from '@/stores/material';
import { reactive, onMounted, computed, watch } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';
import { useInstrumentStore } from '@/stores/instrument';
import { useInventaryStore } from '@/stores/inventary';

const inventaryStore = useInventaryStore();
const instrumentStore = useInstrumentStore();
const equipmentStore = useEquipmentStore();
const materialStore = useMaterialStore();

const state = reactive({
  span: null,
  instansLet: 0,
  loader: false,

  material: null,
  span_material: null,

  selectItems: [],
  typeCategory: 'all',
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  allInstruments: computed(() => instrumentStore.allInstruments),
  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipmentSubtype: computed(() => equipmentStore.allEquipmentSubtype),
  allEquipment: computed(() => equipmentStore.allEquipment),
  getTypeInventary: computed(() => inventaryStore.getTypeInventary),
  getSubtypeInventary: computed(() => inventaryStore.getSubtypeInventary),
  getInventary: computed(() => inventaryStore.getInventary)
});

watch(
  () => state.typeCategory,
  async news => {
    state.loader = true;

    if (news == 'mat') await getOnlyMaterialDeficit();
    if (news == 'tools') await getOnlyInstrumentDeficit();
    if (news == 'eq') await getOnlyEquipmentDeficit();
    if (news == 'inventary') await getOnlyInventarytDeficit();

    state.loader = false;
  }
);

const clickMat = (mat, type) => {
  if (type == 'type') {
    state.material = mat;
    materialStore.setOneTypeMaterialMytation(mat);
    materialStore.filterByNameMaterialById(mat);
    if (
      mat.subtypeMaterials &&
      mat.subtypeMaterials.length &&
      state.instansLet != 1
    )
      materialStore.filterMaterialBySubtype(mat.subtypeMaterials);
    else materialStore.getAllSubtypeMaterial('1');
  }
  if (type == 'subtypeMaterial') materialStore.filterByNameMaterialById(mat);
};

const clickEq = (eq, type) => {
  if (type == 'type') equipmentStore.filterAllPTEquipment(eq);
  if (type == 'podT') equipmentStore.getOneEquipmentPType(eq.id);
};

const clickTools = (tools, type) => {
  if (type == 'type') instrumentStore.filterAllpInstrument(tools);
  if (type == 'podT') instrumentStore.getAllPTInstances(tools.id);
};

const clickInventary = (inventary, type) => {
  if (type == 'type')
    inventaryStore.filterNameInventaryByPT(inventary.inventary);
  if (type == 'podT')
    inventaryStore.filterNameInventaryByPT(inventary.inventary);
};

const setCategories = type => {
  state.typeCategory = type;
};

const getOnlyMaterialDeficit = async () => {
  clearAllState();

  await materialStore.getAllTypeMaterial();
  await materialStore.getAllSubtypeMaterial();
  await materialStore.fetchMaterialsNoLight();

  state.selectItems = state.getAllMaterials;
};

const getOnlyInstrumentDeficit = async () => {
  clearAllState();

  await instrumentStore.fetchAllInstruments();
  await instrumentStore.fetchAllInstrumentsType();
  await instrumentStore.fetchAllInstrumentsSubtype();

  state.selectItems = state.allInstruments;
};

const getOnlyEquipmentDeficit = async () => {
  clearAllState();

  await equipmentStore.fetchAllEquipment(true);
  await equipmentStore.getAllEquipmentPType();
  await equipmentStore.fetchAllEquipmentType();

  state.selectItems = state.allEquipment;
};

const getOnlyInventarytDeficit = async () => {
  clearAllState();

  await inventaryStore.fetchAllInventary();
  await inventaryStore.fetchAllPInventary();
  await inventaryStore.fetchAllNameInventary();

  state.selectItems = state.getInventary;
};

const clearAllState = () => {
  materialStore.clearCascheMaterial();
  instrumentStore.clearCascheInstrument();
  equipmentStore.clearCascheEquipment();
  inventaryStore.clearCacheInventary();

  state.selectItems = [];
};

onMounted(async () => {
  state.loader = true;

  clearAllState();

  state.typeCategory = 'mat';

  state.loader = false;
});
</script>

<style scoped>
.table_material {
  display: flex;
}
table {
  height: fit-content;
}
.span_td {
  display: flex;
  flex-direction: column;
}
.span_td > span {
  text-align: center;
}
.tooltiptext {
  display: flex;
  flex-direction: column;
}
.number_td {
  width: 10px;
}
</style>
