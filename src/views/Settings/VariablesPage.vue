<template>
  <BasePage class="variables-page" data-testid="VariablesPage">
    <template #title>Переменные</template>

    <template #default>
      <div class="variables-page__content">
        <div class="variables-page__column">
          <div class="variables-page__list-wrapper">
            <YTableNew
              class="variables-page__table"
              is-show-vertical-scroll
              @unmount-scroll="() => {}"
            >
              <template #head>
                <YHeadTableRowNew class="variables-page__head-row">
                  <YTableTh class="variables-page__th variables-page__cell">
                    №
                  </YTableTh>

                  <YTableTh class="variables-page__th variables-page__cell">
                    Название
                  </YTableTh>

                  <YTableTh class="variables-page__th variables-page__cell">
                    Описание
                  </YTableTh>

                  <YTableTh class="variables-page__th variables-page__cell">
                    Адрес регистра
                  </YTableTh>
                </YHeadTableRowNew>
              </template>

              <template #search>
                <YSearch
                  v-model="searchQuery"
                  class="variables-page__search"
                  placeholder="Поиск по названию"
                  show-history
                  @enter="onSearch"
                />
              </template>

              <template #body>
                <YTableRowNew
                  v-for="(v, index) in filteredVariables"
                  :key="v.id"
                  class="variables-page__row"
                  :class="{
                    'variables-page__row_active': selectedVariableId === v.id
                  }"
                  :data-testid="`VariablesPage-Row-${v.id}`"
                  @click="selectVariable(v.id)"
                >
                  <YTableTd
                    class="variables-page__td variables-page__cell variables-page__td_center"
                  >
                    {{ index + 1 }}
                  </YTableTd>

                  <YTableTd class="variables-page__td variables-page__cell">
                    {{ v.name }}
                  </YTableTd>

                  <YTableTd class="variables-page__td variables-page__cell">
                    {{ v.description }}
                  </YTableTd>

                  <YTableTd
                    class="variables-page__td variables-page__cell variables-page__td_center"
                  >
                    {{ v.registerAddress }}
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>
          </div>

          <div class="variables-page__buttons">
            <YButton
              class="variables-page__button"
              data-testid="VariablesPage-CreateBtn"
              size="small"
              @click="handleCreate"
            >
              <template #left-icon>
                <YIcon
                  class="variables-page__button-icon"
                  name="plus16"
                  :height="16"
                  :width="16"
                />
              </template>

              <template #default>Создать</template>
            </YButton>

            <YButton
              class="variables-page__button"
              data-testid="VariablesPage-EditBtn"
              size="small"
              :disabled="!selectedVariableId"
              @click="handleEdit"
            >
              <template #left-icon>
                <YIcon name="editing" :height="16" :width="16" />
              </template>

              <template #default>Редактировать</template>
            </YButton>

            <YButton
              class="variables-page__button"
              data-testid="VariablesPage-DeleteBtn"
              size="small"
              :disabled="!selectedVariableId"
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

      <ModalRight
        v-if="modalState.open"
        class="variables-modal"
        :open="modalState.open"
        @unmount-close="closeModal"
      >
        <template #title>
          {{
            modalState.mode === 'create'
              ? 'Создание переменной'
              : 'Редактирование переменной'
          }}
        </template>

        <template #default>
          <div class="variables-modal__field">
            <div class="variables-modal__label">Название</div>
            <YInput
              v-model="modalState.form.name"
              class="minor"
              data-testid="VariablesModal-Name"
              placeholder="Введите название"
            />
          </div>

          <div class="variables-modal__field">
            <div class="variables-modal__label">Описание</div>
            <YTextarea
              v-model="modalState.form.description"
              class="variables-modal__textarea"
              data-testid="VariablesModal-Description"
              placeholder="Введите описание"
              type="minor"
            />
          </div>

          <div class="variables-modal__field">
            <div class="variables-modal__label">Адрес регистра</div>
            <YInputNumber
              v-model="modalState.form.registerAddress"
              class="variables-modal__input"
              data-testid="VariablesModal-RegisterAddress"
              size="small"
              :min="0"
            />
          </div>
        </template>

        <template #bottom>
          <div class="variables-modal__buttons">
            <YButton
              data-testid="VariablesModal-Cancel"
              type="outline"
              @click="closeModal"
            >
              Отменить
            </YButton>

            <YButton data-testid="VariablesModal-Save" @click="saveVariable">
              Сохранить
            </YButton>
          </div>
        </template>
      </ModalRight>

      <ModalConfirm
        :open="isShowConfirm"
        @unmount-close="hideConfirm"
        @unmount-confirm="confirmDelete"
      >
        <template #title>Удалить переменную</template>
        Вы уверены, что хотите удалить переменную?
      </ModalConfirm>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue';
