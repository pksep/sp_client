<template>
  <YTable
    class="workers-for-izd-table"
    :data-testid="`${props.dataTestid}-Table`"
  >
    <template #head>
      <YHeadTableRow
        class="workers-for-izd-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_checkbox"
          :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox`"
        >
          <div
            class="workers-for-izd-table__wrapper"
            :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isTotalSelect"
              size="small"
              :data-testid="`${props.dataTestid}-Checkbox`"
              :disabled="isDisabledTotalSelect"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_number"
          :data-testid="`${props.dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_order-number"
          :data-testid="`${props.dataTestid}-HeadRow-OrderNumber`"
        >
          № заказа
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_date-order"
          :data-testid="`${props.dataTestid}-HeadRow-DateOrder`"
        >
          Дата заказа
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_count-made"
          :data-testid="`${props.dataTestid}-HeadRow-CountMade`"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_count-shipment"
          :data-testid="`${props.dataTestid}-HeadRow-CountShipment`"
        >
          Кол-во в задании
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(order, idx) in state.orders"
        :key="order.id"
        :data-testid="`${props.dataTestid}-Row-${order.id}`"
        @mousedown="handleChangeSelect(!order.isSelected, order)"
      >
        <!-- Чекбокс -->
        <YTableTd
          class="workers-for-izd-table__td"
          :data-testid="`${props.dataTestid}-Row-TdCheckbox-${order.id}`"
        >
          <div
            class="workers-for-izd-table__wrapper"
            :data-testid="`${props.dataTestid}-Row-TdCheckbox-Wrapper-${order.id}`"
          >
            <YCheckbox
              size="small"
              :data-testid="`${props.dataTestid}-Row-TdCheckbox-Wrapper-Checkbox-${order.id}`"
              :model-value="order.isSelected"
              @change="isSelect => handleChangeSelect(isSelect, order)"
              @mousedown.stop
            />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd
          class="workers-for-izd-table__td center"
          :data-testid="`${props.dataTestid}-Row-TdNumber-${order.id}`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <!-- № заказа -->
        <YTableTd
          class="workers-for-izd-table__td"
          :data-testid="`${props.dataTestid}-Row-TdOrder-${order.id}`"
        >
          {{ order.stockOrder.number_order }}
        </YTableTd>

        <!-- Дата заказа -->
        <YTableTd
          class="workers-for-izd-table__td center"
          :data-testid="`${props.dataTestid}-Row-TdDate-${order.id}`"
        >
          {{ getLocalDate(order.stockOrder.date_order, '-') }}
        </YTableTd>

        <!-- Заказано -->
        <YTableTd
          class="workers-for-izd-table__td center"
          :data-testid="`${props.dataTestid}-Row-TdCount-${order.id}`"
        >
          {{ order.countShipments - order.countCreate }}
        </YTableTd>

        <YTableTd
          class="workers-for-izd-table__td"
          :data-testid="`${props.dataTestid}-Row-TdShipment-${order.id}`"
        >
          <YInputNumber
            v-model="order.ordered"
            class="workers-for-izd-table__input minor"
            size="small"
            is-integer
            :data-testid="`${props.dataTestid}-Row-TdShipment-Input-${order.id}`"
            :min="1"
            @mousedown.stop
            @update:modelValue="value => unmountChange(order.id, value)"
          />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IWorkersForIzdTableEmits,
  IWorkersForIzdTableProps,
  IWorkersForIzdTableWithAction
} from '@/components/Sclad/WorkersForIzd/interface';
import { showMessage } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'WorkersForIzdTable'
});

const props = defineProps<IWorkersForIzdTableProps>();
const emit = defineEmits<IWorkersForIzdTableEmits>();

const selectedIds = computed(() =>
  state.orders.filter(order => order.isSelected).map(order => order.id)
);

const isDisabledTotalSelect = computed(() => state.orders.length === 0);

const state = reactive<{
  isTotalSelect: boolean;
  orders: IWorkersForIzdTableWithAction[];
}>({
  isTotalSelect: false,
  orders: []
});

const unmountSelect = (): void => emit('unmount-select', selectedIds.value);

const unmountChange = (id: number, value: string): void => {
  const newValue = Number(value);
  if (isNaN(newValue)) return showMessage('', 'Должно быть числом', 'w');

  emit('unmount-change', id, newValue);
};

watch(
  () => props.orders,
  () => {
    init();
  },
  {
    deep: true
  }
);

/**
 * Handles change of total select checkbox state
 * @param {boolean} isSelected - total select checkbox state
 */
const handleTotalSelect = (isSelected: boolean): void => {
  state.isTotalSelect = isSelected;

  state.orders = state.orders.map(order => ({
    ...order,
    isSelected
  }));

  unmountSelect();
};

/**
 * Change selected state of order and check if all orders are selected
 * @param {boolean} isSelected - selected state of order
 * @param {IWorkersForIzdTableWithAction} order - order data
 */
const handleChangeSelect = (
  isSelected: boolean,
  order: IWorkersForIzdTableWithAction
): void => {
  order.isSelected = isSelected;
  checkAndSetTotalSelect();
  unmountSelect();
};

/**
 * Checks if all orders are selected and sets the total select state.
 * If all orders are selected, sets total select state to true, otherwise to false.
 */
const checkAndSetTotalSelect = (): void => {
  let isSelected = state.orders.length === 0 ? false : true;

  if (isSelected) isSelected = state.orders.every(order => order.isSelected);

  state.isTotalSelect = isSelected;
};

/**
 * Initializes orders state with selected state based on selectedIds.
 * It iterates through props.orders and adds isSelected property to each order
 * based on whether order.id is present in selectedIds. After that, it calls
 * checkAndSetTotalSelect method to set total select state.
 */
const init = (): void => {
  const oldSelectedIds: number[] = JSON.parse(
    JSON.stringify(selectedIds.value)
  );

  state.orders = props.orders
    .map(order => ({
      ...order,
      isSelected: oldSelectedIds.includes(order.id)
    }))
    .sort((a, b) => {
      const aDate = a.stockOrder.date_order
        ? new Date(a.stockOrder.date_order).getTime()
        : Infinity;

      const bDate = b.stockOrder.date_order
        ? new Date(b.stockOrder.date_order).getTime()
        : Infinity;

      return aDate - bDate;
    });

  checkAndSetTotalSelect();
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.workers-for-izd-table {
}
th.workers-for-izd-table__th {
  line-height: 120%;
  height: 66px;
}

.workers-for-izd-table__wrapper {
  display: flex;
  justify-content: center;
}

.workers-for-izd-table__td {
}

.workers-for-izd-table__input {
  width: 100%;
}

.minor {
}
.workers-for-izd-table {
}
.workers-for-izd-table__head-row {
}

th.workers-for-izd-table__th {
  --th-horizontal-padding: 6px;
  line-height: 120%;
}

.workers-for-izd-table__th_checkbox {
  width: 50px;
}

.workers-for-izd-table__th_number {
  width: 45px;
}

.workers-for-izd-table__th_order-number {
  width: 190px;
}

.workers-for-izd-table__th_date-order {
  width: 100px;
}

.workers-for-izd-table__th_count-made {
  width: 150px;
}

.workers-for-izd-table__th_count-shipment {
  width: 125px;
}

.workers-for-izd-table__wrapper {
}

.workers-for-izd-table__td {
}

.workers-for-izd-table__input {
}
</style>
