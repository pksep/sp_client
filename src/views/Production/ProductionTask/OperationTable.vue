<template>
  <div
    v-if="!!state.operations.length"
    class="operations"
    :data-testid="props.dataTestid"
  >
    <h3 v-if="!props.inModal" data-testid="OperationTable-Title">
      {{ props.title }}
    </h3>
    <div class="content" data-testid="OperationTable-Block">
      <YTooltip
        v-for="item of state.operations"
        :key="item.tOperationId"
        hint="Исполнители не выбраны"
        position="top-center"
        :is-can-show="isNotSelectedUsers(item)"
      >
        <YCard
          :class="{
            'type-operation': true,
            'no-users': isNotSelectedUsers(item),
            'in-modal': props.inModal
          }"
          :data-testid="`OperationTable-OperationItem${item.tOperationId}`"
          @click="openModalOperation(item)"
        >
          {{ item.full_name }} ({{ item.counts }})
        </YCard>
      </YTooltip>
    </div>
  </div>
  <div v-else class="empty-content center_block">
    Нет сформированных операций
  </div>

  <ModalOperation
    data-testid="OperationTable-ModalOperation"
    :open="!!state.selectOperation"
    :operation="state.selectOperation"
    :work-type="props.workType"
    @unmount-close="state.selectOperation = null"
  />
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue';
import ModalOperation from '@/views/Production/ProductionTask/ModalOperation';
import { IOperationTableProps } from './interfaces/operation-table';

const props = withDefaults(defineProps<IOperationTableProps>(), {});

const state = reactive({
  selectOperation: null,
  operations: computed(() => props.operations)
});

const openModalOperation = async operation => {
  state.selectOperation = operation;
};

const isNotSelectedUsers = (operation: any): boolean => {
  const findNonSelectedUsers = operation.productionOperatioins.find(
    el => !el.selectedUsers.length
  );
  return findNonSelectedUsers ? true : false;
};
</script>

<style scoped>
.empty-content {
  font-weight: 400;
  font-size: 18px;
  line-height: 100%;
  letter-spacing: 0;
  color: var(--text-color);
  width: 100%;
  min-height: 105px;
  height: 100%;
}

.operations {
  & h3 {
    font-weight: 400;
    font-size: 18px;
    line-height: 100%;
    letter-spacing: 0;
    margin: 0 0 15px;
  }

  & .content {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 15px;

    & .type-operation {
      margin: 0;
      box-shadow: none;
      background-color: var(--background-light-color);
      width: 250px;
      height: 75px;
      text-align: center;
      font-weight: 400;
      font-size: 14px;
      line-height: 18px;

      &.in-modal {
        background-color: var(--white);
      }

      &.no-users {
        background-color: var(--ban-color);
      }
    }
  }
}
</style>
