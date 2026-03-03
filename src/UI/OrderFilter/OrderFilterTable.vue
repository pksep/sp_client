<template>
  <YTable
    v-bind="$attrs"
    ref="table"
    class="order-filter-table"
    :data-testid="`${props.dataTestid}-OrderFilterTable`"
    :is-show-vertical-scroll
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="order-filter-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="order-filter-table__th order-filter-table__cell"
          :data-testid="`${props.dataTestid}-Th-Reset`"
        >
          <div class="order-filter-table__cell-wrapper">
            <YTooltip
              position="top-right"
              :hint="$t('orderFilter.tooltip.resetLabel')"
              :is-can-show="disabledReset"
            >
              <YButton
                class="order-filter-table__button"
                type="minor"
                :data-testid="`${props.dataTestid}-Button-Reset`"
                :disabled="disabledReset"
                @click="handleResetSelected"
              >
                <YIcon
                  class="order-filter-table__icon"
                  name="reset"
                  :data-testid="`${props.dataTestid}-Icon-Reset`"
                  :height="20"
                  :width="20"
                />
              </YButton>
            </YTooltip>
          </div>
        </YTableTh>

        <YTableTh
          class="order-filter-table__th order-filter-table__cell"
          :data-testid="`${props.dataTestid}-Th-Order`"
        >
          <template v-if="props.typeEntity === OrderTypeEnum.buyer">
            {{ $t('orderFilter.table.headers.order') }}
          </template>

          <template v-else-if="props.typeEntity === OrderTypeEnum.sclad">
            {{ $t('orderFilter.table.headers.storage') }}
          </template>
        </YTableTh>

        <YTableTh
          class="order-filter-table__th order-filter-table__cell"
          :data-testid="`${props.dataTestid}-Th-UrgentDate`"
        >
          {{ $t('orderFilter.table.headers.urgentDate') }}
        </YTableTh>

        <YTableTh
          class="order-filter-table__th order-filter-table__cell"
          :data-testid="`${props.dataTestid}-Th-PlaneDate`"
        >
          {{ $t('orderFilter.table.headers.planeDate') }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="order-filter-table__search"
        show-history
        :data-testid="`${props.dataTestid}-Search`"
        :placeholder="$t('orderFilter.table.placeholder.search')"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-if="selectedItems.length"
        class="order-filter-table__row order-filter-table__row-selected"
        :data-testid="`${props.dataTestid}-Row-Selected`"
      >
        <YTableTd
          class="order-filter-table__td order-filter-table__td-selected order-filter-table__td_non-padding"
          colspan="4"
          :data-testid="`${props.dataTestid}-Td-Selected`"
        >
          <div class="order-filter-table__scroll-wrapper">
            <table
              class="order-filter-table__selected-table"
              :data-testid="`${props.dataTestid}-SelectedTable`"
            >
              <tbody class="order-filter-table__selected-tbody">
                <OrderFilterTableRow
                  v-for="item in selectedItems"
                  :key="item.id"
                  :data-testid="`${props.dataTestid}-Row-${item.id}`"
                  :item="item"
                  @unmount-click="unmountDblclick(item.id)"
                  @unmount-select="unmountSelect"
                />
              </tbody>
            </table>
          </div>
        </YTableTd>
      </YTableRow>

      <OrderFilterTableRow
        v-for="item in unSelecteItems"
        :key="item.id"
        :data-testid="`${props.dataTestid}-Row-${item.id}`"
        :item="item"
        @unmount-click="unmountDblclick(item.id)"
        @unmount-select="unmountSelect"
      />
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IOrderFilterTableEmit,
  IOrderFilterTableItem,
  IOrderFilterTableItemWithSelect,
  IOrderFilterTableProps
} from '@/UI/OrderFilter/interface';
import OrderFilterTableRow from '@/UI/OrderFilter/OrderFilterTableRow.vue';
import changeStyleProperties from '@/utils/changeStyleProperties';
import { OrderTypeEnum } from '@pksep/zod-shared';
import { TableNew } from '@pksep/yui';
import {
  computed,
  onMounted,
  onUnmounted,
  reactive,
  toRaw,
  useTemplateRef,
  watch
} from 'vue';

defineOptions({
  name: 'OrderFilterTable',
  inheritAttrs: false
});

const props = withDefaults(defineProps<IOrderFilterTableProps>(), {
  isShowVerticalScroll: false,
  typeEntity: OrderTypeEnum.buyer
});
const emit = defineEmits<IOrderFilterTableEmit>();

const tableRef = useTemplateRef<InstanceType<typeof TableNew>>('table');

const disabledReset = computed<boolean>(() => {
  if (state.selectedIds) {
    return state.selectedIds.length === 0;
  }
  return true;
});

const selectedItems = computed<IOrderFilterTableItemWithSelect[]>(() =>
  state.items.filter(item => item.selected)
);
const unSelecteItems = computed<IOrderFilterTableItemWithSelect[]>(() =>
  state.items.filter(item => !item.selected)
);

