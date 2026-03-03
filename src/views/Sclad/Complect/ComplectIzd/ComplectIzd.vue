<template>
  <BasePage class="complect-idz" data-testid="CompletIzd">
    <template #title> Комплектация изделий на план </template>

    <template #default>
      <div class="complect-idz__content" data-testid="CompletIzd-Content">
        <OrderFilter
          class="complect-idz__order"
          data-testid="CompletIzd-Content-OrderFilter"
          :subtype-entity="[IzdType.product]"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="unmountChangeTypeOrderFilter"
        />

        <div
          class="complect-idz__table-wrapper"
          data-testid="CompletIzd-Content-Table"
        >
          <div
            class="complect-idz__chips"
            data-testid="CompletIzd-Content-Table-Chips"
          >
            <Chip
              v-model="stateTable.type"
              class="complect-idz__chip"
              data-testid="CompletIzd-Content-Table-Chips-All"
              name="kits"
              type="radio"
              value="all"
            >
              Все наборы
            </Chip>

            <Chip
              v-model="stateTable.type"
              class="complect-idz__chip"
              data-testid="CompletIzd-Content-Table-Chips-Changed"
              name="kits"
              type="radio"
              value="changed"
              variant="danger"
            >
              Измененные наборы ({{ stateTable.countDisactiveKit }})
            </Chip>
          </div>

          <TableComplect
            class="complect-idz__table"
            data-testid="CompletIzd-Content-Table-Table"
            :items="stateTable.items"
            :type="IzdType.product"
            @unmount-scroll="callPagination"
            @unmount-search="unmountSearch"
          />
        </div>
      </div>

      <Loader v-if="state.loader" data-testid="CompletIzd-Loader-Main" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { IzdType, OrderTypeEnum } from '@pksep/zod-shared';
import { onMounted, reactive } from 'vue';
import useAssembleComplectTable from '@/components/Sclad/Complect/extensions/use-assemble-complect-table';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import TableComplect from '@/components/Sclad/Complect/TableComplect.vue';
import Chip from '@/UI/Chips/Chip.vue';

const {
  fetchComplects,
  state: stateTable,
  callPagination
} = useAssembleComplectTable(IzdType.product, {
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
.complect-idz__content {
  display: grid;
  grid-template-areas: 'order filter' 'table table';
  grid-template-columns: 380px auto;
  gap: 15px 10px;
}

.complect-idz__content:has(.order-filter_open) {
  grid-template-areas: 'order filter' 'order table';
}

.complect-idz__order {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 280px);
}

.complect-idz :deep(.select-list-yui-kit__current) {
  width: 400px;
}

:deep(.parent-filter) {
  --width: 400px;
}

.complect-idz__table-wrapper {
  width: 100%;
  display: grid;
  align-content: start;
  overflow-y: hidden;
  grid-area: table;
  height: calc(100vh - 230px);
  padding: 10px;
  gap: 10px;

  border-radius: 10px;

  background-color: var(--white);
}

.complect-idz__chips {
  display: flex;
  gap: 10px;
}

.complect-idz__table {
  max-height: calc(100vh - 250px);
}
</style>
