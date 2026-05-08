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

          <div
            class="variables-modal__numbers-row"
            :class="{
              'variables-modal__numbers-row_single':
                modalState.form.fieldType === 'Boolean'
            }"
          >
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

            <template v-if="modalState.form.fieldType !== 'Boolean'">
              <div class="variables-modal__field">
                <div class="variables-modal__label">Мин</div>
                <YInputNumber
                  v-model="modalState.form.minValue"
                  class="variables-modal__input"
                  data-testid="VariablesModal-MinValue"
                  size="small"
                  :max="modalState.form.maxValue ?? undefined"
                  :step="rangeStep"
                  @update:model-value="handleMinValueChange"
                />
              </div>

              <div class="variables-modal__field">
                <div class="variables-modal__label">Макс</div>
                <YInputNumber
                  v-model="modalState.form.maxValue"
                  class="variables-modal__input"
                  data-testid="VariablesModal-MaxValue"
                  size="small"
                  :min="modalState.form.minValue ?? undefined"
                  :step="rangeStep"
                  @update:model-value="handleMaxValueChange"
                />
              </div>
            </template>
          </div>

          <div
            class="variables-modal__filters-row"
            :class="{
              'variables-modal__filters-row_triple':
                modalState.form.fieldType !== 'Boolean' &&
                modalState.form.unit === 'tons',
              'variables-modal__filters-row_single':
                modalState.form.fieldType === 'Boolean'
            }"
          >
            <div class="variables-modal__filter-field">
              <div class="variables-modal__label">Тип поля:</div>
              <YBaseFilter
                v-model="modalState.form.fieldType"
                class="variables-modal__filter"
                data-testid="VariablesModal-FieldType"
                default-option="Число"
                :options="fieldTypeOptions"
              />
            </div>

            <div
              v-if="modalState.form.fieldType !== 'Boolean'"
              class="variables-modal__filter-field"
            >
              <div class="variables-modal__label">ЕИ:</div>
              <YBaseFilter
                v-model="modalState.form.unit"
                class="variables-modal__filter"
                data-testid="VariablesModal-Unit"
                default-option="Не выбрано"
                is-search
                :options="unitOptions"
              />
            </div>

            <div
              v-if="
                modalState.form.fieldType !== 'Boolean' &&
                modalState.form.unit === 'tons'
              "
              class="variables-modal__filter-field"
            >
              <div class="variables-modal__label">Целевой механизм:</div>
              <YBaseFilter
                v-model="modalState.form.targetMechanism"
                class="variables-modal__filter"
                data-testid="VariablesModal-TargetMechanism"
                default-option="Не выбрано"
                :options="targetMechanismOptions"
              />
            </div>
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

            <YButton
              data-testid="VariablesModal-Save"
              :disabled="isSaving"
              @click="saveVariable"
            >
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
import { ref, computed, reactive, watch, onMounted } from 'vue';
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
  BaseFilter as YBaseFilter,
  InputNumber as YInputNumber,
  Textarea as YTextarea
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import { useOperationVariableStore } from '@/stores/operation-variable';
import useVariablesApi from '@/api/variables';
import type {
  IVariable,
  VariableFieldType,
  VariableTargetMechanism,
  VariableUnit
} from '@/stores/interfaces/variable';

defineOptions({ name: 'VariablesPage' });

const store = useOperationVariableStore();
const variablesApi = useVariablesApi();

const variables = computed(() => store.allVariables);
const searchQuery = ref('');
const searchStr = ref('');
const selectedVariableId = ref<number | null>(null);
const isLoading = ref(false);
const isSaving = ref(false);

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

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const fieldTypeOptions: Array<{ key: VariableFieldType; value: string }> = [
  { key: 'Number', value: 'Число' },
  { key: 'Float', value: 'Число с точкой' },
  { key: 'Boolean', value: 'Логическое' }
];

const unitOptions: Array<{ key: VariableUnit; value: string }> = [
  { key: 'none', value: 'Не выбрано' },
  { key: 'tons', value: 'Тонны' }
];

const targetMechanismOptions: Array<{
  key: VariableTargetMechanism;
  value: string;
}> = [
  { key: 'none', value: 'Не выбрано' },
  { key: 'bath', value: 'Ванна' },
  { key: 'rod', value: 'Шток' }
];

const modalState = reactive<{
  open: boolean;
  mode: 'create' | 'edit';
  editId: number | null;
  form: {
    name: string;
    description: string;
    registerAddress: number;
    fieldType: VariableFieldType;
    unit: VariableUnit;
    minValue: number | null;
    maxValue: number | null;
    targetMechanism: VariableTargetMechanism;
  };
}>({
  open: false,
  mode: 'create',
  editId: null,
  form: {
    name: '',
    description: '',
    registerAddress: 0,
    fieldType: 'Number',
    unit: 'none',
    minValue: null,
    maxValue: null,
    targetMechanism: 'none'
  }
});

const rangeStep = computed(() =>
  modalState.form.fieldType === 'Float' ? 0.1 : 1
);

const normalizeRangeByFieldType = () => {
  if (modalState.form.fieldType !== 'Number') return;

  modalState.form.minValue =
    modalState.form.minValue === null
      ? null
      : Math.round(modalState.form.minValue);
  modalState.form.maxValue =
    modalState.form.maxValue === null
      ? null
      : Math.round(modalState.form.maxValue);
};

const handleMinValueChange = (value: number | null) => {
  modalState.form.minValue = value;

  if (
    value !== null &&
    modalState.form.maxValue !== null &&
    value > modalState.form.maxValue
  ) {
    modalState.form.maxValue = value;
  }

  normalizeRangeByFieldType();
};