const state = reactive<{
  selectedIds: number[];
  items: IOrderFilterTableItemWithSelect[];
  searchString: string;
}>({
  selectedIds: props.selectedIds || [],
  items: [],
  searchString: ''
});

const unmountSearch = (value: string): void => {
  emit('unmount-search', value.trim());
};

const unmountSelect = (
  item: IOrderFilterTableItemWithSelect,
  isSelected: boolean
): void => {
  if (state.selectedIds) {
    if (isSelected) {
      if (props.isSingle) {
        state.selectedIds = [item.id];
      } else {
        state.selectedIds.push(item.id);

        state.selectedIds = Array.from(new Set(state.selectedIds));
      }
    } else {
      state.selectedIds = state.selectedIds.filter(id => id !== item.id);
    }
  } else {
    state.selectedIds = [item.id];
  }

  const cloned = structuredClone(toRaw(state.selectedIds));

  emit('unmount-select', cloned);
};

const handleResetSelected = (): void => {
  state.selectedIds = [];
  state.items.forEach(item => {
    item.selected = false;
  });
  emit('unmount-select', []);
};

const unmountDblclick = (id: number): void => {
  emit('unmount-click', id);
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

watch(
  () => props.items,
  newItems => {
    setItems(newItems);
  }
);

watch(
  () => props.selectedIds,
  newSelectedIds => {
    setSelectedIds(newSelectedIds);
  }
);

const setItems = (items: IOrderFilterTableItem[]): void => {
  state.items = items.map(item => ({
    ...item,
    selected: state.selectedIds.includes(item.id)
  }));
};

const setSelectedIds = (ids?: number[]): void => {
  state.selectedIds = ids || [];

  state.items = state.items.map(item => {
    item.selected = state.selectedIds.includes(item.id);

    return item;
  });
};

const setTheadHeight = (): void => {
  if (tableRef.value) {
    const thead = tableRef.value.theadRef;

    if (thead) {
      const height = thead.getBoundingClientRect().height;
      changeStyleProperties(
        {
          '--table-head-height': `${height}px`
        },
        tableRef.value.$el
      );
    }
  }
};

const setTableHieght = (): void => {
  requestAnimationFrame(() => {
    if (tableRef.value) {
      const table = tableRef.value.$el;
      const height = table.getBoundingClientRect().height;

      changeStyleProperties(
        {
          '--table-height': `${height}px`
        },
        table
      );
    }
  });
};

const resizeObserver = new ResizeObserver(() => {
  setTableHieght();
  setTheadHeight();
});

onMounted(() => {
  setSelectedIds(props.selectedIds);
  setItems(props.items);
  setTableHieght();
  setTheadHeight();

  window.addEventListener('resize', setTableHieght);

  if (tableRef.value) {
    resizeObserver.observe(tableRef.value.$el);
  }
});

onUnmounted(() => {
  window.removeEventListener('resize', setTableHieght);
});
</script>

<style scoped>
.order-filter-table {
  color: var(--text-color);
}

th.order-filter-table__th {
  line-height: 17px;
  --th-vertical-padding: 7.5px;
  --th-horizontal-padding: 7.5px;
}

.order-filter-table__cell:first-child {
  min-width: 40px;
  width: 40px;
}

.order-filter-table__cell:nth-child(2) {
  width: 158px;
}
.order-filter-table__cell:nth-child(3) {
  width: 80px;
}
.order-filter-table__cell:nth-child(4) {
  width: 80px;
}

.order-filter-table__search {
  width: 100%;
}

:deep(.order-filter-table__selected-table .order-filter-table-row:last-child) {
  border-bottom: none;
}
.order-filter-table__row-selected {
  position: sticky;
  top: var(--table-head-height, 120px);

  background-color: var(--white);
}

:deep(tr.order-filter-table__row-selected:hover) {
  background-color: var(--white);
}

.order-filter-table__td.order-filter-table__td_non-padding {
  --td-vertical-padding: 0px;
  --td-horizontal-padding: 0px;
}

.order-filter-table__td.order-filter-table__td_non-padding > * {
  --td-vertical-padding: 11.5px;
  --td-horizontal-padding: 8px;
}

.order-filter-table:has(.order-filter-table__row-selected)
  :deep(
    .table__body
      > .order-filter-table-row:nth-child(2)
      .order-filter-table-row__td
  ) {
  border-top: none;
}

.order-filter-table__cell-wrapper {
  display: flex;
  justify-content: center;
}

button.order-filter-table__button {
  padding: 5px 6px;
  min-height: auto;
}

.order-filter-table__selected-table {
  width: 100%;
  border: none;
  border-collapse: separate;
  border-spacing: 0;
}

.order-filter-table__scroll-wrapper {
  max-height: max(
    calc(
      (var(--table-height, 100%) - var(--table-head-height, 120px)) / 100 * 30
    ),
    80px
  );

  overflow: auto;
  border-bottom: 0.5px solid var(--border-color);
}

.order-filter-table__scroll-wrapper
  :deep(.order-filter-table-row:last-child .order-filter-table-row__td) {
  border-bottom: none;
}
.order-filter-table__scroll-wrapper::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Opera */
}
</style>
