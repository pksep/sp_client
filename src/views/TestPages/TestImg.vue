<template>
  <BasePage>
    <AttachFileComponent v-model="state.documents" />
  </BasePage>
</template>

<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import { useProductStore } from '@/stores/product';
import { ModelDocuments, ModuleInclude } from '@pksep/zod-shared';
import { onMounted, reactive } from 'vue';

defineOptions({
  name: 'TestImg'
});

const productStore = useProductStore();

const state = reactive<{ documents: ModelDocuments[] }>({
  documents: []
});

onMounted(async () => {
  const res = await productStore.getAllProductById({
    id: 2,
    modelsInclude: [ModuleInclude.document]
  });

  state.documents = res.documents;
});
</script>

<style scoped></style>
