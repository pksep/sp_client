<template>
  <BasePage class="deficit-cbed" data-testid="DeficitCbed">
    <template #title>
      {{ $tt('sclad.assemblies') }}
    </template>
    <template #default>
      <div
        class="deficit-cbed__with-filters"
        data-testid="DeficitCbed-Filters-Wrapper"
      >
        <OrderFilter
          class="deficit-cbed__order-filter"
          data-testid="DeficitCbed-Filters-OrderFilter"
          :selected-ids="staticOrderIds"
          :subtype-entity="[IzdType.cbed]"
          :type-entity="stateTable.typeEntity"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="unmountChangeTypeOrderFilter"
        />
        <div class="deficit-cbed__filters" data-testid="DeficitCbed-Filters">
          <YFilterTag
            data-testid="DeficitCbed-Filters-Status"
            title="Статус: "
            :multiply="false"
            :options="stateTable.optionsWorking"
            :selected-values="[stateTable.statusWorking]"
            @change="unmountChangeStatusWorking"
          />
          <YFilterTag
            data-testid="DeficitCbed-Filters-Deficits"
            title="Дефициты: "
            :multiply="false"
            :options="stateTable.optionsDeficit"
            :selected-values="[stateTable.statusDeficit]"
            @change="unmountChangeStatusDeficit"
          />
        </div>
        <section
          class="deficit-cbed__section"
          data-testid="DeficitCbed-Section"
        >
          <DeficitCbedTable
            ref="deficitTable"
            class="deficit-cbed__table"
            data-testid="DeficitCbed-Section-Table"
            :items="stateTable.items"
            :search-value="stateTable.searchValue"
            @unmount-change-stock-order-item="unmountChangeStockOrderItem"
            @unmount-delete-stock-order="unmountDeleteStockOrder"
            @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
            @unmount-paginate="unmountPaginate"
            @unmount-scroll="callPagination"
            @unmount-search="unmountSearch"
            @unmount-select="unmountSelectCbeds"
          />
        </section>

        <YButton
          class="deficit-cbed__start-button"
          data-testid="DeficitCbed-StartButton"
          size="small"
          :disabled="isDisabledPutIntoProductin"
          @click="handlePutIntoProduction"
        >
          Запустить в производство
        </YButton>
      </div>

      <ModalStartProduction
        :acess="hasAccess"
        :data-testid="`DeficitCbed-StartProductionModal`"
        :open="state.isShowStartModal"
        :parametrs="state.parametrs"
        @unmount-close="unmountCloseModal"
        @unmount-save="unmountStartProduction"
      />
      <Loader v-if="state.loader" data-testid="DeficitCbed-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import {
  enumDeficit,
  IzdType,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import {
  computed,
  onBeforeUnmount,
  onMounted,
  reactive,
  useTemplateRef
} from 'vue';

import BasePage from '@/components/BasePage/BasePage.vue';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction.vue';
import { useAuthStore } from '@/stores/auth';
import { useCbedStore } from '@/stores/cbed';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import DeficitCbedTable from '@/components/Sclad/DeficitCbed/DeficitCbedTable.vue';
import useDeficitCbedTable from '@/components/Sclad/DeficitCbed/extension/use-deficit-cbed-table';
import { IDeficitCbedTableItem } from '@/components/Sclad/DeficitCbed/interface/interface';

const cbedStore = useCbedStore();
const authStore = useAuthStore();

const props = defineProps<{
  q?: string;
  statusWorking?: statusWorkingsDeficit;
  statusDeficit?: enumDeficit;
  ordersIds?: string | string[];
  orderType?: OrderTypeEnum;
}>();

