<template>
  <BasePage class="complect-metall" data-testid="CuttingMetall">
    <template #title> Комплектация Металлообработки </template>

    <template #default>
      <div class="complect-metall__content">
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
    if (item.name === 'Комплектация металлобработки') {
      state.typeOperationId = item.id;
      break;
    }
  }
});
</script>
