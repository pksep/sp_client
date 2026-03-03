<template>
  <BasePage>
    <template #title>База инструмента и оснастки</template>

    <template #default>
      <TableInstrumentList />
      <div v-if="state.hasAcess" class="action-btns">
        <YButton size="small" @click="$router.push({ name: 'instrument-add' })">
          <template v-slot:left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Создать
        </YButton>
        <YButton
          size="small"
          :disabled="!state.getOneNameInstrument"
          @click="
            $router.push({
              name: 'instrument-edit',
              params: {
                copy: 'true',
                id: state.getOneNameInstrument.id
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
          :disabled="!state.getOneNameInstrument"
          @click="
            $router.push({
              name: 'instrument-edit',
              params: {
                copy: 'false',
                id: state.getOneNameInstrument.id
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
          :disabled="!state.getOneNameInstrument"
          @click="openBan"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="archive" width="16" />
          </template>
          Архив
        </YButton>
      </div>
    </template>
  </BasePage>
  <ModalConfirm
    :open="state.banDialogOpen"
    @unmount-close="state.banDialogOpen = false"
    @unmount-confirm="banned"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести в архив “{{
        state.getOneNameInstrument?.name
      }}”?
    </template>
  </ModalConfirm>
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import { useAuthStore } from '@/stores/auth';
import TableInstrumentList from '@/components/Instrument/TableInstrumentList';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import BasePage from '@/components/BasePage/BasePage.vue';

const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const state = reactive({
  itemFiles: null,
  showFile: false,
  showIs: false,
  parametrs: null,
  banDialogOpen: false,
  showProviders: false,
  span: null,
  loader: false,

  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  )
});

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

const banned = async (): Promise<void> => {
  if (!state.getOneNameInstrument) return;
  await instrumentStore.banNameInstrument(state.getOneNameInstrument.id);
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

:deep(.base-pagination-table) {
  --base-pagination-table-height: calc(100vh - 336px);
}
</style>
