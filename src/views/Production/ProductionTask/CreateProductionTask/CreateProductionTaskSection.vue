<template>
  <div class="create-production-task">
    <h3
      v-if="!state.inModal"
      class="create-production-task__title"
      data-testid="CreateProductionTask-title"
    >
      {{
        state.productionOperationType === StockOrderType.ass
          ? 'Формирование списка сборок'
          : 'Формирование списка металлобработки'
      }}
    </h3>

    <div class="header-block">
      <HeadFilter
        data-testid="CreateProductionTask-HeadFilter"
        :count-readiness-to-complectation="state.countReadinessToComplectation"
        :type="state.productionOperationType"
        @unmount="(filters, newPage) => unmountRefreshFilter(filters, newPage)"
        @unmount-open-order-filter="open => unmountOpenOrderFilter(open)"
      />
    </div>

    <div
      class="create-production-task__content"
      data-testid="CreateProductionTask-Content"
      :style="state.openOrderFilter ? { marginLeft: '390px' } : {}"
    >
      <YSwitch
        class="create-production-task__switch"
        :disabled="state.loader"
        :items="types"
        @change="handleSwitch"
      />

      <div class="create-production-task__table">
        <CommonTable
          :data-testid="`CreateProductionTask-CommonTable-${state.productionOperationType}`"
          :items="
            state.items.filter(
              item =>
                !state.selectedPositionPO.some(
                  selectedItem => selectedItem.id === item.id
                )
            )
          "
          :type-working="state.productionOperationType"
          @scroll="callPagination"
          @unmount-change-position="items => unmountPosition(items)"
          @unmount-search="searchStr => handleSearch(searchStr)"
        />
      </div>
    </div>

    <YButton
      class="create-production-task__button"
      size="small"
      :disabled="!state.items.filter(item => item.isSelected).length"
      @click="handleAddPositionsWithEmit"
    >
      <template v-slot:left-icon>
        <YIcon height="16" name="plus" width="16" />
      </template>
      Добавить
    </YButton>
  </div>
</template>

<script setup lang="ts">
import CommonTable from '@/views/Production/ProductionTask/CreateProductionTask/CommonTable.vue';
import HeadFilter from '@/views/Production/ProductionTask/CreateProductionTask/HeadFilter.vue';
import { ICreateProductionTask } from './interfaces/interface';
import { handleScroll } from '@/utils/pagination';
import { StockOrderType } from '@pksep/zod-shared';

import { useCreateProductionTaskFunctions } from '@/views/Production/ProductionTask/CreateProductionTask/extenstions/use-create-production-task-functions';
import { ICreateProductionTaskState } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/production-task-extenstions';
const state = defineModel<ICreateProductionTaskState>();

const props = defineProps<ICreateProductionTask>();

const dummyEmits = () => {};

const {
  unmountPosition,
  handleAddPositions,
  unmountOpenOrderFilter,
  unmountRefreshFilter,
  handleSearch,
  handleSwitch,
  types
} = useCreateProductionTaskFunctions({
  state: state.value,
  props,
  emits: dummyEmits
});

const emits = defineEmits<{
  (e: 'unmount-positions'): void;
}>();

const paginationFetch = async () => {
  state.value.loader = true;
  state.value.currentPage++;
  const res = await unmountRefreshFilter(
    state.value.filterObject,
    state.value.currentPage
  );
  state.value.loader = false;
  return res;
};

const callPagination = (event: any) => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.value.allCount,
    itemsLength: state.value.items.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot',
    doc: document
  });
};

const handleAddPositionsWithEmit = (): void => {
  handleAddPositions();
  emits('unmount-positions');
};
</script>

<style scoped>
.create-production-task {
  --height: calc(100vh - 170px);
  padding: 15px;
  background-color: var(--white);
  border-radius: 10px;
  height: var(--height);

  & .create-production-task__content {
    padding: 10px;
    background-color: var(--blue15);
    border-radius: 10px;
    height: calc(var(--height) - 226px);

    & .create-production-task__switch {
      width: fit-content;
      margin-bottom: 10px;
    }

    & .create-production-task__content__calendar {
      & :deep(.button-yui-kit) {
        min-height: 24px;
        padding: 5px;
      }
      & :deep(.date-picker-yui-kit__header-btn) {
        padding-left: 10px;
      }
    }
  }

  & .create-production-task__button {
    margin-top: 10px;
    margin-left: auto;
  }
}

.create-production-task__title {
  padding: 0 0 10px;
  margin: 0;
  font-size: var(--base-page-font-size, 18px);
  font-weight: 400;
  line-height: 100%;
  letter-spacing: 0;
  color: #181818;
}

.header-block {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  max-height: 100px;

  @media screen and (width <= 1500px) {
    max-height: 150px;
  }

  @media screen and (width <= 1080px) {
    max-height: 200px;
  }
}

:deep(.create-production-task__table .scroll-wrapper) {
  max-height: calc(var(--height) - 295px);
}

:deep(.create-production-task__table .table-th) {
  line-height: 18px;
  height: 66px;
}

:deep(.create-production-task .filter) {
  gap: 15px;
  margin: 5px 0 15px;
}
</style>