const {
  fetchCbedDeficit,
  state: stateTable,
  staticOrderIds,
  unmountSearch,
  unmountPaginate,
  callPagination,
  changeMyQuantity,
  clearPagination,
  unmountChangeStockOrderItem,
  unmountDeleteStockOrder,
  unmountDeleteStockOrderItem,
  unmountChangeStatusDeficit,
  unmountChangeStatusWorking,
  unmountChangeTypeOrderFilter,
  unmountSelectOrderFilter
} = useDeficitCbedTable({
  filters: {
    searchValue: props.q,
    statusWorking: props.statusWorking,
    statusDeficit: props.statusDeficit,
    ordersIds: props.ordersIds
      ? Array.isArray(props.ordersIds)
        ? props.ordersIds.map(order => Number(order))
        : [Number(props.ordersIds)]
      : undefined,
    orderType: props.orderType
  },
  decorators: {
    fetch: calle => {
      return async (...args) => {
        try {
          state.loader = true;
          const res = await calle(...args);
          return res;
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const state = reactive<{
  parametrs: {
    izd: any;
    type: IzdType;
  };
  selectedCbeds: IDeficitCbedTableItem[];
  isShowStartModal: boolean;
  loader: boolean;
}>({
  parametrs: {
    izd: [],
    type: IzdType.cbed
  },
  selectedCbeds: [],
  isShowStartModal: false,
  loader: false
});

const hasAccess = computed(() =>
  authStore.hasRoleAccess('sclad', 'changeEverything', 'deficitCbed', true)
);

const deficitTable = useTemplateRef('deficitTable');

const isDisabledPutIntoProductin = computed(
  () => state.selectedCbeds.length === 0
);

const unmountCloseModal = (): void => {
  state.isShowStartModal = false;
};

const unmountSelectCbeds = (cbeds: IDeficitCbedTableItem[]): void => {
  state.selectedCbeds = cbeds;
};

const clearData = (): void => {
  cbedStore.clearAllDeficits();
};

const unmountStartProduction = (data: IDeficitCbedTableItem[]) => {
  if (!data?.length) return;

  data.forEach(item => {
    changeMyQuantity(item.id, Number(item.myQuantity));
  });

  /**
   * Если элементы были запущены в производство, то сбрасываем выбор старых элементов
   */
  if (deficitTable.value) {
    deficitTable.value.resetSelectedItems();
  }
};

const handlePutIntoProduction = (): void => {
  if (!state.selectedCbeds)
    return showMessage('', 'Для начала выберите сборку', 'w');

  state.parametrs = {
    izd: state.selectedCbeds,
    type: IzdType.cbed
  };

  state.isShowStartModal = true;
};

onMounted(async () => {
  clearPagination();
  fetchCbedDeficit();
});

onBeforeUnmount(() => {
  clearData();
});
</script>
<style scoped>
.table_block {
  display: flex;
  gap: 4px;
}

.deficit-cbed {
  display: grid;
  gap: 10px;
  width: 100%;

  & .deficit-cbed__start-button {
    grid-area: footer;
    justify-self: end;
  }
}

.deficit-cbed__with-filters {
  --order-filter-size: 382px;
  display: grid;
  grid-template-columns: var(--order-filter-size) auto;
  gap: 10px;
  grid-template-areas:
    'filter filters'
    'table table'
    'footer footer';
}

.deficit-cbed__filters {
  display: grid;
  grid-column: filters;
  grid-auto-flow: column;
  justify-content: start;
  gap: 10px;
}

.deficit-cbed__section {
  padding: 15px;
  background: var(--white);
  border-radius: 10px;
  overflow-x: hidden;
  grid-area: table;
  max-width: calc(100vw - 265px);
}

td.deficit-cbed__td {
  --td-vertical-padding: 4.5px;
}

td.deficit-cbed__checkbox {
  --td-vertical-padding: 4.5px;
}

.deficit-cbed__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'filter filters'
    'filter table'
    'filter footer';
}

.deficit-cbed__table {
  --table-background: var(--white);
  color: var(--text-color);
  width: 100%;
  height: calc(100vh - 305px);
  background: var(--table-background);
}

.deficit-cbed__table th {
  padding: 7.5px;
  word-wrap: break-word;
  line-height: inherit;
  overflow: visible;
}

.deficit-cbed__table
  tbody.table__body
  > tr.deficit-cbed__body-tr:nth-child(2n) {
  background: var(--background-light-color);

  &:hover {
    background: var(--primary-pressed-light-color);
  }
}

.deficit-cbed__table td.td-popover {
  overflow: visible;
  padding-left: 5px;
  --td-vertical-padding: 4.5px;

  & :deep(.popover-yui-kit__wrapper) {
    height: 100%;
    color: var(--text-light-color);

    &:hover,
    &.active-yui-kit {
      color: var(--border-primary-color);
    }
  }
}

.table-input {
  width: 100%;
  font-size: 14px;
  max-height: 30px;
  --background: var(--background-light-color);

  & :deep(.input-yui-kit__input) {
    font-size: 14px !important;
    padding-block: 5px;
  }
}
.deficit-cbed__table {
  width: 100%;
  --th-horizontal-padding: 8px;

  & :deep(.tooltip-yui-kit) {
    width: initial;
  }
  & th {
    max-height: 66px;
  }

  & th.deficit-cbed__th-checkbox {
    width: 50px;
    vertical-align: middle;

    & .checkbox-yui-kit {
      margin-top: 5px;
      margin-left: 0.5px;
    }
  }

  & th.deficit-cbed__th-popover {
    width: 28px;
  }

  & th.deficit-cbed__th-number {
    width: 45px;
  }

  & th.deficit-cbed__th-designation {
    width: 140px;
  }

  & th.deficit-cbed__th-name {
    width: 260px;
  }

  & th.deficit-cbed__th-dueDate,
  th.deficit-cbed__th-plannedDeliveryDate {
    width: 100px;
  }

  & th.deficit-cbed__th-deficit {
    width: 90px;
  }
  & th.deficit-cbed__th-potentialStock {
    width: 88px;
    overflow: hidden;
    & :deep(.tooltip-yui-kit) {
      hyphens: auto;
    }
  }

  & th.deficit-cbed__th-stock,
  th.deficit-cbed__th-minStock,
  th.deficit-cbed__th-recommendedStock {
    width: 85px;
  }

  & th.deficit-cbed__th-status {
    width: 101px;
  }

  & th.deficit-cbed__th-timeNormPerUnit {
    width: 145px;
  }

  & th.deficit-cbed__th-qwq {
    width: 80px;
  }

  & th.deficit-cbed__th-orderedForProduction,
  th.deficit-cbed__th-actualStock {
    width: 125px;
  }
}

.deficit-cbed__table td.deficit-cbed__td-deficit {
  color: var(--error-dark-color);
  text-align: center;
}

.deficit-cbed__table td.deficit-cbed__status {
  padding: 0;
  padding-left: 8px;
}

.deficit-cbed__table td.deficit-cbed__checkbox {
  text-align: center;
  & .checkbox-yui-kit {
    margin-top: 4px;
    margin-left: 0.5px;
  }
}

.deficit-cbed__table td.deficit-cbed__td-clickable {
  /* Remove after lib publish */
  --text-link: var(--link-color);

  user-select: none;
  color: var(--color, var(--text-link));
  text-decoration: underline;
}

td.deficit-cbed__td-clickable_blue {
  --color: var(--primary-color);
  text-align: center;
}

td.deficit-cbed__td-center {
  text-align: center;
}

.deficit-cbed__order-filter {
  overflow: hidden;
  padding-block: 9px;
  grid-area: filter;
  --order-filter-table-height: calc(100vh - 330px);
}
</style>
