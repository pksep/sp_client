<template>
  <CreatorEquipment
    :is="ActionEntityTypes.equipment"
    title="Создание оборудования"
    :action="ActionsEnum.create"
    @save="saveEquipment"
  />
</template>
<script setup lang="ts">
import { ActionEntityTypes } from '@pksep/zod-shared';
import CreatorEquipment from '@/views/Equipment/CreatorEquipment.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import { useRouter } from 'vue-router';
import { useEquipmentStore } from '@/stores/equipment';
import { showMessage } from '@/utils';

const equipmentStore = useEquipmentStore();
const router = useRouter();

const saveEquipment = async (formData: FormData): Promise<void> => {
  const res = await equipmentStore.createEquipment(formData);

  if (res) {
    showMessage('', `Оборудования успешно Создана.`, 's');

    setTimeout(() => {
      router.push({
        name: 'equipment-edit',
        params: {
          copy: 'false',
          id: res.id
        }
      });
    }, 1000);
  }
};
</script>
