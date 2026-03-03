<template>
  <YTable class="table-assembly-orders" :data-testid>
    <template #head>
      <YHeadTableRow
        class="table-assembly-orders__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="table-assembly-orders__th table-assembly-orders__th_number-order"
          :data-testid="`${dataTestid}-HeadRow-NumberOrder`"
        >
          № заказа
        </YTableTh>

        <YTableTh
          class="table-assembly-orders__th table-assembly-orders__th_urgency-date"
          :data-testid="`${dataTestid}-HeadRow-UrgencyDate`"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="table-assembly-orders__th table-assembly-orders__th_planned-shipment-date"
          :data-testid="`${dataTestid}-HeadRow-PlannedShipmentDate`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="table-assembly-orders__th table-assembly-orders__th_customer"
          :data-testid="`${dataTestid}-HeadRow-Customer`"
        >
          Заказчик
        </YTableTh>

        <YTableTh
          class="table-assembly-orders__th table-assembly-orders__th_quantity"
          :data-testid="`${dataTestid}-HeadRow-Quantity`"
        >
          Кол-во
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        class="table-assembly-orders__row table-assembly-orders__row_title"
        :data-testid="`${dataTestid}-ShipmentTitle`"
      >
        <YTableTd
          class="table-assembly-orders__td table-assembly-orders__td_title center"
          colspan="5"
          :data-testid="`${dataTestid}-ShipmentTitle-Title`"
        >
          Заказы покупателя
        </YTableTd>
      </YTableRow>

      <template v-if="shipemntOrders.length">
        <YTableRow
          v-for="item of shipemntOrders"
          :key="item.id"
          class="table-assembly-orders__row"
          :data-testid="`${dataTestid}-ShipmentRow${item.id}`"
          @click="handleClickShipment(item.id)"
        >
          <!-- № заказа -->
          <YTableTd
            class="table-assembly-orders__td"
            :data-testid="`${dataTestid}-ShipmentRow${item.id}-NumberOrder`"
          >
            {{ item.numberOrder }}
          </YTableTd>

          <!-- Дата по срочности -->
          <YTableTd
            class="table-assembly-orders__td"
            :data-testid="`${dataTestid}-ShipmentRow${item.id}-UrgencyDate`"
          >
            {{ item.dateUrgency }}
          </YTableTd>

          <!-- Дата плановой отгрузки -->
          <YTableTd
            class="table-assembly-orders__td"
            :data-testid="`${dataTestid}-ShipmentRow${item.id}-PlannedShipmentDate`"
          >
            {{ item.dateShipments }}
          </YTableTd>

          <!-- Заказчик -->
          <YTableTd
            class="table-assembly-orders__td"
            :data-testid="`${dataTestid}-ShipmentRow${item.id}-Customer`"
          >
            {{ item.companyName }}
          </YTableTd>

          <!-- Кол-во -->
          <YTableTd
            class="table-assembly-orders__td center"
            :data-testid="`${dataTestid}-ShipmentRow${item.id}-Quantity`"
          >
            {{ item.quantity }}
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow
        class="table-assembly-orders__row table-assembly-orders__row_total"
        :data-testid="`${dataTestid}-RowTotal`"
      >
        <YTableTd
          class="table-assembly-orders__td table-assembly-orders__td_total center"
          colspan="5"
          :data-testid="`${dataTestid}-ShipmentTotal-Total`"
        >
          Всего: {{ totalShipmentCount }}
        </YTableTd>
      </YTableRow>

      <YTableRow
        class="table-assembly-orders__row table-assembly-orders__row_title"
        :data-testid="`${dataTestid}-StorageTitle`"
      >
        <YTableTd
          class="table-assembly-orders__td table-assembly-orders__td_title center"
          colspan="5"
          :data-testid="`${dataTestid}-StorageTitle-Title`"
        >
          Заказы склада
        </YTableTd>
      </YTableRow>

      <template v-if="shipemntOrders.length">
        <YTableRow
          v-for="item of storageOrders"
          :key="item.id"
          class="table-assembly-orders__row"
          :data-testid="`${dataTestid}-StorageRow${item.id}`"
          @click="handleClickWorker(item.id)"
        >
          <!-- № заказа -->
          <YTableTd
            class="table-assembly-orders__td"
            colspan="1"
            :data-testid="`${dataTestid}-StorageRow${item.id}-NumberOrder`"
          >
            № {{ item.numberOrder }}
          </YTableTd>

          <!-- Дата по срочности -->
          <YTableTd
            class="table-assembly-orders__td center"
            :data-testid="`${dataTestid}-StorageRow${item.id}-UrgencyDate`"
            >-</YTableTd
          >

          <!-- Дата плановой отгрузки -->
          <YTableTd
            class="table-assembly-orders__td center"
            :data-testid="`${dataTestid}-StorageRow${item.id}-PlannedShipmentDate`"
            >-</YTableTd
          >

          <!-- Заказчик -->
          <YTableTd
            class="table-assembly-orders__td center"
            :data-testid="`${dataTestid}-StorageRow${item.id}-Customer`"
          >
            {{ 'Склад' }}
          </YTableTd>

          <!-- Кол-во -->
          <YTableTd
            class="table-assembly-orders__td center"
            :data-testid="`${dataTestid}-StorageRow${item.id}-Quantity`"
          >
            {{ item.remainingQuantity }}
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow
        class="table-assembly-orders__row table-assembly-orders__row_total"
        :data-testid="`${dataTestid}-StorageTotal`"
      >
        <YTableTd
          class="table-assembly-orders__td table-assembly-orders__td_total center"
          colspan="5"
          :data-testid="`${dataTestid}-StorageTotal-Total`"
        >
          Всего: {{ totalStorageCount }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalShipments
          :id-shipments="state.selectedId"
          :open="state.isShowShipmentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalWorker
          :open="state.isShowWorkerModal"
          :stock-order-id="state.selectedId"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ITableAssemblyOrdersProps } from '@/components/Assembly/interfaces/interfaces';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import { reactive } from 'vue';

