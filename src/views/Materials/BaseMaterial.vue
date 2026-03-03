<template>
  <BasePage>
    <template #title>База материалов</template>

    <template #default>
      <MaterialTableList light @unmount-set="unmountSetMaterial" />
      <div v-if="state.hasAcess" class="action-btns">
        <YButton
          size="small"
          type="primary"
          @click="$router.push({ name: 'material-add' })"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Создать
        </YButton>
        <YButton
          size="small"
          type="primary"
          :disabled="!state.isSelected"
          @click="
            $router.push({
              name: 'material-edit',
              params: {
                copy: 'true',
                id: state.selectedMaterial?.id
              }
            })
          "
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Создать копированием
        </YButton>
        <YButton
          size="small"
          type="primary"
          :disabled="!state.isSelected"
          @click="
            router.push({
              name: 'material-edit',
              params: {
                copy: 'false',
                id: state.selectedMaterial?.id
              }
            })
          "
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="editing" width="16" />
          </template>
          Редактировать
        </YButton>
        <YButton
          size="small"
          type="primary"
          :disabled="!state.isSelected"
          @click="openBan"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="archive" width="16" />
          </template>
          Архив
        </YButton>
      </div>
      <Loader v-if="state.loader" />
    </template>
  </BasePage>
  <ModalConfirm
    :open="state.banDialogOpen"
    @unmount-close="state.banDialogOpen = false"
    @unmount-confirm="banMaterial"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести в архив “{{
        state.selectedMaterial?.name
      }}”?
    </template>
  </ModalConfirm>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils';
import MaterialTableList from '@/components/Materials/MaterialTableList.vue';
import { computed, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import { useMaterialStore } from '@/stores/material';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import type { ModelMaterial } from '@pksep/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const router = useRouter();

const state = reactive({
  loader: false,
  banDialogOpen: false,
  keyModals: 0,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  ),
  isSelected: false,
  selectedMaterial: null
});

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

const unmountSetMaterial = (
  newMaterial: ModelMaterial,
  type: PaginationTableTypes
): void => {
  if (!newMaterial) {
    state.isSelected = false;
    return;
  }
  if (type === PaginationTableTypes.item) {
    state.selectedMaterial = newMaterial;
    if (state.selectedMaterial) {
      setTimeout(() => (state.isSelected = true), 5);
      return;
    }
  }
};

const banMaterial = async (): Promise<void> => {
  if (!state.selectedMaterial) return;

  state.loader = true;
  const res = await materialStore.bannedMaterial(state.selectedMaterial.id);
  if (!res) return showMessage('', 'Произошла ошибка', 'e');
  showMessage('', 'Материал перемещен в архив', 's');
  state.banDialogOpen = false;
  state.loader = false;
  state.isSelected = false;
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
