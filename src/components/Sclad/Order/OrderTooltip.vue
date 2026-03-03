<template>
  <BaseTooltip
    class="order-suppliers-tooltip"
    :data-testid="`${props.dataTestid}`"
    :isTeleport="isHideTooltip"
  >
    <template #default="{ handleMouseLeave, handleMouseEnter }">
      <slot :handle-mouse-enter :handle-mouse-leave />
    </template>

    <template #hint>
      <table
        class="order-suppliers-tooltip__table tooltip-table"
        :class="{
          'order-suppliers-tooltip__table_delivery': type === 'dilivery'
        }"
        :data-testid="`${props.dataTestid}-Table`"
      >
        <thead
          class="order-suppliers-tooltip__head tooltip-table__head"
          :data-testid="`${props.dataTestid}-Table-Head`"
        >
          <tr
            class="order-suppliers-tooltip__head-row"
            :data-testid="`${props.dataTestid}-Table-Head-Row`"
          >
            <th
              v-if="type !== 'dilivery'"
              class="order-suppliers-tooltip__th tooltip-table__th"
            >
              Обозначение
            </th>

            <th
              class="order-suppliers-tooltip__th tooltip-table__th"
              :data-testid="`${props.dataTestid}-Table-Head-Row-ThName`"
            >
              Наименование
            </th>

            <th
              v-if="type === 'dilivery'"
              class="order-suppliers-tooltip__th tooltip-table__th"
            >
              ЕИ
            </th>

            <th
              v-if="type !== StockOrderType.metall"
              class="order-suppliers-tooltip__th order-suppliers-tooltip__th_type tooltip-table__th"
            >
              Тип
            </th>

            <th
              class="order-suppliers-tooltip__th order-suppliers-tooltip__th_count tooltip-table__th"
              :data-testid="`${props.dataTestid}-Table-Head-Row-ThCount`"
            >
              Кол-во
            </th>

            <th
              v-if="type === 'dilivery'"
              class="order-suppliers-tooltip__th tooltip-table__th"
              :data-testid="`${props.dataTestid}-Table-Head-Row-ThNote`"
            >
              Примечание
            </th>

            <th class="order-suppliers-tooltip__th tooltip-table__th">Сумма</th>
          </tr>
        </thead>

        <tbody
          class="order-suppliers-tooltip__body"
          :data-testid="`${props.dataTestid}-Table-Body`"
        >
          <tr
            v-for="(item, idx) in items"
            :key="idx"
            class="order-suppliers-tooltip__row tooltip-table__tr"
            :data-testid="`${props.dataTestid}-Row${idx}`"
          >
            <!-- Обозначение -->
            <td
              v-if="type !== 'dilivery'"
              class="order-suppliers-tooltip__td tooltip-table__td"
              :data-testid="`${props.dataTestid}-Tooltip${idx}-Row-Td`"
            >
              {{ item.designation || '-' }}
            </td>

            <!-- Наименование -->
            <td
              class="order-suppliers-tooltip__td tooltip-table__td"
              :data-testid="`${props.dataTestid}-Tooltip${idx}-Row-Td`"
            >
              {{ item.name || '-' }}
            </td>

            <!-- ЕИ -->
            <td
              v-if="type === 'dilivery'"
              class="order-suppliers-tooltip__td tooltip-table__td center"
              :data-testid="`${props.dataTestid}-Tooltip${idx}-Row-Td`"
            >
              {{ item.edShortName || 'шт' }}
            </td>

            <!-- Тип -->
            <td
              v-if="type !== StockOrderType.metall"
              class="order-suppliers-tooltip__td tooltip-table__td"
              :data-testid="`${props.dataTestid}-Tooltip${idx}-Row-Td`"
            >
              <div class="order-suppliers-tooltip__wrapper">
                <YBadges
                  class="order-suppliers-tooltip"
                  type="contrast-blue"
                  disabled
                  :text="item.typeLabel"
                />
              </div>
            </td>

            <!-- Кол-во -->
            <td
              class="order-suppliers-tooltip__td tooltip-table__td center"
              :data-testid="`${props.dataTestid}-Tooltip${idx}-Row-Td`"
            >
              {{ item.quantity || 0 }}
            </td>

            <!-- Примечение -->
            <td
              v-if="type === 'dilivery'"
              class="order-suppliers-tooltip__td tooltip-table__td"
              :data-testid="`${props.dataTestid}-Tooltip${idx}-Row-Td`"
            >
              {{ item.note || '-' }}
            </td>

            <!-- Сумма -->
            <td
              class="order-suppliers-tooltip__td tooltip-table__td center"
              :data-testid="`${props.dataTestid}-Tooltip${idx}-Row-Td`"
            >
              {{ item.sum }}
            </td>
          </tr>

          <tr
            class="order-suppliers-tooltip__row order-suppliers-tooltip__row_sum tooltip-table__tr"
            :data-testid="`${props.dataTestid}-TooltipTotalRow`"
          >
            <td
              class="order-suppliers-tooltip__td tooltip-table__td"
              :colspan="countColumns"
              :data-testid="`${props.dataTestid}-TooltipTotalRow-Td`"
            >
              Общая сумма:
              {{ totalSum }}
            </td>
          </tr>
        </tbody>
      </table>
    </template>
  </BaseTooltip>
</template>

<script setup lang="ts">
import {
  IOrderTooltip,
  TOrderTypeTooltip
} from '@/components/Sclad/Order/interface';
import BaseTooltip from '@/UI/Tooltip/BaseTooltip.vue';
import { IDataTestidProp } from '@/utils/types/types';
import { StockOrderType } from '@pksep/zod-shared';
import { computed } from 'vue';

defineOptions({
  name: 'OrderSuppliersTooltip'
});

const props = withDefaults(
  defineProps<
    {
      items: IOrderTooltip[];
      type: TOrderTypeTooltip;
    } & IDataTestidProp
  >(),
  {
    dataTestid: 'OrderTooltip'
  }
);

const isHideTooltip = computed(() =>
  Boolean(props.items && props.items.length)
);

const countColumns = computed(() => {
  switch (props.type) {
    case 'dilivery':
      return 6;

    case StockOrderType.ass:
      return 6;

    default:
      return 4;
  }
});

const totalSum = computed(() =>
  props.items.reduce((acc, item) => acc + item.sum, 0)
);
</script>

<style scoped>
.order-suppliers-tooltip__th_count {
  width: 80px;
}

.order-suppliers-tooltip__table {
  max-width: 800px;
}

.order-suppliers-tooltip__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.order-suppliers-tooltip__wrapper {
  width: 100%;
  display: flex;
  justify-content: center;
}

.order-suppliers-tooltip__th_type {
  width: 70px;
}

.order-suppliers-tooltip__table_delivery .order-suppliers-tooltip__th_type {
  width: 130px;
}

.order-suppliers-tooltip__row_sum {
  position: sticky;
  bottom: 0;
}

.order-suppliers-tooltip__row_sum .order-suppliers-tooltip__td {
  border-top: 0.5px solid var(--white);
}

.order-suppliers-tooltip__row:has(+ .order-suppliers-tooltip__row_sum)
  .order-suppliers-tooltip__td {
  border-bottom: none;
}
</style>
