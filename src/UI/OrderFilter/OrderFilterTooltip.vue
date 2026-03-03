<template>
  <BaseTooltip
    ref="tooltip"
    data-testid="OrderFilterTooltip-Tooltip"
    :is-teleport="Boolean(product) && Boolean(buyer)"
  >
    <template #default="{ handleMouseEnter, handleMouseLeave }">
      <slot
        :handle-mouse-enter="handleMouseEnter"
        :handle-mouse-leave="handleMouseLeave"
      />
    </template>

    <template #hint>
      <table
        class="order-filter-tooltip table-yui-kit"
        data-testid="OrderFilterTooltip-Table"
      >
        <tbody
          class="order-filter-tooltip__body"
          data-testid="OrderFilterTooltip-TableBody"
        >
          <tr
            class="order-filter-tooltip__row order-filter-tooltip__row_header"
            data-testid="OrderFilterTooltip-TableRow-Header"
          >
            <th
              class="order-filter-tooltip__cell"
              data-testid="OrderFilterTooltip-TableHeaderCell-Product"
            >
              {{ $t('orderFilter.tooltip.table.headers.product') }}
            </th>

            <th
              class="order-filter-tooltip__cell"
              data-testid="OrderFilterTooltip-TableHeaderCell-Buyer"
            >
              {{ $t('orderFilter.tooltip.table.headers.buyer') }}
            </th>
          </tr>

          <tr
            class="order-filter-tooltip__row"
            data-testid="OrderFilterTooltip-TableRow"
          >
            <td
              class="order-filter-tooltip__cell"
              data-testid="OrderFilterTooltip-TableCell-Product"
            >
              {{ product }}
            </td>

            <td
              class="order-filter-tooltip__cell"
              data-testid="OrderFilterTooltip-TableCell-Buyer"
            >
              {{ buyer }}
            </td>
          </tr>
        </tbody>
      </table>
    </template>
  </BaseTooltip>
</template>

<script setup lang="ts">
import { IOrderFilterTooltipProps } from '@/UI/OrderFilter/interface';
import BaseTooltip from '@/UI/Tooltip/BaseTooltip.vue';
import { useTemplateRef } from 'vue';

defineOptions({
  name: 'OrderFilterTooltip'
});

defineProps<IOrderFilterTooltipProps>();

const tooltip = useTemplateRef<InstanceType<typeof BaseTooltip>>('tooltip');

defineExpose({
  handleMouseEnter: tooltip.value?.handleMouseEnter,
  handleMouseLeave: tooltip.value?.handleMouseLeave
});
</script>

<style scoped>
.order-filter-tooltip {
  background-color: var(--tooltip-background-color);
  color: var(--white);
  border: none;
  max-width: 420px;
}
.order-filter-tooltip__row {
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
  grid-template-columns: repeat(2, 1fr);
}
.order-filter-tooltip__row_header {
  font-weight: 700;
}

.order-filter-tooltip__cell {
  max-width: 400px;
  padding: 11.5px 8px;
  text-align: center;
  border: none;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.order-filter-tooltip__cell:last-child {
  border-left: 0.5px solid var(--white);
}

th.order-filter-tooltip__cell {
  background-color: #373d51;
}

th.order-filter-tooltip__cell:first-child {
  min-width: 100px;
  border-top-left-radius: 10px;
}

th.order-filter-tooltip__cell:last-child {
  border-top-right-radius: 10px;
}

.order-filter-tooltip_header .order-filter-tooltip__cell {
  padding: 13px 8px;
}

.order-tooltip-enter-active,
.order-tooltip-leave-active {
  transition: opacity 0.2s ease;
}
.order-tooltip-enter-from,
.order-tooltip-leave-to {
  opacity: 0;
}
.order-tooltip-enter-to,
.order-tooltip-leave-from {
  opacity: 1;
}
</style>
