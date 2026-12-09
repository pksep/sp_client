<template>
  <ModalRight
    v-if="show"
    class="operations-modal"
    :class="{
      'operations-modal_wide': wide,
      'operations-modal_loop': singleResult
    }"
    :open="show"
    @unmount-close="$emit('close')"
  >
    <template #title>{{ title }}</template>

    <template #default>
      <slot name="configuration" />
      <div v-if="!singleResult" class="operations-modal__field">
        <div class="operations-modal__label">Название</div>
        <YInput
          v-model="internalForm.name"
          class="minor"
          placeholder="Введите название"
          :data-testid="`${dataTestidPrefix}-Name`"
          :disabled="readOnly"
          :hide-clear-button="readOnly"
        />
      </div>

      <div v-if="!singleResult" class="operations-modal__field">
        <div class="operations-modal__label">Описание</div>
        <YTextarea
          v-model="internalForm.description"
          class="operations-modal__textarea"
          placeholder="Введите описание"
          type="minor"
          :data-testid="`${dataTestidPrefix}-Description`"
          :readonly="readOnly"
        />
      </div>

      <div
        v-for="section in visibleSections"
        :key="section.key"
        class="operations-modal__variables"
      >
        <h3
          v-if="!singleResult"
          class="editor__specification-headings operations-modal__variables-title"
        >
          {{ section.title }}
        </h3>
        <div class="table-yui-kit__border">
          <table class="table-yui-kit">
            <thead>
              <tr class="table-yui-kit__tr">
                <th
                  v-if="!singleResult && !readOnly"
                  class="table-yui-kit__th colored"
                  width="5%"
                ></th>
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
                <th
                  v-if="!singleResult"
                  class="table-yui-kit__th colored"
                  width="10%"
                >
                  <YTooltip
                    hint="Изменяемое"
                    position="top-center"
                    type="white"
                  >
                    Изменяемое
                  </YTooltip>
                </th>
                <th
                  v-if="!singleResult && !readOnly"
                  class="table-yui-kit__th colored"
                  width="5%"
                ></th>
              </tr>
            </thead>

            <Draggable
              class="table-yui-kit__body"
              group="variables"
              handle=".drag-handle_active"
              item-key="registerAddress"
              tag="tbody"
              :disabled="singleResult || readOnly"
              :list="internalForm[section.listKey]"
            >
              <template #item="{ element: v, index: inx }">
                <tr class="table-yui-kit__tr">
                  <td
                    v-if="!singleResult && !readOnly"
                    class="table-yui-kit__td drag-handle drag-handle_active"
                    :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}Drag-${inx}`"
                  >
                    <YIcon color="var(--text-light-color)" name="move" />
                  </td>
                  <td
                    class="table-yui-kit__td operations-modal__td-name"
                    :class="{ left: !singleResult }"
                  >
                    <YButton
                      v-if="singleResult"
                      class="operations-modal__variable-button"
                      :title="v.name"
                      :disabled="readOnly"
                      :size="SizesEnum.small"
                      :type="ButtonTypeEnum.outline"
                      @click="openAddVariablePopup(section.listKey)"
                      >{{ v.name }}</YButton
                    >
                    <span
                      v-else
                      :class="{
                        'operations-modal__variable-link link':
                          !readOnly && !cycleActionMode && !v.readOnly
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
                        :disabled="readOnly"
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
                        <component
                          :is="
                            singleResult ? YInputNumber : OperationValueInput
                          "
                          v-bind="singleResult ? loopValueInputProps : {}"
                          :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}Value-${inx}`"
                          :disabled="readOnly"
                          :model-value="v.value"
                          @update:model-value="setVariableValue(v, $event)"
                        />
                        <YDropdown
                          :key="`operator-${inx}-${v.compareOperator}`"
                          class="operations-modal__compare-dropdown operations-modal__compare-dropdown_operator"
                          :disabled="readOnly"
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
                        :disabled="readOnly"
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
                            :disabled="readOnly"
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
                          :disabled="readOnly"
                          :default-option="
                            getCompareOperatorLabel(v.compareOperator)
                          "
                          :options="compareOperatorLabels"
                          @change="
                            label => setCompareOperator(v, String(label))
                          "
                        />
                      </div>
                      <component
                        v-else
                        :is="singleResult ? YInputNumber : OperationValueInput"
                        v-bind="singleResult ? loopValueInputProps : {}"
                        :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}Value-${inx}`"
                        :disabled="readOnly"
                        :model-value="v.value"
                        @update:model-value="setVariableValue(v, $event)"
                      />
                    </div>
                  </td>
                  <td v-else class="table-yui-kit__td">
                    <OperationValueInput
                      v-model="v.value"
                      :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}Value-${inx}`"
                      :disabled="readOnly"
                    />
                  </td>
                  <td
                    v-if="!singleResult"
                    class="table-yui-kit__td table-yui-kit__td_center"
                  >
                    <YCheckbox
                      v-model="v.editable"
                      :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}Editable-${inx}`"
                      :disabled="readOnly"
                    />
                  </td>
                  <td
                    v-if="!singleResult && !readOnly"
                    class="table-yui-kit__td table-yui-kit__td_button"
                  >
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

            <tbody
              v-if="!readOnly && (!singleResult || !internalForm.resultVariables.length)"
            >
              <tr class="table-yui-kit__tr table-yui-kit__tr_separator">
                <td
                  class="table-yui-kit__td_separator"
                  :colspan="singleResult ? 4 : section.key === 'result' ? 7 : 6"
                ></td>
              </tr>
              <tr class="table-yui-kit__tr">
                <td
                  class="table-yui-kit__td_buttons"
                  :colspan="singleResult ? 4 : section.key === 'result' ? 7 : 6"
                >
                  <div class="characteristic__buttons">
                    <YButton
                      size="small"
                      type="ghost"
                      :data-testid="`${dataTestidPrefix}-Add${section.testIdPrefix}`"
                      @click="openAddVariablePopup(section.listKey)"
                    >
                      <YIcon height="16" name="plus16" width="16" />
                      {{ singleResult ? 'Выбрать переменную' : 'Добавить' }}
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
          <h4>
            {{
              conditionOnly ? 'Проверьте условие' : singleResult ? 'Проверьте зацикливание' : 'Действие не сохранено'
            }}
          </h4>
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
          {{ readOnly ? 'Закрыть' : 'Отменить' }}
        </YButton>
        <YButton
          v-if="!readOnly"
          :data-testid="`${dataTestidPrefix}-Save`"
          :disabled="saveDisabled"
          @click="handleSave"
        >
          {{ confirmLabel ?? 'Сохранить' }}
        </YButton>
      </div>
    </template>
  </ModalRight>

  <ModalRight
    v-if="addVariablePopup.open"
    class="var-add-modal"
    :data-testid="`${dataTestidPrefix}-AddVariableModal`"
    :open="addVariablePopup.open"
    @unmount-close="closeAddVariablePopup"
  >
    <template #title>
      <span :data-testid="`${dataTestidPrefix}-AddVariableTitle`">
        {{
          addVariablePopup.mode === 'add' && !singleResult
            ? 'Добавить переменную'
            : 'Выбрать переменную'
        }}
      </span>
    </template>

    <template #default>
      <label
        v-if="canChooseSystemVariables"
        class="var-add-modal__system-filter"
      >
        <YCheckbox
          v-model="addVariablePopup.showSystem"
          :data-testid="`${dataTestidPrefix}-ShowSystem`"
          :size="CheckboxSizeEnum.small"
        />
        <span>Показать системные</span>
      </label>
      <YTableNew
        class="var-add-modal__table"
        is-show-horizontal-scroll
        is-show-vertical-scroll
        @unmount-scroll="() => {}"
      >
        <template #head>
          <YHeadTableRowNew class="var-add-modal__head-row">
            <YTableTh class="var-add-modal__th var-add-modal__cell">№</YTableTh>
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
              'var-add-modal__row_active': addVariablePopup.selectedId === v.id
            }"
            :data-testid="`${dataTestidPrefix}-AddVariableRow-${v.id}`"
            @click="addVariablePopup.selectedId = v.id"
          >
            <YTableTd class="var-add-modal__cell var-add-modal__cell_center">
              {{ index + 1 }}
            </YTableTd>
            <YTableTd class="var-add-modal__cell">{{ v.name }}</YTableTd>
            <YTableTd class="var-add-modal__cell">{{ v.description }}</YTableTd>
            <YTableTd class="var-add-modal__cell var-add-modal__cell_center">
              {{ v.registerAddress }}
            </YTableTd>
          </YTableRowNew>
        </template>
      </YTableNew>
    </template>
    <template #bottom>
      <div class="operations-modal__buttons">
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
          {{
            addVariablePopup.mode === 'add' && !singleResult
              ? 'Добавить'
              : 'Выбрать'
          }}
        </YButton>
      </div>
    </template>
  </ModalRight>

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
  ButtonTypeEnum,
  SizesEnum,
  Icon as YIcon,
  Search as YSearch,
  Textarea as YTextarea,
  Input as YInput,
  InputNumber as YInputNumber,
  Checkbox as YCheckbox,
  CheckboxSizeEnum,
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
import {
  getOperationValidationError,
  parseOperationNumber
} from '@/utils/operation-validation';
import { flagStateLabels, getFlagStateLabel } from '@/utils/operation-flag';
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
  readOnly?: boolean;
  singleResult?: boolean;
  conditionOnly?: boolean;
  saveDisabled?: boolean;
  confirmLabel?: string;
  hideVariables?: boolean;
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

const loopValueInputProps = {
  class: 'minor',
  min: 0,
  size: SizesEnum.small,
  inputMessage: ''
};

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

const visibleSections = computed(() => {
  if (props.hideVariables) return [];

  return props.singleResult ? variableSections.slice(0, 1) : variableSections;
});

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
  if (props.readOnly || props.cycleActionMode) return;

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
  open: false,
  showSystem: true,
  mode: 'add' as 'add' | 'compareRight',
  search: '',
  selectedId: null as number | null,
  targetList: 'resultVariables' as VariableListKey,
  targetIndex: null as number | null
});

const canChooseSystemVariables = computed(
  () =>
    addVariablePopup.mode === 'compareRight' ||
    addVariablePopup.targetList === 'resultVariables'
);

const filteredAvailableVariables = computed<IVariable[]>(() => {
  const q = addVariablePopup.search.trim().toLowerCase();
  const includeSystem =
    canChooseSystemVariables.value && addVariablePopup.showSystem;

  return store.allVariables.filter(
    v =>
      (includeSystem || !v.readOnly) &&
      (v.name.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q))
  );
});

watch(filteredAvailableVariables, variables => {
  if (
    !variables.some(variable => variable.id === addVariablePopup.selectedId)
  ) {
    addVariablePopup.selectedId = null;
  }
});

const openAddVariablePopup = (targetList: VariableListKey): void => {
  addVariablePopup.mode = 'add';
  addVariablePopup.search = '';
  addVariablePopup.selectedId = null;
  addVariablePopup.targetList = targetList;
  addVariablePopup.targetIndex = null;
  addVariablePopup.showSystem = true;
  addVariablePopup.open = true;
};

const openCompareVariablePopup = (index: number): void => {
  const currentVariable = internalForm.resultVariables[index];
  addVariablePopup.mode = 'compareRight';
  addVariablePopup.search = '';
  addVariablePopup.selectedId = currentVariable?.compareRightVariableId ?? null;
  addVariablePopup.targetList = 'resultVariables';
  addVariablePopup.targetIndex = index;
  addVariablePopup.showSystem = true;
  addVariablePopup.open = true;
};

const closeAddVariablePopup = (): void => {
  addVariablePopup.open = false;
  addVariablePopup.search = '';
  addVariablePopup.selectedId = null;
  addVariablePopup.targetIndex = null;
};

const confirmAddVariable = () => {
  if (!addVariablePopup.selectedId) return;
  const v = store.getVariableById(addVariablePopup.selectedId);
  if (!v) return;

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
    nextVariable.compareValueSource =
      v.readOnly || props.singleResult ? 'compare-number' : 'write';
    nextVariable.compareOperator = 'eq';
    nextVariable.compareRightVariableId = null;
    nextVariable.compareRightVariableName = '';
    nextVariable.compareRightValue = 0;
    nextVariable.comparePollIntervalMs = DEFAULT_COMPARE_POLL_INTERVAL_MS;
  }

  if (props.singleResult) {
    targetVariables.splice(0, targetVariables.length, nextVariable);
  } else {
    targetVariables.push(nextVariable);
  }

  closeAddVariablePopup();
};

const removeVariable = (listKey: VariableListKey, inx: number) => {
  internalForm[listKey].splice(inx, 1);
};

const setVariableValue = (
  variable: IOperationVariable,
  input: number | string
): void => {
  const value = typeof input === 'number' ? input : parseOperationNumber(input);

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
          (!props.conditionOnly && !(definition?.readOnly ?? variable.readOnly))) &&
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
  if (
    props.singleResult &&
    !props.hideVariables &&
    !internalForm.resultVariables.length
  ) {
    saveError.value = 'Выберите переменную.';
    return;
  }

  const form = props.hideVariables
    ? { ...internalForm, resultVariables: [] }
    : internalForm;
  const error = getOperationValidationError(form, store.allVariables);
  saveError.value = error ?? '';

  if (error) {
    return;
  }

  emit('save', {
    name: internalForm.name,
    description: internalForm.description,
    resultVariables: assignOperationVariableOrder(form.resultVariables),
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

.operations-modal__field :deep(fieldset.input-yui-kit),
:global(.operations-modal_loop .loop-fields fieldset.input-yui-kit) {
  background-color: var(
    --surface-input-secondary,
    var(--background-light-color)
  );
}

.operations-modal__field
  :deep(fieldset.input-yui-kit:is(:hover, :focus-within)),
:global(
    .operations-modal_loop
      .loop-fields
      fieldset.input-yui-kit:is(:hover, :focus-within)
  ) {
  outline: 1px solid var(--border-hover, var(--border-primary-color));
  outline-offset: -1px;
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

.operations-modal_loop {
  --loop-panel-width: min(37.5vw, 720px);
  --modal-right-horizontal-padding: clamp(12px, 1.25vw, 24px);
  --dropdown-background: var(--primary-hover-light-color);
  width: var(--loop-panel-width);

  & :deep(.modal-yui-kit__modal-content) {
    width: var(--loop-panel-width);
    max-width: 100vw;
  }
}

@media (max-width: 767px) {
  .operations-modal_loop {
    --loop-panel-width: min(100vw, 420px);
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

.operations-modal_loop .operations-modal__td-name {
  text-align: center;
  vertical-align: middle;
}

.operations-modal__variable-button {
  max-width: 100%;
  margin-inline: auto;
  white-space: normal;
  overflow-wrap: anywhere;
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
  width: 100%;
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

.operations-modal_loop .operations-modal__compare-row {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 80px), 1fr));
}

.operations-modal_loop .operations-modal__compare-row_variable,
.operations-modal_loop .operations-modal__compare-row_reached {
  grid-template-columns: minmax(0, 1fr);
}

.operations-modal_loop .operations-modal__compare-row > *,
.operations-modal_loop .operations-modal__select-variable {
  width: 100%;
  min-width: 0;
  max-width: 100%;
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
  width: min(700px, 100vw);

  & :deep(.modal-yui-kit__modal-content) {
    width: 100%;
    min-width: 0;
    max-width: 100%;
  }
}

.var-add-modal__system-filter {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  gap: 8px;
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

:deep(.var-add-modal .table__search-th) {
  --th-vertical-padding: 4.5px;
}
</style>