import {
  TableNew as YTableNew,
  HeadTableRowNew as YHeadTableRowNew,
  TableRowNew as YTableRowNew,
  TableTh as YTableTh,
  TableTd as YTableTd,
  Button as YButton,
  Icon as YIcon,
  Search as YSearch,
  Input as YInput,
  InputNumber as YInputNumber,
  Textarea as YTextarea
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import { useOperationVariableStore } from '@/stores/operation-variable';

defineOptions({ name: 'VariablesPage' });

const store = useOperationVariableStore();

const variables = computed(() => store.allVariables);
const searchQuery = ref('');
const searchStr = ref('');
const selectedVariableId = ref<number | null>(null);

const filteredVariables = computed(() => {
  const q = searchStr.value.trim().toLowerCase();
  if (!q) return variables.value;
  return variables.value.filter(v => v.name.toLowerCase().includes(q));
});

const onSearch = (value: string) => {
  searchStr.value = value;
};

const selectVariable = (id: number) => {
  selectedVariableId.value = selectedVariableId.value === id ? null : id;
};

const modalState = reactive<{
  open: boolean;
  mode: 'create' | 'edit';
  editId: number | null;
  form: {
    name: string;
    description: string;
    registerAddress: number;
  };
}>({
  open: false,
  mode: 'create',
  editId: null,
  form: {
    name: '',
    description: '',
    registerAddress: 0
  }
});

const resetForm = () => {
  modalState.form.name = '';
  modalState.form.description = '';
  modalState.form.registerAddress = 0;
};

const handleCreate = () => {
  modalState.mode = 'create';
  modalState.editId = null;
  resetForm();
  modalState.open = true;
};

const handleEdit = () => {
  if (!selectedVariableId.value) return;
  const v = store.getVariableById(selectedVariableId.value);
  if (!v) return;

  modalState.mode = 'edit';
  modalState.editId = v.id;
  modalState.form.name = v.name;
  modalState.form.description = v.description;
  modalState.form.registerAddress = v.registerAddress;
  modalState.open = true;
};

const closeModal = () => {
  modalState.open = false;
};

const saveVariable = () => {
  if (!modalState.form.name.trim()) return;

  if (modalState.mode === 'create') {
    store.addVariable({
      name: modalState.form.name,
      description: modalState.form.description,
      registerAddress: modalState.form.registerAddress
    });
    showMessage('', 'Переменная создана', 's');
  } else if (modalState.mode === 'edit' && modalState.editId) {
    store.updateVariable(modalState.editId, {
      name: modalState.form.name,
      description: modalState.form.description,
      registerAddress: modalState.form.registerAddress
    });
    showMessage('', 'Переменная обновлена', 's');
  }

  closeModal();
};

const isShowConfirm = ref(false);

const handleDelete = () => {
  if (!selectedVariableId.value) return;
  isShowConfirm.value = true;
};

const hideConfirm = () => {
  isShowConfirm.value = false;
};

const confirmDelete = () => {
  if (!selectedVariableId.value) return;
  store.deleteVariable(selectedVariableId.value);
  selectedVariableId.value = null;
  isShowConfirm.value = false;
  showMessage('', 'Переменная удалена', 's');
};
</script>

<style scoped>
.variables-page__content {
  position: relative;
  display: flex;
  gap: 20px;
}

.variables-page__column {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
}

.variables-page__list-wrapper {
  padding: 15px 3px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  border-radius: 5px;
  background-color: var(--white);
}

.variables-page__table {
  height: calc(100vh - 290px);
}

.variables-page__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.variables-page__cell:first-child {
  width: 56px;
  text-align: center;
}

.variables-page__cell:nth-child(2) {
  width: 25%;
}

.variables-page__cell:nth-child(3) {
  width: auto;
}

.variables-page__cell:nth-child(4) {
  width: 120px;
}

.variables-page__search {
  max-height: 40px;
}

:deep(.table__search-th) {
  --th-vertical-padding: 4.5px;
}

.variables-page__row {
  cursor: pointer;
}

.variables-page__row_active {
  background-color: var(--primary-hover-light-color);
}

.variables-page__td {
  hyphens: auto;
}

.variables-page__td_center {
  text-align: center;
}

/* ══════════════════════════ BUTTONS ════════════════════════════════════════ */
.variables-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}

.variables-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.variables-page__button-icon {
  display: flex;
}

/* ══════════════════════════ MODAL ══════════════════════════════════════ */
.variables-modal {
  width: 666px;

  & :deep(.modal-yui-kit__modal-content) {
    width: 666px;
  }
}

.variables-modal__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.variables-modal__label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

:deep(fieldset.variables-modal__textarea textarea.input-yui-kit__input) {
  height: 110px;
  color: #181818;
}

.variables-modal__input {
  --background: #eef4ff;
  width: 100%;
  max-width: 200px;
}

.variables-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>