const handleMaxValueChange = (value: number | null) => {
  modalState.form.maxValue = value;

  if (
    value !== null &&
    modalState.form.minValue !== null &&
    value < modalState.form.minValue
  ) {
    modalState.form.minValue = value;
  }

  normalizeRangeByFieldType();
};

watch(
  () => modalState.form.fieldType,
  value => {
    if (value === 'Boolean') {
      modalState.form.unit = 'none';
      modalState.form.minValue = null;
      modalState.form.maxValue = null;
      modalState.form.targetMechanism = 'none';
      return;
    }

    normalizeRangeByFieldType();
  }
);

watch(
  () => modalState.form.unit,
  value => {
    if (value !== 'tons') {
      modalState.form.targetMechanism = 'none';
    }
  }
);

const resetForm = () => {
  modalState.form.name = '';
  modalState.form.description = '';
  modalState.form.registerAddress = 0;
  modalState.form.fieldType = 'Number';
  modalState.form.unit = 'none';
  modalState.form.minValue = null;
  modalState.form.maxValue = null;
  modalState.form.targetMechanism = 'none';
};

const handleCreate = () => {
  modalState.mode = 'create';
  modalState.editId = null;
  resetForm();
  modalState.open = true;
};

const openEditModalById = (id: number) => {
  const v = store.getVariableById(id);
  if (!v) return;

  selectedVariableId.value = v.id;
  modalState.mode = 'edit';
  modalState.editId = v.id;
  modalState.form.name = v.name;
  modalState.form.description = v.description;
  modalState.form.registerAddress = v.registerAddress;
  modalState.form.fieldType = v.fieldType;
  modalState.form.unit = v.unit;
  modalState.form.minValue = v.minValue;
  modalState.form.maxValue = v.maxValue;
  modalState.form.targetMechanism = v.targetMechanism;
  modalState.open = true;
};

const handleEdit = () => {
  if (!selectedVariableId.value) return;
  openEditModalById(selectedVariableId.value);
};

const closeModal = () => {
  modalState.open = false;
};

const buildVariablePayload = (): Omit<IVariable, 'id'> => ({
  name: modalState.form.name.trim(),
  description: modalState.form.description,
  registerAddress: modalState.form.registerAddress,
  fieldType: modalState.form.fieldType,
  unit: modalState.form.unit,
  minValue: modalState.form.minValue,
  maxValue: modalState.form.maxValue,
  targetMechanism: modalState.form.targetMechanism
});

const saveVariable = async () => {
  if (!modalState.form.name.trim()) return;
  if (isSaving.value) return;

  if (
    modalState.form.unit === 'tons' &&
    modalState.form.targetMechanism === 'none'
  ) {
    showMessage('', 'Выберите целевой механизм для тонн', 'w');
    return;
  }

  isSaving.value = true;

  try {
    if (modalState.mode === 'create') {
      const variable = await variablesApi.createVariable(
        buildVariablePayload()
      );
      store.upsertVariable(variable);
      selectedVariableId.value = variable.id;
      showMessage('', 'Переменная создана', 's');
    } else if (modalState.mode === 'edit' && modalState.editId) {
      const variable = await variablesApi.updateVariable(
        modalState.editId,
        buildVariablePayload()
      );
      store.upsertVariable(variable);
      selectedVariableId.value = variable.id;
      showMessage('', 'Переменная обновлена', 's');
    }

    closeModal();
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось сохранить переменную'),
      'e'
    );
  } finally {
    isSaving.value = false;
  }
};

const isShowConfirm = ref(false);

const handleDelete = () => {
  if (!selectedVariableId.value) return;
  isShowConfirm.value = true;
};

const hideConfirm = () => {
  isShowConfirm.value = false;
};

const confirmDelete = async () => {
  if (!selectedVariableId.value) return;
  if (isSaving.value) return;

  isSaving.value = true;

  try {
    await variablesApi.deleteVariable(selectedVariableId.value);
    store.deleteVariable(selectedVariableId.value);
    selectedVariableId.value = null;
    isShowConfirm.value = false;
    showMessage('', 'Переменная удалена', 's');
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось удалить переменную'),
      'e'
    );
  } finally {
    isSaving.value = false;
  }
};

const loadVariables = async () => {
  if (isLoading.value) return;

  isLoading.value = true;

  try {
    const variablesList = await variablesApi.fetchVariables();
    store.setVariables(variablesList);

    if (
      selectedVariableId.value &&
      !variablesList.some(variable => variable.id === selectedVariableId.value)
    ) {
      selectedVariableId.value = null;
    }
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось загрузить переменные'),
      'e'
    );
  } finally {
    isLoading.value = false;
  }
};

onMounted(loadVariables);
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

.variables-modal__numbers-row {
  display: grid;
  grid-template-columns: minmax(220px, 1.2fr) repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.variables-modal__numbers-row_single {
  grid-template-columns: minmax(0, 1fr);
}

.variables-modal__numbers-row .variables-modal__input {
  max-width: 100%;
}

.variables-modal__filters-row {
  display: grid;
  grid-template-columns: minmax(220px, 0.9fr) minmax(300px, 1.1fr);
  gap: 16px;
}

.variables-modal__filters-row_triple {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.variables-modal__filters-row_single {
  grid-template-columns: minmax(0, 1fr);
}

.variables-modal__filter {
  width: 100%;
}

.variables-modal__filter-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.variables-modal__filter :deep(.base-filter-yui-kit) {
  width: 100%;
}

.variables-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>
