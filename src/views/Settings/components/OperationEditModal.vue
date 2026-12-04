<template>
  <ModalRight
    v-if="show"
    class="operations-modal"
    :class="{ 'operations-modal_wide': wide }"
    :open="show"
    @unmount-close="$emit('close')"
  >
    <template #title>{{ title }}</template>

    <template #default>
      <div class="operations-modal__field">
        <div class="operations-modal__label">Название</div>
        <YInput
          v-model="internalForm.name"
          class="minor"
          placeholder="Введите название"
          :data-testid="`${dataTestidPrefix}-Name`"
        />
      </div>

      <div class="operations-modal__field">
        <div class="operations-modal__label">Описание</div>
        <YTextarea
          v-model="internalForm.description"
          class="operations-modal__textarea"
          placeholder="Введите описание"
          type="minor"
          :data-testid="`${dataTestidPrefix}-Description`"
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
                <th
                  class="table-yui-kit__th colored"
                  :width="section.key === 'result' ? '15%' : '25%'"
                >
                  <YTooltip
                    hint="Наименование"
                    position="top-center"
                    type="white"
                  >
                    Наименование
                  </YTooltip>
                </th>
                <th
                  class="table-yui-kit__th colored"
                  :width="section.key === 'result' ? '15%' : '30%'"
                >
                  <YTooltip hint="Описание" position="top-center" type="white">
                    Описание
                  </YTooltip>
                </th>
                <th
                  v-if="section.key === 'result'"
                  class="table-yui-kit__th colored"
                  width="22%"
                >
                  <YTooltip hint="Условие" position="top-center" type="white">
                    Условие
                  </YTooltip>
                </th>
                <th
                  class="table-yui-kit__th colored"
                  :width="section.key === 'result' ? '28%' : '25%'"
                >
                  <YTooltip hint="Значение" position="top-center" type="white">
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
              :list="internalForm[section.listKey]"
            >
              <template #item="{ element: v, index: inx }">
                <tr class="table-yui-kit__tr">
                  <td
                    class="table-yui-kit__td drag-handle drag-handle_active"
                    :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}Drag-${inx}`"
                  >
                    <YIcon color="var(--text-light-color)" name="move" />
                  </td>
                  <td class="table-yui-kit__td left operations-modal__td-name">
                    <span
                      :class="{
                        'operations-modal__variable-link link':
                          !cycleActionMode && !v.readOnly
                      }"
                      @click.stop="openVariableEditPopup(v)"
                    >
                      {{ v.name }}
                    </span>
                  </td>
                  <td class="table-yui-kit__td left operations-modal__td-desc">
                    {{ v.description }}
                  </td>
                  <td
                    v-if="section.key === 'result'"
                    class="table-yui-kit__td operations-modal__type-cell"
                  >
                    <div class="operations-modal__type-config">
                      <YDropdown
                        :key="`source-${inx}-${v.compareValueSource}`"
                        class="operations-modal__compare-dropdown operations-modal__compare-dropdown_source"
                        :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}CompareSource-${inx}`"
                        :default-option="
                          getValueConditionLabel(v.compareValueSource)
                        "
                        :options="getValueConditionLabels(v)"
                        @change="label => setValueCondition(v, String(label))"
                      />
                    </div>
                  </td>
                  <td
                    v-if="section.key === 'result'"
                    class="table-yui-kit__td operations-modal__value-cell"
                  >
                    <div class="operations-modal__value-config">
                      <div
                        v-if="getValueCondition(v) === 'compare-number'"
                        class="operations-modal__compare-row"
                        :class="{
                          'operations-modal__compare-row_reached':
                            v.compareOperator === 'reached'
                        }"
                      >
                        <OperationValueInput
                          :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}Value-${inx}`"
                          :model-value="v.value"
                          @update:model-value="
                            value => setVariableValue(v, value)
                          "
                        />
                        <YDropdown
                          :key="`operator-${inx}-${v.compareOperator}`"
                          class="operations-modal__compare-dropdown operations-modal__compare-dropdown_operator"
                          :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}CompareOperator-${inx}`"
                          :default-option="
                            getCompareOperatorLabel(v.compareOperator)
                          "
                          :options="compareOperatorLabels"
                          @change="
                            label => setCompareOperator(v, String(label))
                          "
                        />
                      </div>
                      <YDropdown
                        v-else-if="getValueCondition(v) === 'wait-flag'"
                        :key="`flag-${inx}-${v.value}`"
                        class="operations-modal__compare-dropdown"
                        :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}FlagState-${inx}`"
                        :default-option="
                          getFlagStateLabel(v.compareRightValue ?? v.value)
                        "
                        :options="flagStateLabels"
                        @change="
                          label =>
                            setVariableValue(
                              v,
                              label === flagStateLabels[1] ? 1 : 0
                            )
                        "
                      />
                      <div
                        v-else-if="getValueCondition(v) === 'compare-variable'"
                        class="operations-modal__compare-row operations-modal__compare-row_variable"
                        :class="{
                          'operations-modal__compare-row_reached':
                            v.compareOperator === 'reached'
                        }"
                      >
                        <YTooltip
                          position="top-center"
                          type="white"
                          :hint="getCompareRightVariableName(v)"
                        >
                          <YButton
                            class="operations-modal__select-variable"
                            size="small"
                            type="outline"
                            :class="{
                              'operations-modal__select-variable_invalid':
                                !v.compareRightVariableId
                            }"
                            :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}CompareVariable-${inx}`"
                            @click="openCompareVariablePopup(inx)"
                          >
                            {{ getCompareRightVariableName(v) }}
                          </YButton>
                        </YTooltip>
                        <YDropdown
                          :key="`operator-${inx}-${v.compareOperator}`"
                          class="operations-modal__compare-dropdown operations-modal__compare-dropdown_operator"
                          :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}CompareOperator-${inx}`"
                          :default-option="
                            getCompareOperatorLabel(v.compareOperator)
                          "
                          :options="compareOperatorLabels"
                          @change="
                            label => setCompareOperator(v, String(label))
                          "
                        />
                      </div>
                      <OperationValueInput
                        v-else
                        :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}Value-${inx}`"
                        :model-value="v.value"
                        @update:model-value="
                          value => setVariableValue(v, value)
                        "
                      />
                    </div>
                  </td>
                  <td v-else class="table-yui-kit__td">
                    <OperationValueInput
                      v-model="v.value"
                      :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}Value-${inx}`"
                    />
                  </td>
                  <td class="table-yui-kit__td table-yui-kit__td_center">
                    <YCheckbox
                      v-model="v.editable"
                      :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}Editable-${inx}`"
                    />
                  </td>
                  <td class="table-yui-kit__td table-yui-kit__td_button">
                    <YButton
                      class="delete-button"
                      size="small"
                      type="ghost"
                      :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}Delete-${inx}`"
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
                <td
                  class="table-yui-kit__td_separator"
                  :colspan="section.key === 'result' ? 7 : 6"
                ></td>
              </tr>
              <tr class="table-yui-kit__tr">
                <td
                  class="table-yui-kit__td_buttons"
                  :colspan="section.key === 'result' ? 7 : 6"
                >
                  <div class="characteristic__buttons">
                    <YButton
                      size="small"
                      type="ghost"
                      :data-testid="`${dataTestidPrefix}-Add${section.testIdPrefix}`"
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
      <div
        v-if="saveError"
        class="operations-modal__validation-notification"
        role="alert"
      >
        <YIcon
          class="operations-modal__validation-icon"
          :height="24"
          :name="IconNameEnum.alertTriangle"
          :width="24"
        />
        <div>
          <h4>Действие не сохранено</h4>
          <p>{{ saveError }}</p>
        </div>
        <button
          aria-label="Закрыть уведомление"
          class="operations-modal__validation-close"
          type="button"
          @click="saveError = ''"
        >
          <YIcon :height="16" :name="IconNameEnum.exitSmall" :width="16" />
        </button>
      </div>
      <div class="operations-modal__buttons">
        <YButton
          type="outline"
          :data-testid="`${dataTestidPrefix}-Cancel`"
          @click="$emit('close')"
        >
          Отменить
        </YButton>
        <YButton :data-testid="`${dataTestidPrefix}-Save`" @click="handleSave">
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>

  <YModal
    v-if="addVariablePopup.show"
    class="var-add-modal"
    :data-testid="`${dataTestidPrefix}-AddVariableModal`"
    :open="addVariablePopup.open"
    @close="closeAddVariablePopup"
  >
    <div class="var-add-modal__content">
      <div class="var-add-modal__main">
        <h3 :data-testid="`${dataTestidPrefix}-AddVariableTitle`">
          {{
            addVariablePopup.mode === 'add'
              ? 'Добавить переменную'
              : 'Выбрать переменную'
          }}
        </h3>

        <label
          v-if="canSelectSystemVariables"
          class="var-add-modal__system-filter"
        >
          <YCheckbox
            v-model="showSystemVariables"
            :data-testid="`${dataTestidPrefix}-ShowSystemVariables`"
          />
          <span>Показывать системные</span>
        </label>
        <div
          v-if="hiddenSelectedVariable"
          :data-testid="`${dataTestidPrefix}-HiddenSelectedVariable`"
        >
          Выбрано: {{ hiddenSelectedVariable.name }}
        </div>

        <YTableNew
          class="var-add-modal__table"
          is-show-vertical-scroll
          @unmount-scroll="() => {}"
        >
          <template #head>
            <YHeadTableRowNew class="var-add-modal__head-row">
              <YTableTh class="var-add-modal__th var-add-modal__cell"
                >№</YTableTh
              >
              <YTableTh class="var-add-modal__th var-add-modal__cell"
                >Название</YTableTh
              >
              <YTableTh class="var-add-modal__th var-add-modal__cell"
                >Описание</YTableTh
              >
              <YTableTh class="var-add-modal__th var-add-modal__cell">
                Адрес регистра
              </YTableTh>
            </YHeadTableRowNew>
          </template>

          <template #search>
            <YSearch
              v-model="addVariablePopup.search"
              placeholder="Поиск по названию"
              show-history
              :data-testid="`${dataTestidPrefix}-AddVariableSearch`"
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
              :data-testid="`${dataTestidPrefix}-AddVariableRow-${v.id}`"
              @click="addVariablePopup.selectedId = v.id"
            >
              <YTableTd class="var-add-modal__cell var-add-modal__cell_center">
                {{ index + 1 }}
              </YTableTd>
              <YTableTd class="var-add-modal__cell">{{ v.name }}</YTableTd>
              <YTableTd class="var-add-modal__cell">{{
                v.description
              }}</YTableTd>
              <YTableTd class="var-add-modal__cell var-add-modal__cell_center">
                {{ v.registerAddress }}
              </YTableTd>
            </YTableRowNew>
          </template>
        </YTableNew>
      </div>

      <div class="var-add-modal__footer">
        <div class="var-add-modal__buttons">
          <YButton
            type="outline"
            :data-testid="`${dataTestidPrefix}-AddVariableCancel`"
            @click="closeAddVariablePopup"
          >
            Отменить
          </YButton>
          <YButton
            :data-testid="`${dataTestidPrefix}-AddVariableConfirm`"
            :disabled="!addVariablePopup.selectedId"
            @click="confirmAddVariable"
          >
            {{ addVariablePopup.mode === 'add' ? 'Добавить' : 'Выбрать' }}
          </YButton>
        </div>
      </div>
    </div>
  </YModal>

  <VariableEditModal
    v-if="variableEditPopup.open"
    :data-testid-prefix="`${dataTestidPrefix}-VariableModal`"
    :form="variableEditPopup.form"
    :is-saving="isVariableSaving"
    :show="variableEditPopup.open"
    @close="closeVariableEditPopup"
    @save="saveVariableFromModal"
  />
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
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
  Checkbox as YCheckbox,
  Dropdown as YDropdown,
  Tooltip as YTooltip,
  IconNameEnum
} from '@pksep/yui';
import ModalRight from '@/UI/ModalRight.vue';
import VariableEditModal from './VariableEditModal.vue';
import OperationValueInput from './OperationValueInput.vue';
import { showMessage } from '@/utils';
import useVariablesApi from '@/api/variables';
import { assignOperationVariableOrder } from '@/utils/operation-variable-order';
import { getOperationValidationError } from '@/utils/operation-validation';
import { flagStateLabels, getFlagStateLabel } from '@/utils/operation-flag';
import { getSelectableVariables } from '@/utils/variable-visibility';
import { useOperationVariableStore } from '@/stores/operation-variable';
import type {
  IOperationVariable,
  OperationCompareOperator,
  OperationValueCondition
} from '@/stores/interfaces/operation';
import type { IVariable } from '@/stores/interfaces/variable';

defineOptions({ name: 'OperationEditModal' });

const props = defineProps<{
  show: boolean;
  title?: string;
  dataTestidPrefix?: string;
  wide?: boolean;
  cycleActionMode?: boolean;
  form: {
    name: string;
    description: string;
    resultVariables: IOperationVariable[];
    characteristicVariables: IOperationVariable[];
  };
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (
    e: 'save',
    data: {
      name: string;
      description: string;
      resultVariables: IOperationVariable[];
      characteristicVariables: IOperationVariable[];
    }
  ): void;
}>();

const store = useOperationVariableStore();
const variablesApi = useVariablesApi();
const dataTestidPrefix = computed(
  () => props.dataTestidPrefix ?? 'OperationsModal'
);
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

const compareOperatorOptions: {
  label: string;
  value: OperationCompareOperator;
}[] = [
  { label: '=', value: 'eq' },
  { label: 'Достигло или пересекло значение', value: 'reached' },
  { label: '!=', value: 'ne' },
  { label: '<', value: 'lt' },
  { label: '>', value: 'gt' },
  { label: '<=', value: 'lte' },
  { label: '>=', value: 'gte' }
];
const compareOperatorLabels = compareOperatorOptions.map(item => item.label);
const DEFAULT_COMPARE_POLL_INTERVAL_MS = 100;
const valueConditionOptions: {
  label: string;
  value: OperationValueCondition;
}[] = [
  { label: 'Сравнение с Числом', value: 'compare-number' },
  { label: 'Сравнение с Переменной', value: 'compare-variable' },
  { label: 'Ожидание флага', value: 'wait-flag' },
  { label: 'Запись', value: 'write' }
];

type VariableListKey = 'resultVariables' | 'characteristicVariables';

const getValueCondition = (
  variable: IOperationVariable
): OperationValueCondition => {
  return variable.compareValueSource ?? 'write';
};

const normalizeOperationVariable = (
  variable: IOperationVariable
): IOperationVariable => {
  const compareSource =
    variable.compareOperator === 'flag_eq'
      ? 'wait-flag'
      : variable.compareValueSource ??
        (variable.compareRightVariableId
          ? 'compare-variable'
          : variable.compareRightValue != null
            ? 'compare-number'
            : 'write');

  return {
    ...variable,
    compareValueSource: compareSource,
    compareOperator: variable.compareOperator ?? 'eq',
    compareRightVariableId: variable.compareRightVariableId ?? null,
    compareRightVariableName: variable.compareRightVariableName ?? '',
    compareRightValue:
      compareSource === 'compare-number' || compareSource === 'wait-flag'
        ? variable.compareRightValue ?? variable.value
        : null,
    comparePollIntervalMs:
      variable.comparePollIntervalMs ?? DEFAULT_COMPARE_POLL_INTERVAL_MS
  };
};

const internalForm = reactive({
  name: '',
  description: '',
  resultVariables: [] as IOperationVariable[],
  characteristicVariables: [] as IOperationVariable[]
});

const variableEditPopup = reactive<{
  open: boolean;
  editId: number | null;
  form: Omit<IVariable, 'id'>;
}>({
  open: false,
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

const isVariableSaving = ref(false);

const saveError = ref('');

watch(
  () => props.show,
  val => {
    saveError.value = '';

    if (!val) return;
    internalForm.name = props.form.name;
    internalForm.description = props.form.description;
    internalForm.resultVariables = props.form.resultVariables.map(v => ({
      ...normalizeOperationVariable(v)
    }));
    internalForm.characteristicVariables =
      props.form.characteristicVariables.map(v => ({
        ...v
      }));
  },
  { immediate: true }
);

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const resolveOperationVariableId = (variable: IOperationVariable) => {
  if (variable.variableId) return variable.variableId;

  return (
    store.allVariables.find(
      item => item.registerAddress === variable.registerAddress
    )?.id ?? null
  );
};

const openVariableEditPopup = (operationVariable: IOperationVariable): void => {
  if (props.cycleActionMode) return;

  const variableId = resolveOperationVariableId(operationVariable);
  if (!variableId) return;

  const variable = store.getVariableById(variableId);
  if (!variable) {
    showMessage('', 'Переменная не найдена', 'w');
    return;
  }
  if (variable.readOnly) return;

  variableEditPopup.editId = variable.id;
  variableEditPopup.form.name = variable.name;
  variableEditPopup.form.description = variable.description;
  variableEditPopup.form.plcId = variable.plcId;
  variableEditPopup.form.registerAddress = variable.registerAddress;
  variableEditPopup.form.fieldType = variable.fieldType;
  variableEditPopup.form.unit = variable.unit;
  variableEditPopup.form.minValue = variable.minValue;
  variableEditPopup.form.maxValue = variable.maxValue;
  variableEditPopup.form.targetMechanism = variable.targetMechanism;
  variableEditPopup.open = true;
};

const closeVariableEditPopup = () => {
  variableEditPopup.open = false;
};

const syncVariableInOperationRows = (variable: IVariable) => {
  [
    ...internalForm.resultVariables,
    ...internalForm.characteristicVariables
  ].forEach(operationVariable => {
    if (operationVariable.variableId !== variable.id) return;

    operationVariable.name = variable.name;
    operationVariable.description = variable.description;
    operationVariable.registerAddress = variable.registerAddress;
  });

  internalForm.resultVariables.forEach(operationVariable => {
    if (operationVariable.compareRightVariableId !== variable.id) return;

    operationVariable.compareRightVariableName = variable.name;
  });

  store.allOperations.forEach(operation => {
    [
      ...operation.resultVariables,
      ...operation.characteristicVariables
    ].forEach(operationVariable => {
      if (operationVariable.variableId !== variable.id) return;

      operationVariable.name = variable.name;
      operationVariable.description = variable.description;
      operationVariable.registerAddress = variable.registerAddress;
    });

    operation.resultVariables.forEach(operationVariable => {
      if (operationVariable.compareRightVariableId !== variable.id) return;

      operationVariable.compareRightVariableName = variable.name;
    });
  });
};

const saveVariableFromModal = async (payload: Omit<IVariable, 'id'>) => {
  if (!variableEditPopup.editId) return;
  if (!payload.name.trim()) return;
  if (isVariableSaving.value) return;

  if (payload.unit === 'tons' && payload.targetMechanism === 'none') {
    showMessage('', 'Выберите целевой механизм для тонн', 'w');
    return;
  }

  isVariableSaving.value = true;

  try {
    const variable = await variablesApi.updateVariable(
      variableEditPopup.editId,
      payload
    );
    store.upsertVariable(variable);
    syncVariableInOperationRows(variable);
    showMessage('', 'Переменная обновлена', 's');
    closeVariableEditPopup();
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось сохранить переменную'),
      'e'
    );
  } finally {
    isVariableSaving.value = false;
  }
};

const addVariablePopup = reactive({
  show: false,
  open: false,
  mode: 'add' as 'add' | 'compareRight',
  search: '',
  selectedId: null as number | null,
  targetList: 'resultVariables' as VariableListKey,
  targetIndex: null as number | null
});

const showSystemVariables = ref(false);
const canSelectSystemVariables = computed(
  () =>
    addVariablePopup.mode !== 'add' ||
    addVariablePopup.targetList !== 'characteristicVariables'
);
const selectableVariables = computed(() =>
  getSelectableVariables(
    store.allVariables,
    showSystemVariables.value && canSelectSystemVariables.value
  )
);
const hiddenSelectedVariable = computed(() => {
  const id = addVariablePopup.selectedId;
  return id && !selectableVariables.value.some(variable => variable.id === id)
    ? store.getVariableById(id)
    : null;
});

const filteredAvailableVariables = computed(() => {
  const q = addVariablePopup.search.trim().toLowerCase();
  const vars = selectableVariables.value;
  if (!q) return vars;
  return vars.filter(
    v =>
      v.name.toLowerCase().includes(q) ||
      v.description.toLowerCase().includes(q)
  );
});

const openAddVariablePopup = (targetList: VariableListKey) => {
  showSystemVariables.value = false;
  addVariablePopup.mode = 'add';
  addVariablePopup.search = '';
  addVariablePopup.selectedId = null;
  addVariablePopup.targetList = targetList;
  addVariablePopup.targetIndex = null;
  addVariablePopup.show = true;
  setTimeout(() => {
    addVariablePopup.open = true;
  }, 10);
};

const openCompareVariablePopup = (index: number) => {
  showSystemVariables.value = false;
  const currentVariable = internalForm.resultVariables[index];
  addVariablePopup.mode = 'compareRight';
  addVariablePopup.search = '';
  addVariablePopup.selectedId = currentVariable?.compareRightVariableId ?? null;
  addVariablePopup.targetList = 'resultVariables';
  addVariablePopup.targetIndex = index;
  addVariablePopup.show = true;
  setTimeout(() => {
    addVariablePopup.open = true;
  }, 10);
};

const closeAddVariablePopup = () => {
  addVariablePopup.open = false;
  addVariablePopup.search = '';
  addVariablePopup.selectedId = null;
  addVariablePopup.targetIndex = null;
  setTimeout(() => {
    addVariablePopup.show = false;
  }, 300);
};

const confirmAddVariable = () => {
  if (!addVariablePopup.selectedId) return;
  const v = store.getVariableById(addVariablePopup.selectedId);
  if (!v) return;
  if (!canSelectSystemVariables.value && v.readOnly) return;

  if (
    addVariablePopup.mode === 'compareRight' &&
    addVariablePopup.targetIndex !== null
  ) {
    const targetVariable =
      internalForm[addVariablePopup.targetList][addVariablePopup.targetIndex];
    if (!targetVariable) return;

    targetVariable.compareValueSource = 'compare-variable';
    targetVariable.compareOperator = targetVariable.compareOperator ?? 'eq';
    targetVariable.compareRightVariableId = v.id;
    targetVariable.compareRightVariableName = v.name;
    targetVariable.compareRightValue = null;
    closeAddVariablePopup();
    return;
  }

  const targetVariables = internalForm[addVariablePopup.targetList];
  const alreadyAdded = targetVariables.some(item => item.variableId === v.id);
  if (alreadyAdded) {
    closeAddVariablePopup();
    return;
  }

  const nextVariable: IOperationVariable = {
    variableId: v.id,
    name: v.name,
    description: v.description,
    registerAddress: v.registerAddress,
    value: 0,
    editable: !v.readOnly,
    fieldType: v.fieldType,
    readOnly: v.readOnly
  };

  if (addVariablePopup.targetList === 'resultVariables') {
    nextVariable.compareValueSource = v.readOnly ? 'compare-number' : 'write';
    nextVariable.compareOperator = 'eq';
    nextVariable.compareRightVariableId = null;
    nextVariable.compareRightVariableName = '';
    nextVariable.compareRightValue = 0;
    nextVariable.comparePollIntervalMs = DEFAULT_COMPARE_POLL_INTERVAL_MS;
  }

  targetVariables.push(nextVariable);

  closeAddVariablePopup();
};

const removeVariable = (listKey: VariableListKey, inx: number) => {
  internalForm[listKey].splice(inx, 1);
};

const setVariableValue = (
  variable: IOperationVariable,
  value: number
): void => {
  variable.value = value;

  if (
    getValueCondition(variable) === 'compare-number' ||
    getValueCondition(variable) === 'wait-flag'
  ) {
    variable.compareRightValue = value;
  }
};

const getCompareOperatorLabel = (
  operator?: OperationCompareOperator | null
) => {
  return (
    compareOperatorOptions.find(item => item.value === (operator ?? 'eq'))
      ?.label ?? '='
  );
};

const setCompareOperator = (variable: IOperationVariable, label: string) => {
  variable.compareOperator =
    compareOperatorOptions.find(item => item.label === label)?.value ?? 'eq';
};

const getValueConditionLabel = (source?: OperationValueCondition) => {
  return (
    valueConditionOptions.find(item => item.value === (source ?? 'write'))
      ?.label ?? 'Запись'
  );
};

const getValueConditionLabels = (variable: IOperationVariable): string[] => {
  const definition = variable.variableId
    ? store.getVariableById(variable.variableId)
    : undefined;
  const isFlag = (definition?.fieldType ?? variable.fieldType) === 'Boolean';

  return valueConditionOptions
    .filter(
      option =>
        (option.value !== 'write' ||
          !(definition?.readOnly ?? variable.readOnly)) &&
        (option.value !== 'wait-flag' || isFlag)
    )
    .map(option => option.label);
};

const setValueCondition = (
  variable: IOperationVariable,
  label: string
): void => {
  if (!getValueConditionLabels(variable).includes(label)) return;

  const source =
    valueConditionOptions.find(item => item.label === label)?.value ?? 'write';
  variable.compareValueSource = source;

  if (source === 'wait-flag') {
    variable.compareOperator = 'flag_eq';
    variable.compareRightVariableId = null;
    variable.compareRightVariableName = '';
    setVariableValue(variable, 1);
    return;
  }

  if (!variable.compareOperator || variable.compareOperator === 'flag_eq') {
    variable.compareOperator = 'eq';
  }

  if (source === 'compare-number') {
    variable.compareRightVariableId = null;
    variable.compareRightVariableName = '';
    variable.compareRightValue = variable.value;
    return;
  }

  if (source === 'write') {
    variable.compareRightVariableId = null;
    variable.compareRightVariableName = '';
    variable.compareRightValue = null;
    return;
  }

  variable.compareRightValue = null;
};

const getCompareRightVariableName = (variable: IOperationVariable) => {
  if (variable.compareRightVariableName)
    return variable.compareRightVariableName;

  const sourceVariable = store.allVariables.find(
    item => item.id === variable.compareRightVariableId
  );

  return sourceVariable?.name ?? 'Выбрать переменную';
};

const mapCharacteristicVariable = (
  variable: IOperationVariable
): IOperationVariable => ({
  id: variable.id,
  variableId: variable.variableId,
  name: variable.name,
  description: variable.description,
  registerAddress: variable.registerAddress,
  value: variable.value,
  editable: variable.editable,
  sortOrder: variable.sortOrder
});

const handleSave = (): void => {
  const error = getOperationValidationError(internalForm, store.allVariables);
  saveError.value = error ?? '';

  if (error) {
    return;
  }

  emit('save', {
    name: internalForm.name,
    description: internalForm.description,
    resultVariables: assignOperationVariableOrder(internalForm.resultVariables),
    characteristicVariables: assignOperationVariableOrder(
      internalForm.characteristicVariables.map(mapCharacteristicVariable)
    )
  });
};
</script>

<style scoped>
.operations-modal__validation-notification {
  position: fixed;
  z-index: 1;
  top: 68px;
  right: 15px;
  display: flex;
  align-items: flex-start;
  gap: 15px;
  width: fit-content;
  max-width: min(800px, calc(100vw - 30px));
  padding: 20px 10px 18px 15px;
  color: var(--text-color, #1d2433);
  background: var(--white, #fff);
  border-bottom: 2px solid var(--orange4, #ffa700);
  border-radius: 8px;
  box-shadow: 0 4px 16px rgb(0 0 0 / 12%);
  overflow-wrap: anywhere;
}

.operations-modal__validation-notification h4 {
  margin: 0 0 5px;
  font-size: 14px;
}

.operations-modal__validation-notification p {
  margin: 0;
  font-size: 12px;
}

.operations-modal__validation-icon {
  flex-shrink: 0;
  color: var(--orange4, #ffa700);
}

.operations-modal__validation-close {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  padding: 0;
  width: 24px;
  height: 24px;
  border: 0;
  background: transparent;
  color: currentColor;
  cursor: pointer;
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

.operations-modal_wide {
  width: 75vw;

  & :deep(.modal-yui-kit__modal-content) {
    width: 75vw;
  }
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

.operations-modal__variable-link {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: bottom;
  white-space: nowrap;
}

.operations-modal__td-desc {
  max-width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.operations-modal__value-cell,
.operations-modal__type-cell {
  vertical-align: top;
}

.operations-modal__value-config,
.operations-modal__type-config {
  display: grid;
  gap: 6px;
}

.operations-modal__compare-row {
  display: grid;
  grid-template-columns: minmax(0, 72px) 72px;
  gap: 6px;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.operations-modal__compare-row_variable {
  grid-template-columns: minmax(0, 150px) 72px;
}

.operations-modal__compare-row_variable > :first-child {
  justify-self: start;
  width: 150px;
  min-width: 0;
}

.operations-modal__compare-dropdown {
  min-width: 0;
}

.operations-modal__compare-dropdown_operator {
  width: 72px;
  justify-self: end;
}

.operations-modal__compare-dropdown_source {
  justify-self: start;
  width: max-content;
  max-width: 100%;
}

.operations-modal__compare-row_reached {
  grid-template-columns: minmax(0, 1fr);
}

.operations-modal__compare-row_reached
  .operations-modal__compare-dropdown_operator {
  width: 100%;
  justify-self: stretch;
}

.operations-modal__select-variable {
  width: 150px;
  max-width: 150px;
  min-height: 30px;
  justify-content: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:deep(fieldset.input-yui-kit.operations-modal__value-input) {
  width: 72px;
  min-width: 0;
  max-width: 100%;
  min-height: 30px !important;
  height: 30px !important;
}

:deep(
    fieldset.input-yui-kit.operations-modal__value-input .input-yui-kit__input
  ) {
  height: 30px !important;
  padding: 5px 22px 5px 8px !important;
}

:deep(.operations-modal__compare-dropdown .dropdown-yui-kit__button) {
  min-height: 30px;
  height: 30px;
}

:deep(.operations-modal__compare-dropdown .select-list-yui-kit__current) {
  width: max-content;
  max-width: 100%;
  border: 1px solid var(--border-primary-color);
  border-radius: 5px;
}

:deep(
    .operations-modal__compare-dropdown_source .select-list-yui-kit__current
  ) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:deep(.operations-modal__compare-dropdown .select-list-yui-kit__list) {
  width: max-content !important;
  min-width: max-content;
  max-width: 180px;
}

:deep(.operations-modal__compare-dropdown_operator .select-list-yui-kit__list) {
  max-width: 320px;
}

:deep(.operations-modal__compare-row_reached .select-list-yui-kit__current) {
  white-space: normal;
  height: auto;
  min-height: 30px;
}

:deep(.operations-modal__compare-row_reached .dropdown-yui-kit__text) {
  white-space: normal;
  overflow: visible;
  text-overflow: clip;
  text-align: left;
}

:deep(.operations-modal__compare-row_reached .dropdown-yui-kit__button) {
  height: auto;
}

:deep(.operations-modal__compare-dropdown .select-list-yui-kit__item) {
  white-space: nowrap;
}

.operations-modal__select-variable_invalid {
  border-color: var(--error-color);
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

.var-add-modal__system-filter {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  font-size: 14px;
  line-height: 20px;
  cursor: pointer;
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
