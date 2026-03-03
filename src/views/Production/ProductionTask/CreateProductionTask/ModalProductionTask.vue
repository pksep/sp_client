<template>
  <ModalRight
    v-bind="props"
    width="1255px"
    :loader="state.loader"
    @unmount-close="closeModal"
  >
    <template #title>Действующие производственные задания</template>

    <FilterStatus
      :selected-values="[stateTaskTable.status]"
      @change="unmountChangeStatus"
    />

    <div
      class="modal-production-task-content"
      data-testid="ModalProductionTask-ContentWrapper"
    >
      <YSwitch
        data-testid="ModalProductionTask-MiniNavigation"
        style="width: fit-content; margin-bottom: 10px"
        :default_item="false"
        :items="['Все', 'Сборки', 'Металлообработки']"
        @change="unmountNavOrder"
      />

      <TaskTable
        data-testid="ModalProductionTask-TaskTable"
        in-modal
        is-search
        :production-operation-type="stateTaskTable.productionOperationType"
        :show-status="true"
        @unmount-click="selectRows"
        @unmount-scroll="callPagination"
        @unmount-search="unmountSearchValue"
      />
    </div>
    <div
      class="action-buttons center_block"
      data-testid="ModalProductionTask-ButtonControl"
    >
      <YButton
        data-testid="ModalProductionTask-SaveButton"
        type="outline"
        @click="closeModal"
      >
        Отменить
      </YButton>
      <YButton
        data-testid="ModalProductionTask-SaveButton"
        :disabled="!state.selectProductionTask"
        @click="selectProductionTask"
      >
        Добавить
      </YButton>
    </div>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /create-production-task
 * [DiscoveryConditions]:
 * Кликнуть на фильтр Формируем список сборок/Деталей
 */
import { computed, nextTick, reactive, watch } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import TaskTable from '@/views/Production/ProductionTask/TaskTable.vue';
import { StockOrderType } from '@pksep/zod-shared';
import { IModalProductionTaskProps } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import ModalRight from '@/UI/ModalRight.vue';
import useTaskTable from '@/components/ProductionTask/extensions/use-task-table';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import FilterStatus from '@/views/Production/ProductionTask/FilterStatus.vue';

const productionTaskStore = useProductionTaskStore();
const {
  callPagination,
  clearPagination,
  fetchProductionTask,
  paginationFetch,
  state: stateTaskTable,
  unmountSearchValue,
  unmountChangeStatus,
  reset
} = useTaskTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          const res = await calle();
          if (state.getProductionTask.length <= 20 && stateTaskTable.page < 5) {
            return await paginationFetch();
          }

          return res;
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const props = defineProps<IModalProductionTaskProps>();
const emits = defineEmits(['select', 'unmount-close']);

const state = reactive({
  getProductionTask: computed(() => productionTaskStore.getProductionTask),
  selectProductionTask: null,
  loader: false
});

const selectRows = (item): void => {
  state.selectProductionTask = item;
};

const closeModal = () => {
  emits('unmount-close');
  state.selectProductionTask = null;
};

const selectProductionTask = (): void => {
  emits('select', state.selectProductionTask);
  closeModal();
};

const unmountNavOrder = async (
  data: ISwitchEmitItem<number>
): Promise<void> => {
  productionTaskStore.cleanProductionTask();
  await nextTick();
  if (data.index === 1)
    stateTaskTable.productionOperationType = StockOrderType.ass;
  else if (data.index === 2)
    stateTaskTable.productionOperationType = StockOrderType.metall;
  else stateTaskTable.productionOperationType = null;

  await init();
};

const init = async (): Promise<void> => {
  clearPagination();
  await fetchProductionTask();
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      init();
    } else {
      reset();
    }
  }
);
</script>

<style scoped>
.modal-production-task-content {
  height: calc(100vh - 284px);
  padding: 15px;
  border-radius: 5px;
  background-color: var(--background-light-color);
}

.action-buttons {
  margin-top: 30px;
  box-shadow: 0 0 22px 0 #00000012;
  gap: 20px;
  padding: 15px;
  border-radius: 10px;
}

:deep(.task-table) {
  height: calc(100vh - 374px);
}
</style>
