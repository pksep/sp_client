<template>
  <BasePage class="operations-page" data-testid="OperationsPage">
    <template #title>Действия</template>

    <template #default>
      <div class="operations-page__content">
        <div class="operations-page__column">
          <div class="operations-page__list-wrapper">
            <YTableNew
              class="operations-page__table"
              is-show-vertical-scroll
              @unmount-scroll="() => {}"
            >
              <template #head>
                <YHeadTableRowNew class="operations-page__head-row">
                  <YTableTh class="operations-page__th operations-page__cell">
                    №
                  </YTableTh>

                  <YTableTh class="operations-page__th operations-page__cell">
                    Название
                  </YTableTh>

                  <YTableTh class="operations-page__th operations-page__cell">
                    Описание
                  </YTableTh>
                </YHeadTableRowNew>
              </template>

              <template #search>
                <YSearch
                  v-model="searchQuery"
                  class="operations-page__search"
                  placeholder="Поиск по названию"
                  show-history
                  @enter="onSearch"
                />
              </template>

              <template #body>
                <YTableRowNew
                  v-for="(op, index) in filteredOperations"
                  :key="op.id"
                  class="operations-page__row settings-record-row"
                  :class="{
                    'operations-page__row_active': selectedOperationId === op.id
                  }"
                  :data-testid="`OperationsPage-Row-${op.id}`"
                  @click="selectOperation(op.id)"
                >
                  <YTableTd
                    class="operations-page__td operations-page__cell operations-page__td_center"
                  >
                    {{ index + 1 }}
                  </YTableTd>

                  <YTableTd class="operations-page__td operations-page__cell">
                    {{ op.name }}
                  </YTableTd>

                  <YTableTd class="operations-page__td operations-page__cell">
                    {{ op.description }}
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>
          </div>

          <!-- Кнопки -->
          <div class="operations-page__buttons">
            <YButton
              class="operations-page__button"
              data-testid="OperationsPage-CreateBtn"
              size="small"
              @click="handleCreate"
            >
              <template #left-icon>
                <YIcon
                  class="operations-page__button-icon"
                  name="plus16"
                  :height="16"
                  :width="16"
                />
              </template>

              <template #default> Создать </template>
            </YButton>

            <YButton
              class="operations-page__button"
              data-testid="OperationsPage-EditBtn"
              size="small"
              :disabled="!selectedOperationId"
              @click="handleEdit"
            >
              <template #left-icon>
                <YIcon name="editing" :height="16" :width="16" />
              </template>

              <template #default> Редактировать</template>
            </YButton>

            <YButton
              class="operations-page__button"
              data-testid="OperationsPage-DeleteBtn"
              size="small"
              :disabled="!selectedOperationId"
              @click="handleDelete"
            >
              <template #left-icon>
                <YIcon name="archive" :height="16" :width="16" />
              </template>

              <template #default> Удалить</template>
            </YButton>
          </div>
        </div>
      </div>

      <OperationEditModal
        v-if="modalState.open"
        data-testid-prefix="OperationsModal"
        wide
        :form="modalState.form"
        :show="modalState.open"
        :title="
          modalState.mode === 'create'
            ? 'Создание действия'
            : 'Редактирование действия'
        "
        @close="closeModal"
        @save="saveOperation"
      />

      <!-- ══════════ Подтверждение удаления ══════════ -->
      <ModalConfirm
        :open="isShowConfirm"
        @unmount-close="hideConfirm"
        @unmount-confirm="confirmDelete"
      >
        <template #title>Удалить действие</template>
        Вы уверены, что хотите удалить действие?
      </ModalConfirm>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue';
