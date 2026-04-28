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
                  class="operations-page__row"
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

      <!-- ══════════ Модальное окно создания / редактирования ══════════ -->
      <ModalRight
        v-if="modalState.open"
        class="operations-modal"
        :open="modalState.open"
        @unmount-close="closeModal"
      >
        <template #title>
          {{
            modalState.mode === 'create'
              ? 'Создание действия'
              : 'Редактирование действия'
          }}
        </template>

        <template #default>
          <!-- Название -->
          <div class="operations-modal__field">
            <div class="operations-modal__label">Название</div>
            <YInput
              v-model="modalState.form.name"
              class="minor"
              data-testid="OperationsModal-Name"
              placeholder="Введите название"
            />
          </div>

          <!-- Описание -->
          <div class="operations-modal__field">
            <div class="operations-modal__label">Описание</div>
            <YTextarea
              v-model="modalState.form.description"
              class="operations-modal__textarea"
              data-testid="OperationsModal-Description"
              placeholder="Введите описание"
              type="minor"
            />
          </div>

          <div
            v-for="section in variableSections"
            :key="section.key"
            class="operations-modal__variables"
          >
            <h3
              class="editor__specification-headings operations-modal__variables-title"
            >
              {{ section.title }}
            </h3>
            <div class="table-yui-kit__border">
              <table class="table-yui-kit">
                <thead>
                  <tr class="table-yui-kit__tr">
                    <th class="table-yui-kit__th colored" width="5%"></th>
                    <th class="table-yui-kit__th colored" width="20%">
                      <YTooltip
                        hint="Наименование"
                        position="top-center"
                        type="white"
                      >
                        Наименование
                      </YTooltip>
                    </th>
                    <th class="table-yui-kit__th colored" width="20%">
                      <YTooltip
                        hint="Описание"
                        position="top-center"
                        type="white"
                      >
                        Описание
                      </YTooltip>
                    </th>
                    <th class="table-yui-kit__th colored" width="15%">
                      <YTooltip
                        hint="Значение"
                        position="top-center"
                        type="white"
                      >
                        Значение
                      </YTooltip>
                    </th>
                    <th class="table-yui-kit__th colored" width="10%">
                      <YTooltip
                        hint="Изменяемое"
                        position="top-center"
                        type="white"
                      >
                        Изменяемое
                      </YTooltip>
                    </th>
                    <th class="table-yui-kit__th colored" width="5%"></th>
                  </tr>
                </thead>

                <Draggable
                  class="table-yui-kit__body"
                  group="variables"
                  handle=".drag-handle_active"
                  item-key="registerAddress"
                  tag="tbody"
                  :list="modalState.form[section.listKey]"
                >
                  <template #item="{ element: v, index: inx }">
                    <tr class="table-yui-kit__tr">
                      <td
                        class="table-yui-kit__td drag-handle drag-handle_active"
                        :data-testid="`OperationsModal-${section.testIdPrefix}Drag-${inx}`"
                      >
                        <YIcon color="var(--text-light-color)" name="move" />
                      </td>
                      <td
                        class="table-yui-kit__td left operations-modal__td-name"
                      >
                        {{ v.name }}
                      </td>
                      <td
                        class="table-yui-kit__td left operations-modal__td-desc"
                      >
                        {{ v.description }}
                      </td>
                      <td class="table-yui-kit__td">
                        <YInputNumber
                          v-model="v.value"
                          class="minor table-input operations-modal__value-input"
                          size="small"
                          :data-testid="`OperationsModal-${section.testIdPrefix}Value-${inx}`"
                          :min="0"
                        />
                      </td>
                      <td class="table-yui-kit__td table-yui-kit__td_center">
                        <YCheckbox
                          v-model="v.editable"
                          :data-testid="`OperationsModal-${section.testIdPrefix}Editable-${inx}`"
                        />
                      </td>
                      <td class="table-yui-kit__td table-yui-kit__td_button">
                        <YButton
                          class="delete-button"
                          size="small"
                          type="ghost"
                          :data-testid="`OperationsModal-${section.testIdPrefix}Delete-${inx}`"
                          @click="removeVariable(section.listKey, inx)"
                        >
                          <YIcon name="delete-small" />
                        </YButton>
                      </td>
                    </tr>
                  </template>
                </Draggable>

                <tbody>
                  <tr class="table-yui-kit__tr table-yui-kit__tr_separator">
                    <td class="table-yui-kit__td_separator" colspan="6"></td>
                  </tr>
                  <tr class="table-yui-kit__tr">
                    <td class="table-yui-kit__td_buttons" colspan="6">
                      <div class="characteristic__buttons">
                        <YButton
                          size="small"
                          type="ghost"
                          :data-testid="`OperationsModal-Add${section.testIdPrefix}`"
                          @click="openAddVariablePopup(section.listKey)"
                        >
                          <YIcon height="16" name="plus16" width="16" />
                          Добавить
                        </YButton>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>

        <template #bottom>
          <div class="operations-modal__buttons">
            <YButton
              data-testid="OperationsModal-Cancel"
              type="outline"
              @click="closeModal"
            >
              Отменить
            </YButton>

            <YButton data-testid="OperationsModal-Save" @click="saveOperation">
              Сохранить
            </YButton>
          </div>
        </template>
      </ModalRight>

      <!-- ══════════ Модальное окно выбора переменной ══════════ -->
      <YModal
        v-if="addVariablePopup.show"
        class="var-add-modal"
        data-testid="OperationsModal-AddVariableModal"
        :open="addVariablePopup.open"
        @close="closeAddVariablePopup"
      >
        <div class="var-add-modal__content">
          <div class="var-add-modal__main">
            <h3 data-testid="OperationsModal-AddVariableTitle">
              Добавить переменную
            </h3>

            <YTableNew
              class="var-add-modal__table"
              is-show-vertical-scroll
              @unmount-scroll="() => {}"
            >
              <template #head>
                <YHeadTableRowNew class="var-add-modal__head-row">
                  <YTableTh class="var-add-modal__th var-add-modal__cell">
                    №
                  </YTableTh>
                  <YTableTh class="var-add-modal__th var-add-modal__cell">
                    Название
                  </YTableTh>
                  <YTableTh class="var-add-modal__th var-add-modal__cell">
                    Описание
                  </YTableTh>
                  <YTableTh class="var-add-modal__th var-add-modal__cell">
                    Адрес регистра
                  </YTableTh>
                </YHeadTableRowNew>
              </template>

              <template #search>
                <YSearch
                  v-model="addVariablePopup.search"
                  data-testid="OperationsModal-AddVariableSearch"
                  placeholder="Поиск по названию"
                  show-history
                  @enter="(v: string) => (addVariablePopup.search = v)"
                />
              </template>

              <template #body>
                <YTableRowNew
                  v-for="(v, index) in filteredAvailableVariables"
                  :key="v.id"
                  class="var-add-modal__row"
                  :class="{
                    'var-add-modal__row_active':
                      addVariablePopup.selectedId === v.id
                  }"
                  :data-testid="`OperationsModal-AddVariableRow-${v.id}`"
                  @click="addVariablePopup.selectedId = v.id"
                >
                  <YTableTd
                    class="var-add-modal__cell var-add-modal__cell_center"
                  >
                    {{ index + 1 }}
                  </YTableTd>
                  <YTableTd class="var-add-modal__cell">{{ v.name }}</YTableTd>
                  <YTableTd class="var-add-modal__cell">
                    {{ v.description }}
                  </YTableTd>
                  <YTableTd
                    class="var-add-modal__cell var-add-modal__cell_center"
                  >
                    {{ v.registerAddress }}
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>
          </div>

          <div class="var-add-modal__footer">
            <div class="var-add-modal__buttons">
              <YButton
                data-testid="OperationsModal-AddVariableCancel"
                type="outline"
                @click="closeAddVariablePopup"
              >
                Отменить
              </YButton>
              <YButton
                data-testid="OperationsModal-AddVariableConfirm"
                :disabled="!addVariablePopup.selectedId"
                @click="confirmAddVariable"
              >
                Добавить
              </YButton>
            </div>
          </div>
        </div>
      </YModal>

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
import Draggable from 'vuedraggable';
import {
  TableNew as YTableNew,
  HeadTableRowNew as YHeadTableRowNew,
  TableRowNew as YTableRowNew,
  TableTh as YTableTh,
  TableTd as YTableTd,
  Button as YButton,
  Icon as YIcon,
  Search as YSearch,
  Modal as YModal,
  Textarea as YTextarea,
  Input as YInput,
  InputNumber as YInputNumber,
  Checkbox as YCheckbox
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import ModalRight from '@/UI/ModalRight.vue';
import useOperationsApi from '@/api/operations';
import useVariablesApi from '@/api/variables';
import { useOperationVariableStore } from '@/stores/operation-variable';
import { showMessage } from '@/utils';
import type { IOperationVariable } from '@/stores/interfaces/operation';

defineOptions({ name: 'OperationsPage' });

const store = useOperationVariableStore();
const operationsApi = useOperationsApi();
const variablesApi = useVariablesApi();

type IVariableRow = IOperationVariable;
const variableSections = [
  {
    key: 'result',
    title: 'Переменные (Результат)',
    testIdPrefix: 'VarResult',
    listKey: 'resultVariables'
  },
  {
    key: 'characteristics',
    title: 'Переменные (Характеристики)',
    testIdPrefix: 'VarCharacteristics',
    listKey: 'characteristicVariables'
  }
] as const;

const operations = computed(() => store.allOperations);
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

const removeVariable = (
  listKey: 'resultVariables' | 'characteristicVariables',
  inx: number
) => {
  modalState.form[listKey].splice(inx, 1);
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

const saveOperation = async () => {
  if (!modalState.form.name.trim()) return;
  if (isSaving.value) return;

  isSaving.value = true;

  try {
    const currentOperation = modalState.editId
      ? store.getOperationById(modalState.editId)
      : null;
    const payload = {
      name: modalState.form.name.trim(),
      description: modalState.form.description,
      resultVariables: modalState.form.resultVariables.map(v => ({ ...v })),
      characteristicVariables: modalState.form.characteristicVariables.map(
        v => ({ ...v })
      ),
      compareAssignments: currentOperation?.compareAssignments?.map(item => ({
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

// ─── Модальное окно выбора переменной ────────────────────────────────────
const addVariablePopup = reactive({
  show: false,
  open: false,
  search: '',
  selectedId: null as number | null,
  targetList: 'resultVariables' as 'resultVariables' | 'characteristicVariables'
});

const filteredAvailableVariables = computed(() => {
  const q = addVariablePopup.search.trim().toLowerCase();
  const vars = store.allVariables;
  if (!q) return vars;
  return vars.filter(
    v =>
      v.name.toLowerCase().includes(q) ||
      v.description.toLowerCase().includes(q)
  );
});

const openAddVariablePopup = (
  targetList: 'resultVariables' | 'characteristicVariables'
) => {
  addVariablePopup.search = '';
  addVariablePopup.selectedId = null;
  addVariablePopup.targetList = targetList;
  addVariablePopup.show = true;
  setTimeout(() => {
    addVariablePopup.open = true;
  }, 10);
};

const closeAddVariablePopup = () => {
  addVariablePopup.open = false;
  addVariablePopup.search = '';
  addVariablePopup.selectedId = null;
  setTimeout(() => {
    addVariablePopup.show = false;
  }, 300);
};

const confirmAddVariable = () => {
  if (!addVariablePopup.selectedId) return;
  const v = store.getVariableById(addVariablePopup.selectedId);
  if (!v) return;

  const targetVariables = modalState.form[addVariablePopup.targetList];
  const alreadyAdded = targetVariables.some(
    item => item.registerAddress === v.registerAddress
  );
  if (alreadyAdded) {
    closeAddVariablePopup();
    return;
  }

  targetVariables.push({
    variableId: v.id,
    name: v.name,
    description: v.description,
    registerAddress: v.registerAddress,
    value: 0,
    editable: true
  });

  closeAddVariablePopup();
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
  height: calc(100vh - 290px);
}

.operations-page__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.operations-page__cell:first-child {
  width: 56px;
  text-align: center;
}

.operations-page__cell:nth-child(2) {
  width: 25%;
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

/* ══════════════════════════ MODAL ══════════════════════════════════════ */
.operations-modal {
  width: 75vw;

  & :deep(.modal-yui-kit__modal-content) {
    width: 75vw;
  }
}

.operations-modal__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.operations-modal__label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

:deep(fieldset.operations-modal__textarea textarea.input-yui-kit__input) {
  height: 110px;
  color: #181818;
}

.operations-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

/* ══════════════════════════ VARIABLES TABLE ═════════════════════════════════ */
.operations-modal__variables {
  margin-top: 8px;

  & h3 {
    margin: 0 0 15px;
    font-size: 18px;
  }
}

div.table-yui-kit__border {
  margin-top: 15px;
}

table.table-yui-kit {
  margin: 0;
  border: none;
  font-size: 14px;
  table-layout: fixed;
  width: 100%;
}

table.table-yui-kit th.table-yui-kit__th {
  white-space: normal;
  word-wrap: break-word;
  overflow-wrap: break-word;
  overflow: hidden;
  padding: 0 8px;
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 4.5px 8px;

  &.left {
    text-align: left;
  }

  & button.button-yui-kit {
    padding: 2px;

    & .icon-yui-kit {
      color: var(--color, var(--error-color));
    }
  }

  & .disabled-yui-kit {
    background-color: transparent;

    & .icon-yui-kit {
      --color: var(--text-light-color);
    }
  }
}

table.table-yui-kit td.table-yui-kit__td.table-yui-kit__td_button {
  text-align: center;
}

table.table-yui-kit td.table-yui-kit__td.table-yui-kit__td_center {
  text-align: center;
  vertical-align: middle;
}

table.table-yui-kit tr.table-yui-kit__tr:hover {
  --background: var(--white);
  cursor: default;
}

table.table-yui-kit thead tr.table-yui-kit__tr {
  height: 40px;
}

tr.table-yui-kit__tr:hover:has(td.table-yui-kit__td_buttons) {
  --background: var(--white);
}

.table-yui-kit__td_buttons {
  border: none;
  text-align: center;
  vertical-align: middle;
}

.characteristic__buttons {
  display: grid;
  justify-items: center;

  & > button {
    width: 241px;
    justify-content: center;
  }
}

.delete-button {
  min-height: 30px;
  margin: auto;
}

.drag-handle {
  color: var(--border-color);
  cursor: default;
}

.drag-handle_active {
  cursor: move;
  color: var(--text-light-color);
}

.operations-modal__td-name {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.operations-modal__td-desc {
  max-width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:deep(fieldset.input-yui-kit.operations-modal__value-input) {
  min-height: 30px !important;
  height: 30px !important;
}

:deep(
    fieldset.input-yui-kit.operations-modal__value-input .input-yui-kit__input
  ) {
  height: 30px !important;
  padding: 5px 30px 5px 14px !important;
}

.table-yui-kit__td_separator {
  border: none;
  height: 1px;
  padding: 0;
  background-color: var(--border-color, #dfe7f2);
}

.table-yui-kit__tr_separator {
  height: 1px;
}

/* ══════════════════════════ ADD VARIABLE MODAL ═══════════════════════════ */
.var-add-modal {
  overflow-y: auto;
  width: 700px;

  & :deep(.modal-yui-kit__modal-content) {
    width: 700px;
  }
}

.var-add-modal__content {
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 30px;
  height: 100%;
}

.var-add-modal__main {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.var-add-modal__main h3 {
  margin: 0 0 15px;
  font-weight: bold;
  font-size: 20px;
}

.var-add-modal__table {
  flex: 1;
}

.var-add-modal__table {
  flex: 1;
}

.var-add-modal__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.var-add-modal__cell:first-child {
  width: 56px;
  text-align: center;
}

.var-add-modal__cell:nth-child(2) {
  width: 25%;
}

.var-add-modal__cell:nth-child(3) {
  width: auto;
}

.var-add-modal__cell:nth-child(4) {
  width: 120px;
}

.var-add-modal__cell_center {
  text-align: center;
}

.var-add-modal__row {
  cursor: pointer;
  transition: background-color 0.15s;
}

.var-add-modal__row:hover {
  background-color: var(--primary-hover-light-color, #f0f4ff);
}

.var-add-modal__row_active {
  background-color: var(--primary-hover-light-color, #e8eeff) !important;
}

.var-add-modal__footer {
  position: sticky;
  bottom: 30px;
  background-color: var(--white);
}

.var-add-modal__buttons {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  border-radius: 5px;
}

:deep(.var-add-modal .table__search-th) {
  --th-vertical-padding: 4.5px;
}
</style>
