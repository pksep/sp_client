<template>
  <div style="margin-bottom: 15px">
    <YButton
      size="small"
      type="outline"
      :data-testid="`${props.dataTestid}-ButtonHistory`"
      @click="state.historyShow = true"
      >История изменений</YButton
    >
  </div>
  <MiniLoader v-if="state.loadingShipments" />
  <div
    v-else
    class="header-waybill"
    data-testid="ModalAddWaybill-WaybillDetails-WaybillHeader"
  >
    <div>
      <h3>Информация по {{ state.title }}</h3>

      <TableAssemblyOrders
        class="information__orders-table"
        :shipemnt-orders="state.shipments"
        :storage-orders="state.stockOrders"
        :total-shipment-count="state.shipmentsKolvo"
        :total-storage-count="state.allKolvo"
      />
    </div>

    <div data-testid="ModalAddWaybill-WaybillDetails-InfoBlock">
      <h3 data-testid="ModalAddWaybill-WaybillDetails-InfoHeading"></h3>

      <YTable
        data-testid="ModalAddWaybill-WaybillDetails-AssemblyTable"
        style="width: 515px; margin-bottom: 15px"
      >
        <template #colspan>
          <col style="width: 110px" />
          <col style="width: 170px" />
          <col style="width: 120px" />
          <col />
        </template>
        <template #head>
          <YHeadTableRow
            data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableHeaderRow"
            style="height: 66px"
          >
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-DesignationColumn"
            >
              Обозначение
            </YTableTh>
            <YTableTh data-testid="ModalAddWaybill-WaybillDetails-NameColumn">
              Наименование
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityColumn"
            >
              Необходимое кол-во по<br />заказу склада
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityColumn"
            >
              Уровень готовности к комплектации по ПЗ
            </YTableTh>
          </YHeadTableRow>
        </template>
        <template #body>
          <YTableRow
            v-if="state.izd"
            data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableRow"
          >
            <YTableTd
              data-testid="ModalAddWaybill-WaybillDetails-DesignationCell"
            >
              {{ state.izd?.designation || '-' }}
            </YTableTd>
            <!-- Обозначение -->
            <YTableTd
              class="link"
              data-testid="ModalAddWaybill-WaybillDetails-NameCell"
              @click="state.openEntityId = state.izd.id"
            >
              {{ state.izd?.name || '-' }}
              <DiscontinuedIcon v-if="state.izd?.discontinued" />
            </YTableTd>
            <!-- Наименование -->
            <YTableTd
              class="center"
              data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityCell"
            >
              {{ state.allKolvoLeftToDo || '-' }}
            </YTableTd>
            <!-- Необходимое кол-во -->
            <YTableTd
              class="center"
              data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"
            >
              <div class="center_block" style="gap: 10px">
                <YCircularProgress :percent="state.perecentCreated" />

                <div class="coming-table__percent">
                  {{ state.perecentCreated }}%
                </div>
              </div>
            </YTableTd>
            <!-- Скомплектовано -->
          </YTableRow>
        </template>
      </YTable>
    </div>

    <div
      class="main_img_container"
      data-testid="ModalAddWaybill-MainImgContainer"
    >
      <h3 data-testid="ModalAddWaybilld-Title">Медиа</h3>
      <MediaSlider
        data-testid="ModalAddWaybilld-MediaSlider"
        style="width: 411px"
        :data="state.izd?.documents || []"
      />
    </div>
  </div>

  <ModalCbed
    v-if="!!state.openEntityId && state.entityType === ActionEntityTypes.cbed"
    :id="state.openEntityId"
    data-testid="TableCbed-Modal"
    @unmount="state.openEntityId = null"
  />

  <ModalDetal
    v-if="!!state.openEntityId && state.entityType === ActionEntityTypes.detal"
    :id="state.openEntityId"
    data-testid="TableDetal-Modal"
    @unmount="state.openEntityId = null"
  />

  <ModalProduct
    v-if="
      !!state.openEntityId && state.entityType === ActionEntityTypes.product
    "
    :id="state.openEntityId"
    data-testid="TableProduct-Modal"
    @unmount="state.openEntityId = null"
  />

  <ModalShipments
    :data-testid="`ModalShipmentsToIzed-ModalShipments${state.showedModalShipmentId}`"
    :id-shipments="state.showedModalShipmentId"
    :open="!!state.showedModalShipmentId"
    @unmount-close="state.showedModalShipmentId = null"
  />

  <ModalWorker
    :data-testid="`ModalShipmentsToIzed-ModalWorker${state.showedScladOrderId}`"
    :open="!!state.showedScladOrderId"
    :stock-order-id="state.showedScladOrderId"
    @unmount-close="state.showedScladOrderId = null"
  />

  <ModalHistoryAction
    v-if="!!state.entityType"
    :data-testid="`${props.dataTestid}-ModalHistoryAction`"
    :entity-id="state.izd?.id"
    :name="state.historyActionName"
    :open="state.historyShow"
    :type="state.entityType"
    @close="state.historyShow = false"
  />
