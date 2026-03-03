<template>
  <div
    id="body-user-by-production-task"
    class="body-user-by-production-task"
    :data-testid
  >
    <div
      class="body-user-by-production-task__table-wrapper"
      :data-testid="`${dataTestid}-TableWrapper`"
    >
      <YSwitch
        class="body-user-by-production-task__switch"
        :data-testid="`${dataTestid}-TableWrapper-Switch`"
        :items="switchTypes"
        @change="handleSwitch"
      />

      <div v-if="state.loader" class="body-user-by-production-task__wrapper">
        <YLoader />
      </div>

      <TableUserByProductionTask
        v-else
        class="body-user-by-production-task__table"
        :data-testid="`${dataTestid}-TableWrapper-Table`"
        :items="stateTable.items"
        :order-type="stateTable.orderType"
        @unmount-select-user="unmountSelectUser"
      />
    </div>

    <YButton
      class="body-user-by-production-task__button"
      size="small"
      :data-testid="`${dataTestid}-ButtonPrint`"
      @click="handlePrint"
    >
      <template #left-icon>
        <YIcon
          class="body-user-by-production-task__icon"
          height="16"
          name="printer"
          width="16"
          :data-testid="`${dataTestid}-ButtonPrint-Icon`"
        />
      </template>

      <template #default> Печать </template>
    </YButton>

    <div
      class="body-user-by-production-task__block"
      :data-testid="`${dataTestid}-Block`"
    >
      <div
        v-if="stateTasks.items.length"
        class="body-user-by-production-task__title"
        :data-testid="`${dataTestid}-Block-Title`"
      >
        Производственные задания по пользователю
      </div>

      <div
        v-if="state.userLoader"
        class="body-user-by-production-task__wrapper"
      >
        <YLoader />
      </div>

      <TableTaskByEntity
        v-else-if="stateTasks.items.length"
        class="body-user-by-production-task__table"
        :data-testid="`${dataTestid}-Block-Table`"
        :items="stateTasks.items"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import useTableTaskByUser from '@/components/Production/extensions/use-table-task-by-user';
import useTableUserByProductionTask from '@/components/Production/extensions/use-table-user-by-production-task';
import TableTaskByEntity from '@/components/Production/TableTaskByEntity.vue';
import TableUserByProductionTask from '@/components/Production/TableUserByProductionTask.vue';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import { IDataTestidProp } from '@/utils/types/types';
import { EnumSubdivision } from '@pksep/zod-shared';
import { reactive } from 'vue';

defineOptions({
  name: 'BodyUserByProductionTask'
});

withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'BodyUserByProductionTask'
});

const {
  unmountSwitch,
  switchTypes,
  state: stateTable,
  handlePrint
} = useTableUserByProductionTask({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          const res = await calle();

          return res;
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const {
  fetchTasks: fetchTasksByUser,
  state: stateTasks,
  clearPagination
} = useTableTaskByUser({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.userLoader = true;
          return await calle();
        } finally {
          state.userLoader = false;
        }
      };
    }
  }
});

const state = reactive<{
  loader: boolean;
  userLoader: boolean;
}>({
  loader: false,
  userLoader: false
});

const unmountSelectUser = async (id: number): Promise<void> => {
  clearPagination();
  stateTasks.responsibleUserIds = [id];
  await fetchTasksByUser();
};

const handleSwitch = (item: ISwitchEmitItem<EnumSubdivision>): void => {
  unmountSwitch(item);
  stateTasks.items = [];
};
</script>

<style scoped>
.body-user-by-production-task,
.body-user-by-production-task__table-wrapper,
.body-user-by-production-task__block {
  display: flex;
  flex-direction: column;
}

.body-user-by-production-task {
  gap: 15px;
}

.body-user-by-production-task__table-wrapper {
  gap: 10px;
}

.body-user-by-production-task .body-user-by-production-task__switch {
  align-self: flex-start;
  background-color: var(--background-light-color);
}

.body-user-by-production-task__table {
  width: 100%;
  max-height: var(--max-height-table, 400px);
}

.body-user-by-production-task__button {
  align-self: flex-end;
}

.body-user-by-production-task__block {
  gap: 15px;
}

.body-user-by-production-task__title {
  color: var(--text-color);
  font-size: 18px;
}
</style>
