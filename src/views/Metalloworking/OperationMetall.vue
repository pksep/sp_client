<template>
  <BasePage class="operation-metall" data-testid="OperationMetall">
    <template #title> Операция: {{ state.nameOperaiton }} </template>

    <template #default>
      <div
        class="operation-metall__content"
        data-testid="OperationMetall-Wrapper"
      >
        <TableOperationBody
          data-testid="OperationMetall-Body"
          :type-operation-id="state.typeOperationId"
        />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { onMounted, reactive } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import TableOperationBody from '@/components/Metalloworking/TableOperationBody.vue';

const route = useRoute();
const router = useRouter();

const state = reactive({
  nameOperaiton: null,
  typeOperationId: null
});
onMounted(async () => {
  state.typeOperationId = Number(route.params.operationId);
  state.nameOperaiton = route.params.operationName;
  if (!state.typeOperationId || !state.nameOperaiton) return router.back();
});
</script>

<style scoped>
th {
  word-break: break-all;
}
</style>
