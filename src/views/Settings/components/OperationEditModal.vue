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
                  <YTooltip hint="Описание" position="top-center" type="white">
                    Описание
                  </YTooltip>
                </th>
                <th class="table-yui-kit__th colored" width="15%">
                  <YTooltip hint="Значение" position="top-center" type="white">
                    Значение
                  </YTooltip>
                </th>
                <th class="table-yui-kit__th colored" width="10%">
                  <YTooltip
                    hint="Единица измерения"
                    position="top-center"
                    type="white"
                  >
                    ЕИ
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
                    {{ v.name }}
                  </td>
                  <td class="table-yui-kit__td left operations-modal__td-desc">
                    {{ v.description }}
                  </td>
                  <td class="table-yui-kit__td">
                    <YInputNumber
                      v-model="v.value"
                      :data-testid="`${dataTestidPrefix}-${section.testIdPrefix}Value-${inx}`"
                      :min="0"
                    />
                  </td>
                  <td class="table-yui-kit__td table-yui-kit__td_center">
                    {{ getVariableUnitLabel(v) }}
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
                <td class="table-yui-kit__td_separator" colspan="7"></td>
              </tr>
              <tr class="table-yui-kit__tr">
                <td class="table-yui-kit__td_buttons" colspan="7">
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
          Добавить переменную
        </h3>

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
            Добавить
          </YButton>
        </div>
      </div>
    </div>
  </YModal>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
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
  Checkbox as YCheckbox,
  Tooltip as YTooltip
} from '@pksep/yui';
import ModalRight from '@/UI/ModalRight.vue';
import { useOperationVariableStore } from '@/stores/operation-variable';
import type { IOperationVariable } from '@/stores/interfaces/operation';
import type { VariableUnit } from '@/stores/interfaces/variable';

defineOptions({ name: 'OperationEditModal' });

const props = defineProps<{
  show: boolean;
  title?: string;
  dataTestidPrefix?: string;
  wide?: boolean;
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

const variableUnitLabels: Record<VariableUnit, string> = {
  none: '—',
  mm: 'мм',
  cm: 'см',
  m: 'м',
  mmps: 'мм/с',
  mps: 'м/с',
  bar: 'бар',
  mpa: 'МПа',
  celsius: '°C',
  seconds: 'сек',
  minutes: 'мин',
  percent: '%',
  lpm: 'л/мин',
  rpm: 'об/мин',
  tons: 'Тонны'
};

const internalForm = reactive({
  name: '',
  description: '',
  resultVariables: [] as IOperationVariable[],
  characteristicVariables: [] as IOperationVariable[]
});

watch(
  () => props.show,
  val => {
    if (!val) return;
    internalForm.name = props.form.name;
    internalForm.description = props.form.description;
    internalForm.resultVariables = props.form.resultVariables.map(v => ({
      ...v
    }));
    internalForm.characteristicVariables =
      props.form.characteristicVariables.map(v => ({ ...v }));
  },
  { immediate: true }
);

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

  const targetVariables = internalForm[addVariablePopup.targetList];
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

const removeVariable = (
  listKey: 'resultVariables' | 'characteristicVariables',
  inx: number
) => {
  internalForm[listKey].splice(inx, 1);
};

const getVariableUnitLabel = (variable: IOperationVariable) => {
  const sourceVariable = store.allVariables.find(
    item => item.registerAddress === variable.registerAddress
  );

  if (!sourceVariable) return '—';

  return variableUnitLabels[sourceVariable.unit] ?? '—';
};

const handleSave = () => {
  emit('save', {
    name: internalForm.name,
    description: internalForm.description,
    resultVariables: internalForm.resultVariables.map(v => ({ ...v })),
    characteristicVariables: internalForm.characteristicVariables.map(v => ({
      ...v
    }))
  });
};
</script>

<style scoped>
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
