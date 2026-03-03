<template>
  <OrderFilterTooltip
    ref="tooltip"
    data-testid="OrderFilterTooltip"
    :buyer="item.buyerName"
    :product="item.productName"
  >
    <template #default="{ handleMouseEnter, handleMouseLeave }">
      <YTableRow
        :key="item.id"
        class="order-filter-table-row"
        :data-testid="`OrderFilterTableRow-Row-${item.id}`"
        v-bind="$attrs"
        @click="handleSelect(item, !item.selected)"
        @mouseenter="handleMouseEnter"
        @mouseleave="handleMouseLeave"
      >
        <YTableTd
          class="order-filter-table-row__td order-filter-table-row__cell"
        >
          <div class="order-filter-table-row__cell-wrapper">
            <YCheckbox
              v-model="item.selected"
              class="order-filter-table-row__checkbox"
              size="small"
              :data-testid="`OrderFilterTableRow-Checkbox-${item.id}`"
              @change="(isSelected: boolean) => handleSelect(item, isSelected)"
              @click.stop
            />
          </div>
        </YTableTd>

        <YTableTd
          class="order-filter-table-row__td order-filter-table-row__td_link order-filter-table-row__cell"
          :data-testid="`OrderFilterTableRow-Name-${item.id}`"
          @click.stop="handleClick"
        >
          {{ item.name }}
        </YTableTd>

        <YTableTd
          class="order-filter-table-row__td order-filter-table-row__cell"
          :data-testid="`OrderFilterTableRow-UrgentDate-${item.id}`"
        >
          <template v-if="item.urgentDate">
            {{ item.urgentDate }}
          </template>

          <template v-else> - </template>
        </YTableTd>

        <YTableTd
          class="order-filter-table-row__td order-filter-table-row__cell"
          :data-testid="`OrderFilterTableRow-PlaneDate-${item.id}`"
        >
          {{ item.planeDate || '-' }}
        </YTableTd>
      </YTableRow>
    </template>
  </OrderFilterTooltip>
</template>

<script setup lang="ts">
import {
  IOrderFilterTableItemWithSelect,
  IOrderFilterTableRowEmit,
  IOrderFilterTableRowProps
} from '@/UI/OrderFilter/interface';
import OrderFilterTooltip from '@/UI/OrderFilter/OrderFilterTooltip.vue';
import { dateToFormat } from '@pksep/zod-shared';
import { computed } from 'vue';

defineOptions({
  name: 'OrderFilterRow',
  inheritAttrs: false
});

const item = computed<IOrderFilterTableItemWithSelect>(() => {
  const urgentDate = formatedDate(dateToFormat(props.item.urgentDate));
  const planeDate = formatedDate(dateToFormat(props.item.planeDate));

  return {
    ...props.item,
    planeDate,
    urgentDate
  };
});

const props = defineProps<IOrderFilterTableRowProps>();
const emit = defineEmits<IOrderFilterTableRowEmit>();

const handleSelect = (
  item: IOrderFilterTableItemWithSelect,
  isSelected: boolean
): void => emit('unmount-select', item, isSelected);

const formatedDate = (dateFormat: string): string => {
  let result = '';
  const urgentDateSplits = dateFormat.split('.');
  if (urgentDateSplits.length === 3) {
    const year = urgentDateSplits[2];
    if (year.length === 4) {
      urgentDateSplits[2] = year.slice(2, 4);
      result = urgentDateSplits.join('.');
    }
  }

  return result;
};

const handleClick = (id: number): void => {
  emit('unmount-click', id);
};
</script>

<style scoped>
.order-filter-table-row {
  transition: all 0.2s ease;
  cursor: pointer;
}
.order-filter-table-row:hover {
  background-color: var(--primary-pressed-light-color);
}

.order-filter-table-row__cell:first-child {
  min-width: 40px;
  width: 40px;
}

.order-filter-table-row__cell:nth-child(2) {
  width: 158px;
}
.order-filter-table-row__cell:nth-child(3) {
  width: 80px;
}
.order-filter-table-row__cell:nth-child(4) {
  width: 80px;
}

.order-filter-table-row__cell-wrapper {
  display: flex;
  justify-content: center;
}
.order-filter-table-row__td_link {
  color: var(--link-color, var(--link-color));
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 2px;
}
</style>
