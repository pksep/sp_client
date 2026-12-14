<template>
  <BasePage class="variables-page" data-testid="VariablesPage">
    <template #title>Переменные</template>

    <template #default>
      <div class="variables-page__content">
        <div class="variables-page__column">
          <div class="variables-page__filters">
            <div class="variables-page__filter">
              <span>ПЛК</span>
              <YBaseFilter
                v-model="selectedPlcKey"
                class="variables-page__plc-filter"
                data-testid="VariablesPage-PlcFilter"
                default-option="Все ПЛК"
                title="ПЛК"
                is-search
                :options="plcOptions"
              />
            </div>
            <label class="variables-page__system-filter">
              <YCheckbox
                v-model="showSystemVariables"
                data-testid="VariablesPage-ShowSystem"
                :size="CheckboxSizeEnum.small"
              />
              <span>Показать системные</span>
            </label>
          </div>
          <div class="variables-page__list-wrapper">
            <YTableNew
              class="variables-page__table"
              is-show-horizontal-scroll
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
                    ПЛК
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
                  class="variables-page__row settings-record-row"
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
                    {{ getPlcName(v.plcId) }}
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
            <p
              v-if="!isLoading && !filteredVariables.length"
              class="variables-page__empty"
              data-testid="VariablesPage-Empty"
            >
              Переменные не найдены
            </p>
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
              :disabled="!selectedVariableId || selectedVariable?.readOnly"
              :title="readOnlyReason || undefined"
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
              :disabled="isSaving || !selectedVariableId || selectedVariable?.readOnly"
              :title="readOnlyReason || undefined"
              @click="handleDelete"
            >
              <template #left-icon>
                <YIcon :name="IconNameEnum.trash" :height="16" :width="16" />
              </template>

              <template #default>Удалить</template>
            </YButton>
          </div>
          <p
            v-if="readOnlyReason"
            class="variables-page__read-only"
            data-testid="VariablesPage-ReadOnlyReason"
            role="status"
          >
            {{ readOnlyReason }}
          </p>
        </div>
      </div>

      <VariableEditModal
        v-if="modalState.open"
        data-testid-prefix="VariablesModal"
        :form="modalState.form"
        :is-saving="isSaving"
        :mode="modalState.mode"
        :show="modalState.open"
        @close="closeModal"
        @save="saveVariable"
      />

      <ModalConfirm
        v-if="duplicate"
        :open="true"
        data-testid="VariablesPage-Duplicate"
        confirm-label="Всё равно создать"
        cancel-label="Отмена"
        @unmount-close="duplicate = null"
        @unmount-confirm="confirmDuplicate"
      >
        <template #title>Адрес регистра уже используется</template>
        <div class="variables-page__usage">
          <p>ПЛК «{{ getPlcName(duplicate.plcId) }}»</p>
          <ul>
            <li v-for="item in duplicate.conflicts" :key="item.id">
              «{{ item.name }}» · {{ registerRange(item.registerAddress, item.registerCount) }}
            </li>
          </ul>
          Создать переменную «{{ duplicate.payload.name }}»
          ({{ registerRange(duplicate.payload.registerAddress, duplicate.registerCount) }}) на этом ПЛК?
        </div>
      </ModalConfirm>

      <ModalConfirm
        v-if="archiveCandidate"
        width="min(620px, calc(100vw - 32px))"
        :open="true"
        :hide-confirm="usage.length > 0"
        :cancel-label="usage.length ? 'Закрыть' : 'Отмена'"
        confirm-label="Удалить"
        @unmount-close="hideConfirm"
        @unmount-confirm="confirmDelete"
      >
        <template #title>{{ usage.length ? 'Переменная используется' : 'Удалить переменную?' }}</template>
        <template v-if="usage.length">
          <div class="variables-page__usage">
            <p>Чтобы удалить «{{ archiveCandidate.name }}», сначала уберите или замените её в указанных местах.</p>
            <div v-for="group in usage" :key="group.category">
              <strong>{{ group.category }}</strong>
              <ul><li v-for="name in group.names" :key="name">{{ name }}</li></ul>
            </div>
          </div>
        </template>
        <template v-else>Удалить «{{ archiveCandidate.name }}»? Ранее записанные показания сохранятся.</template>
      </ModalConfirm>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted, watch } from 'vue';
