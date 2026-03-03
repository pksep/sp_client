<template>
  <BasePage>
    <template #title>База Оборудования</template>
    <template #default>
      <TableEquipmentList data-testid="BaseEquipment" />

      <div
        v-if="state.hasAcess"
        class="action-btns"
        data-testid="BaseEquipment-ActionsButtons"
      >
        <YButton
          data-testid="BaseEquipment-ActionsButtons-Add"
          size="small"
          @click="$router.push({ name: 'equipment-add' })"
        >
          <template v-slot:left-icon>
            <YIcon
              data-testid="BaseEquipment-ActionsButtons-Add-Icon"
              height="16"
              name="plus"
              width="16"
            />
          </template>

          <template #default> Создать </template>
        </YButton>

        <YButton
          data-testid="BaseEquipment-ActionsButtons-Copy"
          size="small"
          :disabled="!state.equipment"
          @click="
            $router.push({
              name: 'equipment-edit',
              params: {
                copy: 'true',
                id: state.equipment.id
              }
            })
          "
        >
          <template v-slot:left-icon>
            <YIcon
              data-testid="BaseEquipment-ActionsButtons-Copy-Icon"
              height="16"
              name="plus"
              width="16"
            />
          </template>

          <template #default> Создать копированием </template>
        </YButton>

        <YButton
          data-testid="BaseEquipment-ActionsButtons-Edit"
          size="small"
          :disabled="!state.equipment"
          @click="
            $router.push({
              name: 'equipment-edit',
              params: {
                copy: 'false',
                id: state.equipment.id
              }
            })
          "
        >
          <template v-slot:left-icon>
            <YIcon
              data-testid="BaseEquipment-ActionsButtons-Edit-Icon"
              height="16"
              name="editing"
              width="16"
            />
          </template>

          <template #default> Редактировать </template>
        </YButton>

        <YButton
          data-testid="BaseEquipment-ActionsButtons-Archive"
          size="small"
          :disabled="!state.equipment"
          @click="openBan"
        >
          <template v-slot:left-icon>
            <YIcon
              data-testid="BaseEquipment-ActionsButtons-Archive-Icon"
              height="16"
              name="archive"
              width="16"
            />
          </template>

          <template #default> Архив </template>
        </YButton>
      </div>
    </template>
  </BasePage>

  <ModalConfirm
    data-testid="BaseEquipment-BanDialog"
    :open="state.banDialogOpen"
    @unmount-close="state.banDialogOpen = false"
    @unmount-confirm="banned"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести в архив “{{ state.equipment?.name }}”?
    </template>
  </ModalConfirm>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';
import { useAuthStore } from '@/stores/auth';
import TableEquipmentList from '@/components/Equipment/TableEquipmentList.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import BasePage from '@/components/BasePage/BasePage.vue';

const authStore = useAuthStore();
const equipmentStore = useEquipmentStore();
const state = reactive({
  loader: false,
  itemFiles: null,
  showFile: false,
  showProviders: false,
  banDialogOpen: false,

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseEquipment', 'changeEverything')
  ),

  equipment: computed(() => equipmentStore.equipment),
  getAuth: computed(() => authStore.getAuth)
});

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

const banned = async (): Promise<void> => {
  if (!state.equipment) return;
  await equipmentStore.banEquipment(state.equipment.id);
  state.banDialogOpen = false;
};
</script>

<style scoped>
main {
  display: grid;
  justify-content: start;
}

h3 {
  font-size: 18px;
  margin-top: 10px;
  margin-bottom: 15px;
}

.action-btns {
  margin-top: 10px;
  display: flex;
  justify-content: end;
  gap: 10px;
}
</style>
