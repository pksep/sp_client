<template>
  <BasePage
    id="consumption-sclad"
    class="consumption-sclad"
    data-testid="ConsumptionSclad"
  >
    <template #title>Расход со склада</template>

    <template #default>
      <div
        class="consumption-sclad__content"
        data-testid="ConsumptionSclad-Content"
      >
        <div
          class="consumption-sclad__filters"
          data-testid="ConsumptionSclad-Content-Filters"
        >
          <YCalendar
            class="consumption-sclad__calendar"
            data-testid="ConsumptionSclad-Content-Filters-Calendar"
            is-range
            :range
            @change="handleRange"
          />

          <FilterType
            v-model="stateTable.type"
            class="consumption-sclad__customer"
            data-testid="ConsumptionSclad-Content-Filters-Type"
            title="Заказчик:"
            show-clear-button
            :multipy="false"
            :options="stateTable.optionsType"
          />
        </div>

        <div
          class="consumption-sclad__table-wrapper"
          data-testid="ConsumptionSclad-Content-TableWrapper"
        >
          <ConsumptionScladTable
            class="consumption-sclad__table"
            data-testid="ConsumptionSclad-Content-Table"
            :orders="stateTable.items"
            @unmount-save-waybill="unmountChangeWaybill"
            @unmount-scroll="callPagination"
            @unmount-search="unmountSearch"
          />
        </div>

        <YButton
          class="consumption-sclad__button"
          data-testid="ConsumptionSclad-Content-Print"
          size="small"
          @click="printPage"
        >
          <template #left-icon>
            <YIcon
              class="consumption-sclad__icon"
              data-testid="ConsumptionSclad-Content-Print-Icon"
              height="16"
              name="printer"
              width="16"
            />
          </template>

          <template #default> Печать </template>
        </YButton>
      </div>

      <Loader v-if="state.loader" data-testid="ConsumptionSclad-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { onMounted, onUnmounted, reactive } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import FilterType from '@/UI/Filters/FilterType.vue';
import useConsumptionScladTable from '@/components/Sclad/ConsumptionSclad/extensions/use-consumption-sclad-table';
import ConsumptionScladTable from '@/components/Sclad/ConsumptionSclad/ConsumptionScladTable.vue';
import print from 'print-js';

const {
  state: stateTable,
  range,
  handleRange,
  callPagination,
  fetchConsumptions,
  unmountChangeWaybill,
  unmountSearch,
  resetFilters
} = useConsumptionScladTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;

          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const state = reactive<{
  loader: boolean;
}>({
  loader: false
});

const printPage = () => {
  print({
    printable: 'consumption-sclad',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Расход со склада',
    font_size: '10pt',
    maxWidth: '100%',
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.8;
        }
      }
    `
  });
};

onMounted(async () => {
  await fetchConsumptions();
});

onUnmounted(() => {
  resetFilters();
});
</script>

<style scoped>
.consumption-sclad__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.consumption-sclad__filters {
  display: flex;
  gap: 10px;
}

:deep(.consumption-sclad__calendar button button) {
  padding: 0;
  min-height: auto;
}

.consumption-sclad__table-wrapper {
  height: calc(100vh + 24px - 300px);
  padding: 12px;
  background-color: var(--white);
  border-radius: 10px;
}

.consumption-sclad__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 12px 3px 12px 12px;
}

.consumption-sclad__table {
  max-height: calc(100vh - 300px);
}

.consumption-sclad__button {
  align-self: flex-end;
}
</style>
