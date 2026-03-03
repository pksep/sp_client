<template>
  <div
    id="body-production-result-work"
    class="body-production-result-work"
    :data-testid
  >
    <YCalendar
      class="body-production-result-work__calendar"
      is-range
      :data-testid="`${dataTestid}-Calendar`"
      :range
      @change="handleChange"
    />

    <div
      class="body-production-result-work__table-wrapper"
      :data-test="`${dataTestid}-TableWrapper`"
    >
      <YSwitch
        class="body-production-result-work__switch"
        :data-testid="`${dataTestid}-TableWrapper-Switch`"
        :items="switchTypes"
        @change="unmountSwitch"
      />

      <div v-if="state.loader" class="body-production-result-work__wrapper">
        <YLoader />
      </div>

      <TableProductionResultWork
        v-else
        class="body-production-result-work__table"
        :data-testid="`${dataTestid}-TableWrapper-Table`"
        :items="stateTable.items"
        :range
      />
    </div>

    <YButton
      class="body-production-result-work__button"
      size="small"
      :data-testid="`${dataTestid}-ButtonPrint`"
      @click="handlePrint"
    >
      <template #left-icon>
        <YIcon
          class="body-production-result-work__icon"
          height="16"
          name="printer"
          width="16"
          :data-testid="`${dataTestid}-ButtonPrint-Icon`"
        />
      </template>

      <template #default> Печать </template>
    </YButton>
  </div>
</template>

<script setup lang="ts">
import useTableProductionResultWork from '@/components/Production/extensions/use-table-production-result-work';
import TableProductionResultWork from '@/components/Production/TableProductionResultWork.vue';
import { IDataTestidProp } from '@/utils/types/types';
import { reactive } from 'vue';

defineOptions({
  name: 'BodyProductionResultWork'
});

withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'BodyProductionResultWork'
});

const {
  unmountSwitch,
  switchTypes,
  range,
  handleChange,
  handlePrint,
  state: stateTable
} = useTableProductionResultWork({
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
</script>

<style scoped>
.body-production-result-work,
.body-production-result-work__table-wrapper {
  display: flex;
  flex-direction: column;
}

.body-production-result-work {
  gap: 15px;
}

:deep(.body-production-result-work__calendar button button) {
  padding: 0;
  min-height: auto;
}

.body-production-result-work__table-wrapper {
  gap: 10px;
}

.body-production-result-work .body-production-result-work__switch {
  background-color: var(--background-light-color);
  align-self: flex-start;
}

.body-production-result-work__table {
  max-height: calc(100vh - 552px);
}

.body-production-result-work__button {
  align-self: flex-end;
}

.body-production-result-work__icon {
}
</style>