import {
  TableNew as YTableNew,
  HeadTableRowNew as YHeadTableRowNew,
  TableRowNew as YTableRowNew,
  TableTh as YTableTh,
  TableTd as YTableTd,
  Button as YButton,
  Icon as YIcon,
  Search as YSearch
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import OperationEditModal from '@/views/Settings/components/OperationEditModal.vue';
import useOperationsApi from '@/api/operations';
import useVariablesApi from '@/api/variables';
import { useOperationVariableStore } from '@/stores/operation-variable';
import { showMessage } from '@/utils';
import { isDelayOperation } from '@/utils/operation';
import type { IOperationVariable } from '@/stores/interfaces/operation';

defineOptions({ name: 'OperationsPage' });

const store = useOperationVariableStore();
const operationsApi = useOperationsApi();
const variablesApi = useVariablesApi();

type IVariableRow = IOperationVariable;
const operations = computed(() =>
  store.allOperations.filter(operation => !isDelayOperation(operation))
);
const searchQuery = ref('');
const searchStr = ref('');
const selectedOperationId = ref<number | null>(null);
const isLoading = ref(false);
const isSaving = ref(false);

const variablesByRegisterAddress = computed(
  () =>
    new Map(
      store.allVariables.map(variable => [
        variable.registerAddress,
        variable.id
      ])
    )
);

const filteredOperations = computed(() => {
  const q = searchStr.value.trim().toLowerCase();
  if (!q) return operations.value;
  return operations.value.filter(op => op.name.toLowerCase().includes(q));
});

const onSearch = (value: string) => {
  searchStr.value = value;
};

const selectOperation = (id: number) => {
  selectedOperationId.value = selectedOperationId.value === id ? null : id;
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

// ─── Модальное окно редактирования ───────────────────────────────────────
const modalState = reactive<{
  open: boolean;
  mode: 'create' | 'edit';
  editId: number | null;
  form: {
    name: string;
    description: string;
    resultVariables: IVariableRow[];
    characteristicVariables: IVariableRow[];
  };
}>({
  open: false,
  mode: 'create',
  editId: null,
  form: {
    name: '',
    description: '',
    resultVariables: [],
    characteristicVariables: []
  }
});

const resetForm = () => {
  modalState.form.name = '';
  modalState.form.description = '';
  modalState.form.resultVariables = [];
  modalState.form.characteristicVariables = [];
};

const handleCreate = () => {
  modalState.mode = 'create';
  modalState.editId = null;
  resetForm();
  modalState.open = true;
};

const handleEdit = () => {
  if (!selectedOperationId.value) return;
  const op = operations.value.find(o => o.id === selectedOperationId.value);
  if (!op) return;

  modalState.mode = 'edit';
  modalState.editId = op.id;
  modalState.form.name = op.name;
  modalState.form.description = op.description;
  modalState.form.resultVariables = op.resultVariables
    ? op.resultVariables.map(v => ({ ...v }))
    : [];
  modalState.form.characteristicVariables = op.characteristicVariables
    ? op.characteristicVariables.map(v => ({ ...v }))
    : [];
  modalState.open = true;
};

const closeModal = () => {
  modalState.open = false;
};

const saveOperation = async (data: {
  name: string;
  description: string;
  resultVariables: IVariableRow[];
  characteristicVariables: IVariableRow[];
}) => {
  if (!data.name.trim()) return;
  if (isSaving.value) return;

  isSaving.value = true;

  try {
    const currentOperation = modalState.editId
      ? store.getOperationById(modalState.editId)
      : null;
    const payload = {
      name: data.name.trim(),
      description: data.description,
      resultVariables: data.resultVariables.map(v => ({ ...v })),
      characteristicVariables: data.characteristicVariables.map(v => ({
        ...v
      })),
      compareAssignments: currentOperation?.compareAssignments?.map(item => ({
        ...item
      })),
      waitAssignments: currentOperation?.waitAssignments?.map(item => ({
        ...item
      }))
    };

    if (modalState.mode === 'create') {
      const operation = await operationsApi.createOperation(
        payload,
        variablesByRegisterAddress.value
      );
      store.upsertOperation(operation);
      selectedOperationId.value = operation.id;
      showMessage('', 'Действие создано', 's');
    } else if (modalState.mode === 'edit' && modalState.editId) {
      const operation = await operationsApi.updateOperation(
        modalState.editId,
        payload,
        variablesByRegisterAddress.value
      );
      store.upsertOperation(operation);
      selectedOperationId.value = operation.id;
      showMessage('', 'Действие обновлено', 's');
    }

    closeModal();
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось сохранить действие'),
      'e'
    );
  } finally {
    isSaving.value = false;
  }
};

// ─── Удаление ───────────────────────────────────────────────────────────
const isShowConfirm = ref(false);

const handleDelete = () => {
  if (!selectedOperationId.value) return;
  isShowConfirm.value = true;
};

const hideConfirm = () => {
  isShowConfirm.value = false;
};

const confirmDelete = async () => {
  if (!selectedOperationId.value) return;
  if (isSaving.value) return;

  isSaving.value = true;

  try {
    await operationsApi.deleteOperation(selectedOperationId.value);
    store.deleteOperation(selectedOperationId.value);
    selectedOperationId.value = null;
    isShowConfirm.value = false;
    showMessage('', 'Действие удалено', 's');
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось удалить действие'), 'e');
  } finally {
    isSaving.value = false;
  }
};

const loadOperationsPageData = async () => {
  if (isLoading.value) return;

  isLoading.value = true;

  try {
    const [variables, operationsList] = await Promise.all([
      variablesApi.fetchVariables(),
      operationsApi.fetchOperations()
    ]);

    store.setVariables(variables);
    store.setOperations(operationsList);

    if (
      selectedOperationId.value &&
      !operationsList.some(
        operation => operation.id === selectedOperationId.value
      )
    ) {
      selectedOperationId.value = null;
    }
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось загрузить действия'),
      'e'
    );
  } finally {
    isLoading.value = false;
  }
};

onMounted(loadOperationsPageData);
</script>

<style scoped>
.operations-page__content {
  position: relative;
  display: flex;
  gap: 20px;
}

.operations-page__column {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
  max-width: 600px;
}

.operations-page__list-wrapper {
  padding: 15px 3px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  border-radius: 5px;
  background-color: var(--white);
}

.operations-page__table {
  height: calc(100vh - 331px);
}

.operations-page__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.operations-page__cell:first-child {
  width: 64px;
  text-align: center;
}

.operations-page__cell:nth-child(2) {
  width: 160px;
}

.operations-page__cell:nth-child(3) {
  width: auto;
}

.operations-page__search {
  max-height: 40px;
}

:deep(.table__search-th) {
  --th-vertical-padding: 4.5px;
}

.operations-page__row {
  cursor: pointer;
}

.operations-page__row_active {
  background-color: var(--primary-hover-light-color);
}

.operations-page__td {
  hyphens: auto;
}

.operations-page__td_center {
  text-align: center;
}

/* ══════════════════════════ BUTTONS ════════════════════════════════════════ */
.operations-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}

.operations-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.operations-page__button-icon {
  display: flex;
}
</style>