import {
  TableNew as YTableNew,
  HeadTableRowNew as YHeadTableRowNew,
  TableRowNew as YTableRowNew,
  TableTh as YTableTh,
  TableTd as YTableTd,
  Button as YButton,
  Icon as YIcon,
  IconNameEnum,
  Search as YSearch,
  BaseFilter as YBaseFilter,
  Checkbox as YCheckbox,
  CheckboxSizeEnum
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import VariableEditModal from './components/VariableEditModal.vue';
import { showMessage } from '@/utils';
import { useOperationVariableStore } from '@/stores/operation-variable';
import { usePlcStore } from '@/stores/plc';
import usePlcApi from '@/api/plc';
import useVariablesApi, {
  type RegisterCheck,
  type RegisterConflict,
  type VariableUsage
} from '@/api/variables';
import type { IVariable } from '@/stores/interfaces/variable';

defineOptions({ name: 'VariablesPage' });

const store = useOperationVariableStore();
const plcStore = usePlcStore();
const variablesApi = useVariablesApi();
const plcApi = usePlcApi();

const variables = computed(() => store.allVariables);
const firstPlcId = computed(() => plcStore.allPlcs[0]?.id ?? null);
const searchQuery = ref('');
const searchStr = ref('');
const selectedVariableId = ref<number | null>(null);
const selectedVariable = computed(() =>
  selectedVariableId.value
    ? store.getVariableById(selectedVariableId.value)
    : null
);
const plcFilter = ref('all');
const SYSTEM_VISIBILITY_STORAGE_KEY = 'variables-show-system';
const loadSystemVisibility = (): boolean => {
  try {
    return localStorage.getItem(SYSTEM_VISIBILITY_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
};
const showSystemVariables = ref(loadSystemVisibility());
watch(
  showSystemVariables,
  value => {
    try {
      localStorage.setItem(SYSTEM_VISIBILITY_STORAGE_KEY, String(value));
    } catch {
      // Filtering remains usable when browser storage is unavailable.
    }
  },
  { flush: 'sync' }
);
const selectedPlcKey = computed({
  get: () => plcFilter.value,
  set: (value: string | string[]) => {
    plcFilter.value = (Array.isArray(value) ? value[0] : value) || 'all';
  }
});
const plcOptions = computed(() => [
  { key: 'all', value: 'Все ПЛК' },
  { key: 'none', value: 'Без привязки к ПЛК' },
  ...plcStore.allPlcs.map(plc => ({ key: String(plc.id), value: plc.name }))
]);
const getPlcName = (plcId: number | null): string => {
  if (plcId === null) return 'Без привязки к ПЛК';
  return (
    plcStore.allPlcs.find(plc => plc.id === plcId)?.name ??
    `ПЛК #${plcId} (не найден)`
  );
};
const readOnlyReason = computed(() => {
  const variable = selectedVariable.value;
  if (!variable?.readOnly) return '';
  const reason =
    variable.sourceInputId != null
      ? 'Системная переменная входа'
      : 'Системная переменная';
  return `${reason}: ${getPlcName(variable.plcId)}. Редактирование и удаление запрещены.`;
});
const isLoading = ref(false);
const isSaving = ref(false);

const filteredVariables = computed(() => {
  const q = searchStr.value.trim().toLowerCase();
  return variables.value.filter(variable => {
    const matchesPlc =
      plcFilter.value === 'all' ||
      (plcFilter.value === 'none'
        ? variable.plcId === null
        : variable.plcId === Number(plcFilter.value));
    return (
      (showSystemVariables.value || !variable.readOnly) &&
      matchesPlc &&
      (!q || variable.name.toLowerCase().includes(q))
    );
  });
});

watch(filteredVariables, list => {
  if (!list.some(variable => variable.id === selectedVariableId.value)) {
    selectedVariableId.value = null;
  }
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

const modalState = reactive<{
  open: boolean;
  mode: 'create' | 'edit';
  editId: number | null;
  form: Omit<IVariable, 'id'>;
}>({
  open: false,
  mode: 'create',
  editId: null,
  form: {
    name: '',
    description: '',
    plcId: null,
    registerAddress: 0,
    fieldType: 'Number',
    unit: 'none',
    minValue: null,
    maxValue: null,
    targetMechanism: 'none'
  }
});

const resetForm = () => {
  modalState.form.name = '';
  modalState.form.description = '';
  modalState.form.plcId = firstPlcId.value;
  modalState.form.registerAddress = 0;
  modalState.form.fieldType = 'Number';
  modalState.form.unit = 'none';
  modalState.form.minValue = null;
  modalState.form.maxValue = null;
  modalState.form.targetMechanism = 'none';
};

const handleCreate = (): void => {
  if (isSaving.value) return;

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
  modalState.form.plcId = v.plcId ?? firstPlcId.value;
  modalState.form.registerAddress = v.registerAddress;
  modalState.form.fieldType = v.fieldType;
  modalState.form.unit = v.unit;
  modalState.form.minValue = v.minValue;
  modalState.form.maxValue = v.maxValue;
  modalState.form.targetMechanism = v.targetMechanism;
  modalState.open = true;
};

const handleEdit = (): void => {
  if (!selectedVariableId.value || isSaving.value) return;
  openEditModalById(selectedVariableId.value);
};

type VariableDraft = Omit<IVariable, 'id'>;

const duplicate = ref<(RegisterCheck & { payload: VariableDraft }) | null>(null);

function registerRange(address: number, count: number): string {
  return count === 1 ? `регистр ${address}` : `регистры ${address}–${address + count - 1}`;
}

const closeModal = (): void => {
  duplicate.value = null;
  modalState.open = false;
};

function confirmDuplicate(): void {
  const pending = duplicate.value;
  if (!pending || isSaving.value || !modalState.open) return;

  duplicate.value = null;
  void saveVariable(pending.payload, pending.conflicts);
}

const saveVariable = async (
  draft: VariableDraft,
  confirmedConflicts?: RegisterConflict[]
): Promise<void> => {
  if (!draft.name.trim() || isSaving.value || duplicate.value) return;

  const address = String(draft.registerAddress ?? '').trim();
  if (!/^\d+$/.test(address) || Number(address) > 65535) {
    showMessage('', 'Проверьте адрес регистра', 'w');
    return;
  }

  const payload = { ...draft, registerAddress: Number(address) };

  if (payload.unit === 'tons' && payload.targetMechanism === 'none') {
    showMessage('', 'Выберите целевой механизм для тонн', 'w');
    return;
  }

  isSaving.value = true;

  try {
    if (modalState.mode === 'create') {
      if (!confirmedConflicts) {
        const check = await variablesApi.checkRegisters(payload);
        if (!modalState.open || modalState.mode !== 'create') return;

        if (check.conflicts.length) {
          duplicate.value = { ...check, payload: { ...payload, plcId: check.plcId } };
          return;
        }
      }

      const variable = await variablesApi.createVariable(payload, confirmedConflicts);
      store.upsertVariable(variable);
      selectedVariableId.value = variable.id;
      showMessage('', 'Переменная создана', 's');
    } else if (modalState.mode === 'edit' && modalState.editId) {
      const variable = await variablesApi.updateVariable(
        modalState.editId,
        payload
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

const archiveCandidate = ref<IVariable | null>(null);
const usage = ref<VariableUsage[]>([]);

const handleDelete = async (): Promise<void> => {
  const candidate = selectedVariable.value;
  if (!candidate || candidate.readOnly || isSaving.value) return;

  isSaving.value = true;
  try {
    const groups = await variablesApi.fetchUsage(candidate.id);
    if (selectedVariableId.value !== candidate.id) return;

    usage.value = groups;
    archiveCandidate.value = candidate;
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось проверить связи переменной'), 'e');
  } finally {
    isSaving.value = false;
  }
};

const hideConfirm = (): void => {
  archiveCandidate.value = null;
};

const confirmDelete = async (): Promise<void> => {
  const id = archiveCandidate.value?.id;
  if (!id || usage.value.length) return;
  if (isSaving.value) return;

  isSaving.value = true;

  try {
    await variablesApi.deleteVariable(id);
    store.deleteVariable(id);
    if (selectedVariableId.value === id) selectedVariableId.value = null;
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
    const [variablesList, plcList] = await Promise.all([
      variablesApi.fetchVariables(),
      plcApi.fetchPlcs()
    ]);

    store.setVariables(variablesList);
    plcStore.setPlcs(plcList);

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
.variables-page__usage {
  max-height: 55vh;
  overflow: auto;
  overflow-wrap: anywhere;
  text-align: left;
  font-weight: 400;
  line-height: 1.45;
}

.variables-page__usage ul {
  margin: 4px 0 12px;
  padding-left: 22px;
}

.variables-page__usage li + li {
  margin-top: 6px;
}

.variables-page__usage strong {
  display: block;
}

.variables-page__usage strong::first-letter {
  text-transform: uppercase;
}

.variables-page__content {
  position: relative;
  display: flex;
  gap: 20px;
}

.variables-page__column {
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
  max-width: 1040px;
}

.variables-page__filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 20px;
}

.variables-page__filter {
  display: flex;
  flex: 0 1 364px;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.variables-page__plc-filter {
  width: 320px;
  max-width: calc(100% - 44px);
}

.variables-page__system-filter {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  font-size: 14px;
  line-height: 20px;
  cursor: pointer;
}

.variables-page__list-wrapper {
  min-width: 0;
  overflow: hidden;
  padding: 15px 3px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  border-radius: 5px;
  background-color: var(--white);
}

.variables-page__table {
  height: max(220px, calc(100vh - 430px));
}

.variables-page__table :deep(.table__table) {
  min-width: 760px;
}

.variables-page__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.variables-page__cell:first-child {
  width: 64px;
  text-align: center;
}

.variables-page__cell:nth-child(2) {
  width: 180px;
}

.variables-page__cell:nth-child(3) {
  width: 200px;
}

.variables-page__cell:nth-child(4) {
  min-width: 180px;
  width: auto;
}

.variables-page__cell:nth-child(5) {
  width: 132px;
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
  overflow-wrap: anywhere;
}

.variables-page__read-only,
.variables-page__empty {
  margin: 0;
  color: var(--text-secondary-color, #646a73);
  font-size: 14px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.variables-page__empty {
  padding: 12px;
}

.variables-page__td_center {
  text-align: center;
}

/* ══════════════════════════ BUTTONS ════════════════════════════════════════ */
.variables-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  min-height: 40px;
  flex-wrap: wrap;
}

.variables-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.variables-page__button-icon {
  display: flex;
}
</style>
