<template>
  <BasePage id="order-complect" class="order-complect">
    <template #title>
      {{ $t('sclad.shipped') }}
    </template>

    <template #default>
      <main class="order-complect__main">
        <YCalendar
          class="order-complect__calendar"
          is-range
          :range
          @change="handleRange"
        />

        <div class="order-complect__content">
          <div class="order-complect__table-wrapper">
            <OrderComplitTable
              class="order-complect__table"
              :sh-complits="stateOrderComplitTable.items"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
            />
          </div>

          <YButton
            class="order-complect__button"
            size="small"
            @click="printOrder"
          >
            <template #left-icon>
              <YIcon
                class="order-complect__icon"
                height="16"
                name="printer"
                width="16"
              />
            </template>

            <template #default> Печать </template>
          </YButton>
        </div>
      </main>

      <Loader v-if="state.loader" data-testid="OrderComplit-Loader-Loading" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { reactive, computed, onMounted, onUnmounted } from 'vue';
import { useShipmentStore } from '@/stores/shipments';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderComplitTable from '@/components/Sclad/OrderCompit/OrderComplitTable.vue';
import useOrderComplitTable from '@/components/Sclad/OrderCompit/extensions/use-order-complit-table';

const shipmentsStore = useShipmentStore();

const {
  fetchShComplitPagination,
  callPagination,
  clearPagination,
  range,
  handleRange,
  state: stateOrderComplitTable,
  printOrder
} = useOrderComplitTable({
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

  getShComplits: computed(() => shipmentsStore.getShComplits),
  getShComplitsCount: computed(() => shipmentsStore.getShComplitsCount)
});

const unmountSearch = (value: string): void => {
  stateOrderComplitTable.searchString = value;
};

const updateData = async () => {
  await fetchShComplitPagination();
};

onMounted(async () => {
  await updateData();
});

onUnmounted(() => {
  clearPagination();
});
</script>

<style scoped>
.order-complect__main,
.order-complect__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.order-complect__content {
  max-width: 1430px;
}

.order-complect__table-wrapper {
  padding: 12px;
  border-radius: 10px;
  background-color: var(--white);
}

.order-complect__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 12px 3px 12px 12px;
}

.order-complect__table {
  max-height: calc(100vh - 290px);
}

:deep(.order-complect__calendar button button) {
  min-height: auto;
  padding: 0;
}

button.order-complect__button {
  align-self: flex-end;
  padding: 8px 11.5px;
  height: 40px;
}
</style>
