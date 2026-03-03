<template>
  <div data-testid="DefMatPlanAss">
    <h3 data-testid="DefMatPlanAss-Title-DeficitMaterialsPlanAssembly">
      Дефицит материалов на план (сборка)
    </h3>
    <div
      data-testid="DefMatPlanAss-ShipmentList"
      style="margin-top: 20px; display: flex; gap: 10px"
    >
      <button
        data-testid="DefMatPlanAss-ShipmentList-ShipmentShow"
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        data-testid="DefMatPlanAss-ShipmentList-ShipmentClear"
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
      >
        Сбросить все фильтры
      </button>
    </div>
    <div
      class="table_block"
      data-testid="DefMatPlanAss-ShipmentList-TableBlock"
    >
      <div data-testid="DefMatPlanAss-ShipmentList-TableWrapper">
        <ShipmentList
          v-if="state.isShowShipments"
          ref="shipmentListRef"
          data-testid="DefMatPlanAss-ShipmentList-Table"
          :models-include="[IzdType.cbed, IzdType.product]"
          @unmount_clear="unmount_clear"
          @unmount_set="toSetOrders"
        />
      </div>

      <div class="scroll-table table_material" style="margin-left: 5px">
        <TableTypeMaterial
          data-testid="DefMatPlanAss-TableTypeMaterial-TypeMaterial"
        />
        <TableMaterial
          data-testid="DefMatPlanAss-TableMaterial-DefAss"
          :sortByWorkings="'ass'"
          :type_view="'def'"
        />
      </div>
    </div>
    <div class="btn-control">
      <button
        class="btn-small"
        data-testid="DefMatPlanAss-Button-ExportToExcel"
      >
        Выгрузка в Excel
      </button>
      <button class="btn-small" data-testid="DefMatPlanAss-Button-PrintReport">
        Печать отчета
      </button>
    </div>
  </div>
</template>
<script setup lang="ts">
import TableMaterial from '@/components/Sclad/DeficitMaterial/TableMaterial';
import TableTypeMaterial from '@/components/Sclad/DeficitMaterial/TableTypeMaterial';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import { useDeficitStore } from '@/stores/deficit';
import { useMaterialStore } from '@/stores/material';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { IzdType } from '@pksep/zod-shared';
import { reactive, ref } from 'vue';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const materialStore = useMaterialStore();
const deficitStore = useDeficitStore();
const toSetOrders = async shipments => {
  unmount_clear();
  if (!shipments) return false;
  await deficitStore.fetchMaterialToShipments({
    id: shipments.id,
    type: 'cbed'
  });
};
const state = reactive({
  isShowShipments: false
});
const shipmentListRef = ref(null);

const unmount_clear = () => {
  productStore.reverseMidlevareProduct();
  cbedStore.reverseMidlevareCbed();
  materialStore.unsetSortMaterial();
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await unmount_clear();
};
</script>

<style scoped>
.table_material {
  display: flex;
}

table {
  height: fit-content;
}
</style>
