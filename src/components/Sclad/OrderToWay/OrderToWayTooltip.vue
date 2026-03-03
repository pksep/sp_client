<template>
  <BaseTooltip
    ref="tooltip"
    class="order-to-way-tooltip"
    :is-teleport="Boolean(items.length)"
  >
    <template
      #default="{ handleMouseEnter, handleMouseLeave, handleMouseDown }"
    >
      <slot
        :handle-mouse-down="handleMouseDown"
        :handle-mouse-enter="handleMouseEnter"
        :handle-mouse-leave="handleMouseLeave"
      />
    </template>

    <template #hint>
      <table class="order-to-way-tooltip__table">
        <thead class="order-to-way-tooltip__head">
          <tr>
            <th
              class="order-to-way-tooltip__th order-to-way-tooltip__th_designation"
            >
              {{ $t('orderToWay.table.tooltip.table.headers.designation') }}
            </th>

            <th class="order-to-way-tooltip__th order-to-way-tooltip__th_name">
              {{ $t('orderToWay.table.tooltip.table.headers.name') }}
            </th>

            <th class="order-to-way-tooltip__th order-to-way-tooltip__th_count">
              {{ $t('orderToWay.table.tooltip.table.headers.count') }}
            </th>

            <th class="order-to-way-tooltip__th order-to-way-tooltip__th_note">
              {{ $t('orderToWay.table.tooltip.table.headers.note') }}
            </th>
          </tr>
        </thead>

        <tbody class="order-to-way-tooltip__body">
          <tr
            v-for="item in items"
            :key="item.id"
            class="order-to-way-tooltip__tr"
          >
            <!-- Обозначение -->
            <td class="order-to-way-tooltip__td">
              {{ item.designation }}
            </td>

            <!-- Наименование -->
            <td class="order-to-way-tooltip__td">
              {{ item.name }}
            </td>

            <!-- Кол-во -->
            <td
              class="order-to-way-tooltip__td order-to-way-tooltip__td_center"
            >
              {{ item.count_shipments }}
            </td>

            <!-- Примечание -->
            <td class="order-to-way-tooltip__td">
              {{ item.description || '-' }}
            </td>
          </tr>
        </tbody>
      </table>
    </template>
  </BaseTooltip>
</template>

<script setup lang="ts">
import { IOrderToWayTooltipProps } from '@/components/Sclad/OrderToWay/interface';
import BaseTooltip from '@/UI/Tooltip/BaseTooltip.vue';
import { useTemplateRef } from 'vue';

defineOptions({
  name: 'OrderToWayTooltip'
});

defineProps<IOrderToWayTooltipProps>();

const tooltip = useTemplateRef<InstanceType<typeof BaseTooltip>>('tooltip');

defineExpose({
  handleMouseEnter: tooltip.value?.handleMouseEnter,
  handleMouseLeave: tooltip.value?.handleMouseLeave
});
</script>

<style scoped>
table.order-to-way-tooltip__table {
  max-width: 800px;
  border: none;
  border-collapse: separate;
  border-spacing: 0;
  border-radius: 10px;
  overflow: hidden;
  color: var(--white);
  font-size: 14px;
}

.order-to-way-tooltip__head {
  position: sticky;
  top: 1;
  background-color: #373d51;
}

.order-to-way-tooltip__th,
.order-to-way-tooltip__td {
  hyphens: auto;
  border: none;
  border-left: 0.5px solid var(--white);
}

.order-to-way-tooltip__th:first-child,
.order-to-way-tooltip__td:first-child {
  border-left: none;
}

.order-to-way-tooltip__th,
.order-to-way-tooltip__td {
  padding: 8px 11.5px;
  height: 40px;
}

.order-to-way-tooltip__td {
  border-bottom: 0.5px solid var(--white);
}
.order-to-way-tooltip__tr:last-child .order-to-way-tooltip__td {
  border-bottom: none;
}
.order-to-way-tooltip__th {
  font-weight: 700;
}

.order-to-way-tooltip__body {
  background-color: var(--tooltip-background-color);
}

.order-to-way-tooltip__th_designation {
  min-width: 160px;
}

.order-to-way-tooltip__th_name {
  min-width: 217px;
}

.order-to-way-tooltip__th_count {
  width: 80px;
}

.order-to-way-tooltip__th_note {
  min-width: 130px;
}

.order-to-way-tooltip__td_center {
  text-align: center;
}
</style>
