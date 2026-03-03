<template>
  <div class="toperations" :data-testid="props.dataTestid ?? 'TOperationList'">
    <div class="block" data-testid="TOperationList-Block">
      <div
        v-for="item of state.operations"
        :key="item.tOperationId"
        class="type-operation"
        data-testid="TOperationList-OperationItem"
        @click="selectTypeOperation(item.tOperationId)"
      >
        <p data-testid="TOperationList-OperationName">
          {{ item.tOperationName }} ({{ item.count }})
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ITOperationListProps } from './interfaces/toperation-list';
import { StockOrderType } from '@pksep/zod-shared';

const props = withDefaults(defineProps<ITOperationListProps>(), {});
const emits = defineEmits(['click']);
const router = useRouter();

const selectTypeOperation = (tOperationId: number) => {
  const query: any = {
    tOperationId
  };

  if (props.selectProductionTaskId)
    query.productionTaskIds = props.selectProductionTaskId;
  if (props.productionType)
    query.productionOperationType = props.productionType;

  let name = 'production-task-by-toperation';

  if (props.productionType === StockOrderType.metall) {
    name = 'task-by-toperation-metalloworking';
  }

  router.push({
    name,
    query
  });

  emits('click', tOperationId);
};

const state = reactive({
  operations: computed(() => props.operations)
});
</script>

<style scoped>
.block {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 10px 15px;
  padding: 0;
  background: var(--white);
}

.type-operation {
  background-color: var(--background-light-color);
  margin: 0;
  box-shadow: none;
  border-radius: 15px;
  font-weight: 400;
  font-size: 14px;
  line-height: 18px;
  text-align: center;
  color: var(--text-color);
  height: 75px;
  max-width: 300px;
  width: 100%;
}
</style>
