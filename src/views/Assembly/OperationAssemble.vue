<template>
  <BasePage data-testid="OperationAssemble">
    <template #title> Операция: {{ state.operationName }} </template>
    <TableOperationBody
      v-if="state.operationId && state.operationName"
      v-bind="state"
    />
  </BasePage>
</template>

<script setup lang="ts">
import { onBeforeMount, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';

import BasePage from '@/components/BasePage/BasePage.vue';
import TableOperationBody from '@/components/Assembly/TableOperationBody.vue';

const router = useRouter();
const route = useRoute();

const state = reactive<{
  operationName: string | null;
  operationId: number | null;
  dataTestid: string;
}>({
  operationName: null,
  operationId: null,
  dataTestid: 'OperationAssemble-Section'
});

onBeforeMount(async () => {
  state.operationId = Number(route.params.operationId);
  state.operationName = String(route.params.operationName);
  if (!state.operationId || !state.operationName) return router.back();
});
</script>