defineOptions({
  name: 'TableAssemblyOrdes'
});

withDefaults(defineProps<ITableAssemblyOrdersProps>(), {
  dataTestid: 'TableAssemblyOrders'
});

const state = reactive<{
  isShowShipmentModal: boolean;
  isShowWorkerModal: boolean;
  selectedId: number | null;
}>({
  isShowShipmentModal: false,
  isShowWorkerModal: false,
  selectedId: null
});

const unmountCloseModal = (): void => {
  state.isShowShipmentModal = false;
  state.isShowWorkerModal = false;
  state.selectedId = null;
};

/**
 * Обрабатывает клик по строке заказа покупателя
 *
 * Открывает модальное окно заказа покупателя
 * @param id
 */
const handleClickShipment = (id: number): void => {
  state.isShowShipmentModal = true;
  state.selectedId = id;
};

/**
 * Обрабатывает клик по строке заказа склада
 *
 * Открывает модальное окно заказа склада
 * @param id
 */
const handleClickWorker = (id: number): void => {
  state.isShowWorkerModal = true;
  state.selectedId = id;
};
</script>

<style scoped>
.table-assembly-orders {
  color: var(--text-color);
}

th.table-assembly-orders__th {
  height: 66px;
  line-height: 100%;
}
.table-assembly-orders__th_number-order {
  width: 100px;
}

.table-assembly-orders__th_urgency-date,
.table-assembly-orders__th_planned-shipment-date {
  width: 90px;
}

.table-assembly-orders__th_customer {
  width: var(--table-assembly-orders-th-customer-width, 200px);
}

.table-assembly-orders__th_quantity {
  width: 70px;
}

:is(
    tr.table-assembly-orders__row_title,
    tr.table-assembly-orders__row_total
  ):hover {
  background-color: var(--white);
  cursor: auto;
}

.table-assembly-orders__td {
  --td-vertical-padding: 10.5px;
}
.table-assembly-orders__td_title,
.table-assembly-orders__td_total {
  color: var(--primary-color);
  font-weight: 700;
}
</style>
