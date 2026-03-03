<template>
  <YTableTd class="table-td-operation" :class="tdClass" :data-testid>
    <div
      class="table-td-operation__wrapper"
      :data-testid="`${dataTestid}-Wrapper`"
    >
      <template v-if="!isEmpty">
        <slot></slot>

        <div
          class="table-td-operation__count"
          :data-testid="`${dataTestid}-Wrapper-Count`"
        >
          ({{ finishedCount }}/{{ count }})
        </div>
      </template>

      <template v-else> - </template>
    </div>
  </YTableTd>
</template>

<script setup lang="ts">
import { ITableTdOperationProps } from '@/UI/Table/interface';
import { computed } from 'vue';

defineOptions({
  name: 'TableTdOperation'
});

const props = withDefaults(defineProps<ITableTdOperationProps>(), {
  dataTestid: 'TableTdOperation'
});

const isStartedOperation = computed(
  () =>
    props.count > 0 &&
    props.finishedCount > 0 &&
    props.finishedCount < props.count
);

const isFinishedOperation = computed(() => props.finishedCount >= props.count);

const isQueueOperation = computed(
  () => props.finishedCount === 0 && props.count > 0
);

const isEmpty = computed(
  () => props.count === undefined || props.count === null
);

const tdClass = computed(() => [
  {
    'table-td-operation_started': isStartedOperation.value,
    'table-td-operation_finished': isFinishedOperation.value,
    'table-td-operation_queue': isQueueOperation.value,
    'table-td-operation_empty': isEmpty.value
  }
]);
</script>

<style scoped>
.table-td-operation {
  text-align: center;
}
.table-td-operation__wrapper {
  display: flex;
  flex-direction: column;
}

.table-td-operation__count {
  font-weight: 700;
}

.table-td-operation_finished {
  background-color: var(--green1);
}

.table-td-operation_started {
  background-color: var(--blue10);
}

.table-td-operation_queue {
  background-color: var(--orange11);
}

.table-td-operation_empty {
  background-color: var(--grey1);
}
</style>
