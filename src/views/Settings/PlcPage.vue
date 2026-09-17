<template>
  <BasePage class="plc-page" data-testid="PlcPage">
    <template #title>ПЛК</template>

    <template #default>
      <div class="plc-page__content">
        <div class="plc-page__column">
          <div class="plc-page__list-wrapper">
            <YTableNew
              class="plc-page__table"
              is-show-vertical-scroll
              @unmount-scroll="() => {}"
            >
              <template #head>
                <YHeadTableRowNew class="plc-page__head-row">
                  <YTableTh class="plc-page__th plc-page__cell"> № </YTableTh>

                  <YTableTh class="plc-page__th plc-page__cell">
                    Название
                  </YTableTh>

                  <YTableTh class="plc-page__th plc-page__cell">
                    IP-адрес
                  </YTableTh>

                  <YTableTh class="plc-page__th plc-page__cell">
                    Порт
                  </YTableTh>

                  <YTableTh class="plc-page__th plc-page__cell">
                    Модель
                  </YTableTh>
                </YHeadTableRowNew>
              </template>

              <template #search>
                <YSearch
                  v-model="searchQuery"
                  class="plc-page__search"
                  placeholder="Поиск по названию или IP"
                  show-history
                  @enter="onSearch"
                />
              </template>

              <template #body>
                <YTableRowNew
                  v-for="(plc, index) in filteredPlcs"
                  :key="plc.id"
                  class="plc-page__row"
                  :class="{ 'plc-page__row_active': selectedPlcId === plc.id }"
                  :data-testid="`PlcPage-Row-${plc.id}`"
                  @click="selectPlc(plc.id)"
                >
                  <YTableTd
                    class="plc-page__td plc-page__cell plc-page__td_center"
                  >
                    {{ index + 1 }}
                  </YTableTd>

                  <YTableTd class="plc-page__td plc-page__cell">
                    {{ plc.name }}
                  </YTableTd>

                  <YTableTd class="plc-page__td plc-page__cell">
                    {{ plc.ip }}
                  </YTableTd>

                  <YTableTd
                    class="plc-page__td plc-page__cell plc-page__td_center"
                  >
                    {{ plc.port }}
                  </YTableTd>

                  <YTableTd class="plc-page__td plc-page__cell">
                    {{ plcProfileLabels[plc.inputProfile] }}
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>
          </div>

          <div class="plc-page__buttons">
            <YButton
              class="plc-page__button"
              data-testid="PlcPage-CreateBtn"
              size="small"
              @click="handleCreate"
            >
              <template #left-icon>
                <YIcon
                  class="plc-page__button-icon"
                  name="plus16"
                  :height="16"
                  :width="16"
                />
              </template>

              <template #default>Создать</template>
            </YButton>

            <YButton
              class="plc-page__button"
              data-testid="PlcPage-EditBtn"
              size="small"
              :disabled="!selectedPlcId"
              @click="handleEdit"
            >
              <template #left-icon>
                <YIcon name="editing" :height="16" :width="16" />
              </template>

              <template #default>Редактировать</template>
            </YButton>

            <YButton
              class="plc-page__button"
              data-testid="PlcPage-DeleteBtn"
              size="small"
              :disabled="!selectedPlcId"
              @click="handleDelete"
            >
              <template #left-icon>
                <YIcon name="archive" :height="16" :width="16" />
              </template>

              <template #default>Удалить</template>
            </YButton>
          </div>
        </div>
      </div>

      <PlcEditModal
        v-if="modalState.open"
        data-testid-prefix="PlcModal"
        :form="modalState.form"
        :is-saving="isSaving"
        :mode="modalState.mode"
        :show="modalState.open"
        @close="closeModal"
        @save="savePlc"
      />

      <ModalConfirm
        :open="isShowConfirm"
        @unmount-close="hideConfirm"
        @unmount-confirm="confirmDelete"
      >
        <template #title>Удалить ПЛК</template>
        Вы уверены, что хотите удалить ПЛК?
      </ModalConfirm>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import {
  Button as YButton,
  HeadTableRowNew as YHeadTableRowNew,
  Icon as YIcon,
  Search as YSearch,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh
} from '@pksep/yui';
import usePlcApi from '@/api/plc';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { usePlcStore } from '@/stores/plc';
import type { IPlcPayload } from '@/stores/interfaces/plc';
import { showMessage } from '@/utils';
import PlcEditModal from './components/PlcEditModal.vue';

defineOptions({ name: 'PlcPage' });

const plcApi = usePlcApi();
const plcStore = usePlcStore();

const plcProfileLabels = {
  'pr225-24.1210.02.x.0': 'ПР225-24.1210.02',
  'pr103-24.1610.03.x.0': 'ПР103-24.1610.03'
} as const;

const plcs = computed(() => plcStore.allPlcs);
const searchQuery = ref('');
const searchStr = ref('');
const selectedPlcId = ref<number | null>(null);
const isLoading = ref(false);
const isSaving = ref(false);
const isShowConfirm = ref(false);

