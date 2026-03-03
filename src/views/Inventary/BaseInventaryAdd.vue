<template>
  <CreatorInventary
    :is="ActionEntityTypes.inventary"
    title="Создание техники и инвентаря"
    :action="ActionsEnum.create"
    @save="saveInventary"
  />
</template>
<script setup lang="ts">
import { ActionEntityTypes } from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import { useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import { useInventaryStore } from '@/stores/inventary';
import CreatorInventary from '@/views/Inventary/CreatorInventary.vue';

const inventaryStore = useInventaryStore();
const router = useRouter();

const saveInventary = async (formData: FormData): Promise<void> => {
  const res = await inventaryStore.createNewInventary(formData);

  if (res) {
    showMessage('', `Инвентаря успешно Создана.`, 's');

    setTimeout(() => {
      router.push({
        name: 'inventary-edit',
        params: {
          copy: 'false',
          id: res.id
        }
      });
    }, 1000);
  }
};
</script>
