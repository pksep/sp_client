<template>
  <YTable class="customer-order-table">
    <template #head>
      <YHeadTableRow class="customer-order-table__head-row">
        <YTableTh
          class="customer-order-table__th customer-order-table__th_number"
        >
          №
        </YTableTh>

        <YTableTh
          class="customer-order-table__th customer-order-table__th_choosed"
        >
          Выбранные заказы покупателя
        </YTableTh>

        <YTableTh
          class="customer-order-table__th customer-order-table__th_data-urgency"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="customer-order-table__th customer-order-table__th_data-shipment"
        >
          Дата плановой отгрузки
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(order, idx) in orders"
        :key="order.id"
        class="customer-order-table__row"
        @click="handleClickRow(order.id)"
      >
        <!-- № -->
        <YTableTd class="customer-order-table__td center">
          {{ idx + 1 }}
        </YTableTd>

        <!-- Выбранные заказы покупателя -->
        <YTableTd class="customer-order-table__td">
          {{ order.name }}
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd class="customer-order-table__td center">
          {{ order.dateUrgency }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd class="customer-order-table__td center">
          {{ order.dateShipment }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalShipments
          :id-shipments="state.selectedId"
          :open="state.isShowShipmentModal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import { IProductionTaskConsumerOrder } from '@/views/Production/ProductionTask/interfaces/production-task';
import { reactive } from 'vue';

defineOptions({
  name: 'CustomerOrderTable'
});

defineProps<{
  orders: IProductionTaskConsumerOrder[];
}>();

const state = reactive<{
  isShowShipmentModal: boolean;
  selectedId: number | null;
}>({
  isShowShipmentModal: false,
  selectedId: null
});

const unmountCloseModal = (): void => {
  state.isShowShipmentModal = false;
  state.selectedId = null;
};

const handleClickRow = (id: number): void => {
  state.isShowShipmentModal = true;
  state.selectedId = id;
};
</script>

<style scoped>
.customer-order-table {
  color: var(--text-color);
}
.customer-order-table__head-row {
}

th.customer-order-table__th {
  line-height: 100%;
  height: 66px;
}
.customer-order-table__th_number {
  width: 70px;
}

.customer-order-table__th_choosed {
  width: 272px;
}

.customer-order-table__th_data-urgency {
  width: 100px;
}

.customer-order-table__th_data-shipment {
  width: 120px;
}

.customer-order-table__row {
}

.customer-order-table__td {
}
</style>
