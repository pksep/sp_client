<template>
  <BasePage id="issue-to-pull" data-testid="IssueToPull">
    <template #title> Склад: Задачи на отгрузку </template>
    <ShipmentsTableBlock
      ref="shipmentsTableBlockRef"
      data-testid="IssueToPull-ShipmentsTableBlock-ShippingTasks"
      :is-sclad="true"
      :is-show-kit-remnants="true"
      :is-show-plus="true"
      @unmount-select-shipment="unmountSelectShipment"
    />
    <div
      id="action-buttons"
      class="action-btns"
      data-testid="IssueToPull-ActionsButtons"
    >
      <YButton
        data-testid="IssueToPull-Button-Ship-Complit"
        size="small"
        type="primary"
        :disabled="!state.selectShipments?.id"
        @click="openShComplit"
      >
        Открыть отгрузки
      </YButton>

      <YButton
        v-if="state.hasAccess"
        data-testid="IssueToPull-Button-Ship"
        size="small"
        type="primary"
        :disabled="!state.selectShipments?.id"
        @click="openShipment"
      >
        Отгрузить
      </YButton>

      <YButton
        data-testid="IssueToPull-Button-Print"
        size="small"
        type="primary"
        @click="printPage"
      >
        <template v-slot:left-icon>
          <YIcon name="printer" :height="16" :width="16" />
        </template>
        Печать
      </YButton>
    </div>
    <Loader v-if="state.loader" data-testid="IssueToPull-Loader-Loading" />
    <ModalShComlit
      :data-testid="`IssueToPull-ShipmentDetails-ModalShComlit${state.selectShipments?.id}`"
      :open="state.showShipmentModal"
      :shipments-id="state.selectShipments?.id"
      @close="state.showShipmentModal = false"
    />
    <ModalShComplitList
      :data-testid="`IssueToPull-ShipmentDetails-ModalShComlitList${state.selectShipments?.id}`"
      :open="state.showShComplitModal"
      :shipment-id="state.selectShipments?.id"
      @close="state.showShComplitModal = false"
    />
  </BasePage>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import ModalShComplitList from '@/components/Sclad/ModalShComplitList.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import ShipmentsTableBlock from '@/components/IssueShipment/ShipmentsTableBlock.vue';
import { ModelShipments } from '@pksep/zod-shared';
import ModalShComlit from '@/components/Sclad/IssueToPull/ModalShComlit.vue';
import print from 'print-js';

const authStore = useAuthStore();
const state = reactive({
  loader: false,
  selectShipments: null,
  isPrint: false,
  showShipmentModal: false,
  showShComplitModal: false,
  hasAccess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'shippingTasks', true)
  ),
  shipmentComplit: computed(() => shipmentsTableBlockRef.value?.shipmentComplit)
});
const shipmentsTableBlockRef = ref(null);

const unmountSelectShipment = (shipment: ModelShipments): void => {
  state.selectShipments = shipment;
};

const printPage = () => {
  print({
    printable: 'issue-to-pull',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Склад: Задачи на отгрузку',
    font_size: '10pt',
    maxWidth: '100%',
    ignoreElements: ['action-buttons'],
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.8;
        }
      }
    `
  });
};

const openShComplit = () => {
  state.showShComplitModal = true;
};

const openShipment = () => {
  state.showShipmentModal = true;
};
</script>

<style scoped>
.komplect_p span {
  border-bottom: 1px solid #d3d3d3;
  border-left: 1px solid #d3d3d3;
}

.action-btns {
  display: flex;
  justify-content: end;
  gap: 10px;
  height: 60px;
  background-color: var(--white);
  padding: 10px;
  box-shadow: 0 0 22px 0 #00000008;
  border-radius: 10px;
  position: fixed;
  width: calc(100% - 265px);
  bottom: 15px;
}

:deep(.action-btns__btn svg) {
  display: flex;
}
</style>
