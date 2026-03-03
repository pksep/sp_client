<template>
  <BasePage class="cutting-list" data-testid="CuttingList">
    <template #title> Резка листа </template>

    <template #default>
      <div class="cutting-list__content">
        <TableOperationBody :type-operation-id="state.typeOperationId" />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useOperationStore } from '@/stores/operation';
import BasePage from '@/components/BasePage/BasePage.vue';
import TableOperationBody from '@/components/Metalloworking/TableOperationBody.vue';

const operationStore = useOperationStore();

const state = reactive({
  typeOperationId: null,
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

onMounted(async () => {
  await operationStore.getAllTypeOperations();

  for (const item of state.getTypeOperations) {
    if (item.list) {
      state.typeOperationId = item.id;
      break;
    }
  }
});
</script>

<style lang="css" scoped>
.cutting-list__table {
  max-height: calc(100vh - 300px);
}
</style>