const filteredPlcs = computed(() => {
  const q = searchStr.value.trim().toLowerCase();
  if (!q) return plcs.value;

  return plcs.value.filter(
    plc =>
      plc.name.toLowerCase().includes(q) || plc.ip.toLowerCase().includes(q)
  );
});

const modalState = reactive<{
  open: boolean;
  mode: 'create' | 'edit';
  editId: number | null;
  form: IPlcPayload;
}>({
  open: false,
  mode: 'create',
  editId: null,
  form: {
    name: '',
    ip: '',
    port: 502,
    inputProfile: 'pr225-24.1210.02.x.0'
  }
});

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const onSearch = (value: string) => {
  searchStr.value = value;
};

const selectPlc = (id: number) => {
  selectedPlcId.value = selectedPlcId.value === id ? null : id;
};

const resetForm = () => {
  modalState.form.name = '';
  modalState.form.ip = '';
  modalState.form.port = 502;
  modalState.form.inputProfile = 'pr225-24.1210.02.x.0';
};

const handleCreate = () => {
  modalState.mode = 'create';
  modalState.editId = null;
  resetForm();
  modalState.open = true;
};

const handleEdit = () => {
  if (!selectedPlcId.value) return;

  const plc = plcStore.getPlcById(selectedPlcId.value);
  if (!plc) return;

  modalState.mode = 'edit';
  modalState.editId = plc.id;
  modalState.form.name = plc.name;
  modalState.form.ip = plc.ip;
  modalState.form.port = plc.port;
  modalState.form.inputProfile = plc.inputProfile;
  modalState.open = true;
};

const closeModal = () => {
  modalState.open = false;
};

const savePlc = async (payload: IPlcPayload) => {
  if (!payload.name.trim() || !payload.ip.trim()) return;
  if (isSaving.value) return;

  isSaving.value = true;

  try {
    if (modalState.mode === 'create') {
      const plc = await plcApi.createPlc(payload);
      plcStore.upsertPlc(plc);
      selectedPlcId.value = plc.id;
      showMessage('', 'ПЛК создан', 's');
    } else if (modalState.mode === 'edit' && modalState.editId) {
      const plc = await plcApi.updatePlc(modalState.editId, payload);
      plcStore.upsertPlc(plc);
      selectedPlcId.value = plc.id;
      showMessage('', 'ПЛК обновлен', 's');
    }

    closeModal();
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось сохранить ПЛК'), 'e');
  } finally {
    isSaving.value = false;
  }
};

const handleDelete = () => {
  if (!selectedPlcId.value) return;
  isShowConfirm.value = true;
};

const hideConfirm = () => {
  isShowConfirm.value = false;
};

const confirmDelete = async () => {
  if (!selectedPlcId.value) return;
  if (isSaving.value) return;

  isSaving.value = true;

  try {
    await plcApi.deletePlc(selectedPlcId.value);
    plcStore.deletePlc(selectedPlcId.value);
    selectedPlcId.value = null;
    isShowConfirm.value = false;
    showMessage('', 'ПЛК удален', 's');
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось удалить ПЛК'), 'e');
  } finally {
    isSaving.value = false;
  }
};

const loadPlcs = async () => {
  if (isLoading.value) return;

  isLoading.value = true;

  try {
    const plcList = await plcApi.fetchPlcs();
    plcStore.setPlcs(plcList);

    if (
      selectedPlcId.value &&
      !plcList.some(plc => plc.id === selectedPlcId.value)
    ) {
      selectedPlcId.value = null;
    }
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось загрузить ПЛК'), 'e');
  } finally {
    isLoading.value = false;
  }
};

onMounted(loadPlcs);
</script>

<style scoped>
.plc-page__content {
  position: relative;
  display: flex;
  gap: 20px;
}

.plc-page__column {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
  max-width: 600px;
}

.plc-page__list-wrapper {
  padding: 15px 3px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  border-radius: 5px;
  background-color: var(--white);
}

.plc-page__table {
  height: calc(100vh - 331px);
}

.plc-page__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.plc-page__cell:first-child {
  width: 64px;
  text-align: center;
}

.plc-page__cell:nth-child(2) {
  width: 160px;
}

.plc-page__cell:nth-child(3) {
  width: 160px;
}

.plc-page__cell:nth-child(4) {
  width: auto;
}

.plc-page__search {
  max-height: 40px;
}

:deep(.table__search-th) {
  --th-vertical-padding: 4.5px;
}

.plc-page__row {
  cursor: pointer;
}

.plc-page__row_active {
  background-color: var(--primary-hover-light-color);
}

.plc-page__td {
  hyphens: auto;
}

.plc-page__td_center {
  text-align: center;
}

.plc-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}

.plc-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.plc-page__button-icon {
  display: flex;
}
</style>