</template>
<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { IComplectationTableProps } from '@/components/Assembly/interfaces/interfaces';
import { ActionEntityTypes, returnKolvoCreateWorking } from '@pksep/zod-shared';
import { random } from 'lodash';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import { useTechProcess } from '@/stores/techprocess';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import { useMetalworkingStore } from '@/stores/metaloworking';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import MiniLoader from '@/UI/MiniLoader.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { useProductionTaskStore } from '@/stores/production-task';
import useAssemblyOrders from '@/components/Assembly/extenstions/use-assembly-orders';
import TableAssemblyOrders from '@/components/Assembly/TableAssemblyOrders.vue';

const techProcessStore = useTechProcess();
const metalworkingStore = useMetalworkingStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const productionTaskStore = useProductionTaskStore();
const { getShipmentOrder, getStorageOrder } = useAssemblyOrders();

const props = withDefaults(defineProps<IComplectationTableProps>(), {
  dataTestid: 'ComplectationTable-Container-Root'
});

const state = reactive({
  ass: props.entity,
  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  assembleId: null,
  metalloworkingId: null,
  komplect: [],
  entityId: null,
  entityType: null,
  openPopover: {},
  izd: null,
  openEntityId: null,
  shipmentsKolvo: 0,
  allKolvo: 0,
  allKolvoLeftToDo: 0,
  title: '',
  shipments: [],
  stockOrders: [],
  showedModalShipmentId: null,
  showedScladOrderId: null,
  loadingShipments: true,
  historyShow: false,
  finishedOperationCount: 0,
  perecentCreated: 0,
  operationsLength: 1,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: getTypeObject(state.entityType)
    }
  ])
});

const getTypeObject = (is: string): string => {
  switch (is) {
    case ActionEntityTypes.product:
      return 'Продукт';
    case ActionEntityTypes.cbed:
      return 'Сборочная единица';
    case ActionEntityTypes.detal:
      return 'Деталь';
  }
};

onMounted(async () => {
  if (!props.entity) return;
  let result;

  if (props.techProcessId) {
    const techprocess = await techProcessStore.fetchTechProcess(
      props.techProcessId
    );
    if (techprocess.cbed) {
      state.entityType = ActionEntityTypes.cbed;
      state.izd = techprocess.cbed;
      state.title = 'сборочной единице';
    } else if (techprocess.product) {
      state.entityType = ActionEntityTypes.product;
      state.izd = techprocess.product;
      state.title = 'изделию';
    } else if (techprocess.detal) {
      state.entityType = ActionEntityTypes.detal;
      state.izd = techprocess.detal;
      state.title = 'детали';
    }

    state.operationsLength = techprocess.operations.length || 1;
    state.finishedOperationCount = techprocess.operations.reduce(
      (sum, operation) => sum + returnKolvoCreateWorking(operation.marks),
      0
    );
  }

  switch (props.entityType) {
    case ActionEntityTypes.detal:
      state.ass = await metalworkingStore.fetchMetaloworkingById(
        props.entity.id
      );
      result = await detalStore.fetchGetShipmentsAndOrders(props.entity?.id);
      break;
    case ActionEntityTypes.product:
      result = await productStore.fetchIncludesProduct({
        id: props.entity?.id,
        includes: ['shipments', 'stock_orders_items']
      });
      break;
    case ActionEntityTypes.cbed:
      result = await cbedStore.fetchIncludesCbed({
        id: props.entity?.id,
        includes: ['shipments', 'stock_orders_items']
      });
      break;
  }

  if (result) {
    state.shipments = result.shipments.map(getShipmentOrder) || [];
    state.stockOrders = result.stock_orders_items.map(getStorageOrder) || [];

    state.shipmentsKolvo = result.shipments.reduce(
      (sum, shipment) => sum + shipment.kol,
      0
    );
    state.allKolvo = result.stock_orders_items.reduce(
      (sum, stockOrders) =>
        sum + stockOrders.count_shipments - stockOrders.count_create,
      0
    );

    const perecentCreated = Number(
      await productionTaskStore.fetchCalculatePercentByProductionTask({
        id: props.entity?.id,
        productionType: props.entityType as any
      })
    );
    state.perecentCreated = perecentCreated >= 100 ? 100 : perecentCreated;
  }

  state.allKolvoLeftToDo = state.allKolvo - (state.ass?.kolvo_create || 0);
  state.loadingShipments = false;
});
</script>
<style scoped>
h3 {
  margin: 0 0 15px 0;
}

.table-th {
  line-height: 18px !important;
}

.table-label {
  height: 50px;
  background-color: var(--white) !important;
  color: var(--primary-color);
  font-size: 16px !important;
}

:deep(.accordion__summary h3) {
  color: var(--text-color) !important;
  font-weight: 400 !important;
}

.header-waybill {
  display: flex;
  gap: 15px;
}

h3 {
  font-size: 18px;
  margin: 0 0 15px;
  height: 21px;
}

.th-blue {
  height: 40px;
  color: var(--primary-color);
  background-color: var(--white) !important;
}

.table-td {
  word-break: break-word;
}

.information__orders-table {
  width: 520px;
  --table-assembly-orders-th-customer-width: 168px;
}
</style>
