<template>
  <BasePage class="complect-cbed" data-testid="CompletCbed">
    <template #title> Комплектация сборок на план </template>

    <template #default>
      <div class="complect-cbed__content" data-testid="CompletCbed-Content">
        <OrderFilter
          class="complect-cbed__order"
          data-testid="CompletCbed-Content-OrderFilter"
          :subtype-entity="[IzdType.cbed]"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="unmountChangeTypeOrderFilter"
        />

        <ParentFilter
          class="complect-cbed__filter"
          data-testid="CompletCbed-Content-ParentFilter"
          multiple
          :is-show-detal="false"
          @unmount-select="unmountParent"
        />

        <div
          class="complect-cbed__table-wrapper"
          data-testid="CompletCbed-Content-Table"
        >
          <div
            class="complect-cbed__chips"
            data-testid="CompletCbed-Content-Table-Chips"
          >
            <Chip
              v-model="stateTable.type"
              class="complect-cbed__chip"
              data-testid="CompletCbed-Content-Table-Chips-All"
              name="kits"
              type="radio"
              value="all"
            >
              Все наборы
            </Chip>

            <Chip
              v-model="stateTable.type"
              class="complect-cbed__chip"
              data-testid="CompletCbed-Content-Table-Chips-Changed"
              name="kits"
              type="radio"
              value="changed"
              variant="danger"
            >
              Измененные наборы ({{ stateTable.countDisactiveKit }})
            </Chip>
          </div>

          <TableComplect
            class="complect-cbed__table"
            data-testid="CompletCbed-Content-Table-Table"
            :items="stateTable.items"
            :type="IzdType.cbed"
            @unmount-scroll="callPagination"
            @unmount-search="unmountSearch"
          />
        </div>
      </div>

      <Loader v-if="state.loader" data-testid="CompletCbed-Loader-Main" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { IzdType, OrderTypeEnum } from '@pksep/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import useAssembleComplectTable from '@/components/Sclad/Complect/extensions/use-assemble-complect-table';
import Chip from '@/UI/Chips/Chip.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import TableComplect from '@/components/Sclad/Complect/TableComplect.vue';

const {
  fetchComplects,
  state: stateTable,
  callPagination,
  unmountParent
} = useAssembleComplectTable(IzdType.cbed, {
  decorators: {
    fetch: calle => {
      return async (...args) => {
        try {
          state.loader = true;

          return await calle(...args);
        } finally {
          state.loader = false;
        }
      };
    }
  }
});
const state = reactive({
  loader: false,
  parentType: null
});

// Ввод поиска
const unmountSearch = async (value: string): Promise<void> => {
  stateTable.searchString = value;
};

// Смена типа в фильтре заказов
const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
  stateTable.typeEntity = type;
};

// Получение id выбранных заказов в фильтре заказа
const unmountSelectOrderFilter = (ids: number[]): void => {
  switch (stateTable.typeEntity) {
    case OrderTypeEnum.buyer:
      stateTable.shipmentsIds = ids;
      break;

    case OrderTypeEnum.sclad:
      stateTable.stockIds = ids;
      break;
  }
};

onMounted(async () => {
  await fetchComplects();
});
</script>

<style scoped>
.complect-cbed__content {
  display: grid;
  grid-template-areas:
    'order filter'
    'table table';
  grid-template-columns: 380px auto;
  gap: 15px 10px;
}

.complect-cbed__content:has(.order-filter_open) {
  grid-template-areas:
    'order filter'
    'order table';
}

.complect-cbed__order {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 280px);
}

.complect-cbed :deep(.select-list-yui-kit__current) {
  width: 400px;
}

:deep(.parent-filter) {
  --width: 400px;
}

.complect-cbed__table-wrapper {
  width: 100%;
  display: grid;
  align-content: start;
  overflow-y: hidden;
  grid-area: table;
  height: calc(100vh - 230px);
  padding: 10px 10px 10px 10px;
  gap: 10px;

  border-radius: 10px;

  background-color: var(--white);
}

.complect-cbed__chips {
  display: flex;
  gap: 10px;
}

.complect-cbed__table {
  overflow: auto;
  overflow-x: hidden;
  max-height: calc(100vh - 250px);
}

@media screen and (width < 990px) {
  .complect-cbed__content {
    grid-template-areas:
      'order order'
      'filter filter'
      'table table';
  }
  .complect-cbed__content:has(.order-filter_open) {
    grid-template-areas:
      'order filter'
      'order filter'
      'order table';
  }
}
</style>
