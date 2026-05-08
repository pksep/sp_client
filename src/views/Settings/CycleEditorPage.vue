<template>
  <BasePage class="cycle-editor-page" data-testid="CycleEditorPage">
    <template #title>
      {{ isEditMode ? 'Редактирование цикла' : 'Создание цикла' }}
    </template>

    <template #default>
      <!-- ═══════════ Верхняя секция: Белый блок с полями ═══════════ -->
      <section class="cycle-editor-page__info">
        <div class="cycle-editor-page__field">
          <div class="cycle-editor-page__label">Название</div>
          <YInput
            v-model="form.name"
            class="minor"
            data-testid="CycleEditor-Name"
            placeholder="Введите название"
          />
        </div>
        <div class="cycle-editor-page__field cycle-editor-page__field--wide">
          <div class="cycle-editor-page__label">Описание</div>
          <YTextarea
            v-model="form.description"
            data-testid="CycleEditor-Description"
            placeholder="Введите описание"
            type="minor"
          />
        </div>
      </section>

      <!-- ═══════════ Канвас vue-flow ═══════════ -->
      <section class="cycle-editor-page__canvas">
        <VueFlow
          class="cycle-editor-page__flow"
          :default-edge-options="{
            type: 'smoothstep',
            animated: true,
            style: { stroke: '#4d7cfe', strokeWidth: 2 }
          }"
          :default-viewport="{ x: 50, y: 50, zoom: 0.9 }"
          :edges="edges"
          :max-zoom="2"
          :min-zoom="0.3"
          :node-types="nodeTypes"
          :nodes="nodes"
          @nodes-change="onNodesChange"
        >
          <Background pattern-color="#ddd" :gap="20" :size="1" />
          <Controls position="bottom-left" />
        </VueFlow>
      </section>

      <!-- ═══════════ Footer: ButtonSaveAndCancel ═══════════ -->
      <ButtonSaveAndCancel
        data-testid="CycleEditor-ButtonSaveAndCancel"
        exit-path="cycles"
        route-name="cycles-editor"
        @save="saveCycle"
      >
        <div class="cycle-editor-page__footer-center">
          <YButton
            data-testid="CycleEditor-Back"
            size="medium"
            type="outline"
            @click="goBack"
          >
            Вернуться
          </YButton>
          <YButton
            data-testid="CycleEditor-Save"
            size="medium"
            :disabled="!form.name.trim()"
            @click="saveCycle"
          >
            Сохранить
          </YButton>
        </div>
      </ButtonSaveAndCancel>

      <!-- ═══════════ Модальное окно выбора действия ═══════════ -->
      <YModal
        v-if="addPopup.show"
        class="cycle-add-modal"
        data-testid="CycleEditor-AddModal"
        :open="addPopup.open"
        @close="closeAddPopup"
      >
        <div class="cycle-add-modal__content">
          <div class="cycle-add-modal__main">
            <h3 data-testid="CycleEditor-AddModal-Title">Добавить действие</h3>

            <YTableNew
              class="cycle-add-modal__table"
              is-show-vertical-scroll
              @unmount-scroll="() => {}"
            >
              <template #head>
                <YHeadTableRowNew class="cycle-add-modal__head-row">
                  <YTableTh class="cycle-add-modal__th cycle-add-modal__cell"
                    >№</YTableTh
                  >
                  <YTableTh class="cycle-add-modal__th cycle-add-modal__cell"
                    >Название</YTableTh
                  >
                  <YTableTh class="cycle-add-modal__th cycle-add-modal__cell"
                    >Описание</YTableTh
                  >
                </YHeadTableRowNew>
              </template>

              <template #search>
                <YSearch
                  v-model="addPopup.search"
                  data-testid="CycleEditor-AddSearch"
                  placeholder="Поиск по названию"
                  show-history
                  @enter="(v: string) => (addPopup.search = v)"
                />
              </template>

              <template #body>
                <YTableRowNew
                  v-for="(op, index) in filteredOperations"
                  :key="op.id"
                  class="cycle-add-modal__row"
                  :class="{
                    'cycle-add-modal__row_active': addPopup.selectedId === op.id
                  }"
                  :data-testid="`CycleEditor-AddRow-${op.id}`"
                  @click="addPopup.selectedId = op.id"
                >
                  <YTableTd
                    class="cycle-add-modal__cell cycle-add-modal__cell-center"
                  >
                    {{ index + 1 }}
                  </YTableTd>
                  <YTableTd class="cycle-add-modal__cell">
                    {{ op.name }}
                  </YTableTd>
                  <YTableTd class="cycle-add-modal__cell">
                    {{ op.description }}
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>
          </div>

          <div class="cycle-add-modal__footer">
            <div class="cycle-add-modal__buttons">
              <YButton
                data-testid="CycleEditor-AddCancel"
                type="outline"
                @click="closeAddPopup"
              >
                Отменить
              </YButton>
              <YButton
                data-testid="CycleEditor-AddConfirm"
                :disabled="!addPopup.selectedId"
                @click="confirmAddAction"
              >
                Добавить
              </YButton>
            </div>
          </div>
        </div>
      </YModal>

      <!-- ═══════════ Модальное окно редактирования действия ═══════════ -->
      <OperationEditModal
        v-if="editPopup.show"
        data-testid-prefix="CycleEditorEditModal"
        title="Редактирование действия"
        wide
        :form="editPopup.form"
        :show="editPopup.show"
        @close="closeEditPopup"
        @save="confirmEditAction"
      />

      <ModalRight
        v-if="variableEditPopup.open"
        class="cycle-variable-modal"
        :open="variableEditPopup.open"
        @unmount-close="closeVariableEditPopup"
      >
        <template #title>Редактирование переменной</template>

        <template #default>
          <div class="cycle-variable-modal__field">
            <div class="cycle-variable-modal__label">Название</div>
            <YInput
              v-model="variableEditPopup.form.name"
              class="minor"
              data-testid="CycleEditorVariableModal-Name"
              placeholder="Введите название"
            />
          </div>

          <div class="cycle-variable-modal__field">
            <div class="cycle-variable-modal__label">Описание</div>
            <YTextarea
              v-model="variableEditPopup.form.description"
              class="cycle-variable-modal__textarea"
              data-testid="CycleEditorVariableModal-Description"
              placeholder="Введите описание"
              type="minor"
            />
          </div>

          <div
            class="cycle-variable-modal__numbers-row"
            :class="{
              'cycle-variable-modal__numbers-row_single':
                variableEditPopup.form.fieldType === 'Boolean'
            }"
          >
            <div class="cycle-variable-modal__field">
              <div class="cycle-variable-modal__label">Адрес регистра</div>
              <YInputNumber
                v-model="variableEditPopup.form.registerAddress"
                class="cycle-variable-modal__input"
                data-testid="CycleEditorVariableModal-RegisterAddress"
                size="small"
                :min="0"
              />
            </div>

            <template v-if="variableEditPopup.form.fieldType !== 'Boolean'">
              <div class="cycle-variable-modal__field">
                <div class="cycle-variable-modal__label">Мин</div>
                <YInputNumber
                  v-model="variableEditPopup.form.minValue"
                  class="cycle-variable-modal__input"
                  data-testid="CycleEditorVariableModal-MinValue"
                  size="small"
                  :max="variableEditPopup.form.maxValue ?? undefined"
                  :step="variableRangeStep"
                  @update:model-value="handleVariableMinValueChange"
                />
              </div>

              <div class="cycle-variable-modal__field">
                <div class="cycle-variable-modal__label">Макс</div>
                <YInputNumber
                  v-model="variableEditPopup.form.maxValue"
                  class="cycle-variable-modal__input"
                  data-testid="CycleEditorVariableModal-MaxValue"
                  size="small"
                  :min="variableEditPopup.form.minValue ?? undefined"
                  :step="variableRangeStep"
                  @update:model-value="handleVariableMaxValueChange"
                />
              </div>
            </template>
          </div>

          <div
            class="cycle-variable-modal__filters-row"
            :class="{
              'cycle-variable-modal__filters-row_triple':
                variableEditPopup.form.fieldType !== 'Boolean' &&
                variableEditPopup.form.unit === 'tons',
              'cycle-variable-modal__filters-row_single':
                variableEditPopup.form.fieldType === 'Boolean'
            }"
          >
            <div class="cycle-variable-modal__filter-field">
              <div class="cycle-variable-modal__label">Тип поля:</div>
              <YBaseFilter
                v-model="variableEditPopup.form.fieldType"
                class="cycle-variable-modal__filter"
                data-testid="CycleEditorVariableModal-FieldType"
                default-option="Число"
                :options="variableFieldTypeOptions"
              />
            </div>

            <div
              v-if="variableEditPopup.form.fieldType !== 'Boolean'"
              class="cycle-variable-modal__filter-field"
            >
              <div class="cycle-variable-modal__label">ЕИ:</div>
              <YBaseFilter
                v-model="variableEditPopup.form.unit"
                class="cycle-variable-modal__filter"
                data-testid="CycleEditorVariableModal-Unit"
                default-option="Не выбрано"
                is-search
                :options="variableUnitOptions"
              />
            </div>

            <div
              v-if="
                variableEditPopup.form.fieldType !== 'Boolean' &&
                variableEditPopup.form.unit === 'tons'
              "
              class="cycle-variable-modal__filter-field"
            >
              <div class="cycle-variable-modal__label">Целевой механизм:</div>
              <YBaseFilter
                v-model="variableEditPopup.form.targetMechanism"
                class="cycle-variable-modal__filter"
                data-testid="CycleEditorVariableModal-TargetMechanism"
                default-option="Не выбрано"
                :options="variableTargetMechanismOptions"
              />
            </div>
          </div>
        </template>

        <template #bottom>
          <div class="cycle-variable-modal__buttons">
            <YButton
              data-testid="CycleEditorVariableModal-Cancel"
              type="outline"
              @click="closeVariableEditPopup"
            >
              Отменить
            </YButton>

            <YButton
              data-testid="CycleEditorVariableModal-Save"
              :disabled="isVariableSaving"
              @click="saveVariableFromEditor"
            >
              Сохранить
            </YButton>
          </div>
        </template>
      </ModalRight>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import {
  ref,
  reactive,
  computed,
  markRaw,
  watch,
  onMounted,
  onUnmounted
} from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { VueFlow } from '@vue-flow/core';
import { Background } from '@vue-flow/background';
import { Controls } from '@vue-flow/controls';
import type { Node, Edge, NodeChange } from '@vue-flow/core';

import {
  Button as YButton,
  TableNew as YTableNew,
  HeadTableRowNew as YHeadTableRowNew,
  TableRowNew as YTableRowNew,
  TableTh as YTableTh,
  TableTd as YTableTd,
  Search as YSearch,
  Modal as YModal,
  Input as YInput,
  BaseFilter as YBaseFilter,
  InputNumber as YInputNumber,
  Textarea as YTextarea
} from '@pksep/yui';

import BasePage from '@/components/BasePage/BasePage.vue';
import ButtonSaveAndCancel from '@/components/Editor/ButtonSaveAndCancel.vue';
import ModalRight from '@/UI/ModalRight.vue';
import CycleActionNode from './components/CycleActionNode.vue';
import OperationEditModal from './components/OperationEditModal.vue';
import { useCycleStore } from '@/stores/cycle';
import { useOperationVariableStore } from '@/stores/operation-variable';
import useCyclesApi from '@/api/cycles';
import useOperationsApi from '@/api/operations';
import useVariablesApi from '@/api/variables';
import { showMessage } from '@/utils';
import type { ICycleAction } from '@/stores/interfaces/cycle';
import type { IOperation } from '@/stores/interfaces/operation';
import type { IOperationVariable } from '@/stores/interfaces/operation';
import type {
  IVariable,
  VariableFieldType,
  VariableTargetMechanism,
  VariableUnit
} from '@/stores/interfaces/variable';

defineOptions({ name: 'CycleEditorPage' });

const router = useRouter();
const route = useRoute();
const cycleStore = useCycleStore();
const opVarStore = useOperationVariableStore();
const cyclesApi = useCyclesApi();
const operationsApi = useOperationsApi();
const variablesApi = useVariablesApi();
const editId = route.params.id ? Number(route.params.id) : null;
const isSaving = ref(false);
const isVariableSaving = ref(false);

const isEditMode = computed(() => !!route.params.id && route.params.id !== '0');

// ─── Типы нод ──────────────────────────────────────────────────────────────
const nodeTypes = {
  cycleAction: markRaw(CycleActionNode)
};

// ─── Форма ─────────────────────────────────────────────────────────────────
const form = reactive({
  name: '',
  description: ''
});

// ─── Ноды и рёбра ──────────────────────────────────────────────────────────
const nodes = ref<Node[]>([]);
const edges = ref<Edge[]>([]);
let nodeIdCounter = 0;

const generateNodeId = () => `node_${++nodeIdCounter}`;

// ─── Инициализация ─────────────────────────────────────────────────────────
const createDefaultNodes = () => {
  const startId = generateNodeId();
  const endId = generateNodeId();

  nodes.value = [
    {
      id: startId,
      type: 'cycleAction',
      position: { x: 50, y: 120 },
      data: {
        nodeId: startId,
        title: 'Запуск станции',
        description: 'Включение',
        isFixed: true,
        isLast: false
      }
    },
    {
      id: endId,
      type: 'cycleAction',
      position: { x: 350, y: 120 },
      data: {
        nodeId: endId,
        title: 'Выключение',
        description: 'Выключение',
        isFixed: true,
        isLast: true
      }
    }
  ];

  edges.value = [
    {
      id: `edge_${startId}_${endId}`,
      source: startId,
      target: endId,
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#4d7cfe', strokeWidth: 2 }
    }
  ];
};

const loadCycleForEdit = (cycleId: number) => {
  const cycle = cycleStore.allCycles.find(c => c.id === cycleId);
  if (!cycle) return createDefaultNodes();

  form.name = cycle.name;
  form.description = cycle.description;

  nodes.value = [];
  edges.value = [];

  cycle.actions.forEach((action, index) => {
    const id = generateNodeId();
    const isFirst = index === 0;
    const isLast = index === cycle.actions.length - 1;

    nodes.value.push({
      id,
      type: 'cycleAction',
      position: { x: 50 + index * 360, y: 120 },
      data: {
        nodeId: id,
        title: action.title,
        description: action.description,
        operationId: action.operationId,
        isFixed: isFirst || isLast,
        isLast
      }
    });

    if (index > 0) {
      const prevNode = nodes.value[index - 1];
      edges.value.push({
        id: `edge_${prevNode.id}_${id}`,
        source: prevNode.id,
        target: id,
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#4d7cfe', strokeWidth: 2 }
      });
    }
  });
};

// ─── Список операций (для popup) ───────────────────────────────────────────
const filteredOperations = computed(() => {
  const q = addPopup.search.toLowerCase().trim();
  const ops = opVarStore.allOperations;
  if (!q) return ops;
  return ops.filter(
    op =>
      op.name.toLowerCase().includes(q) ||
      op.description.toLowerCase().includes(q)
  );
});

// ─── Модалка добавления ────────────────────────────────────────────────────
const addPopup = reactive({
  show: false,
  open: false,
  afterNodeId: '',
  search: '',
  selectedId: null as number | null
});

const confirmAddAction = () => {
  if (!addPopup.selectedId) return;
  const op = opVarStore.getOperationById(addPopup.selectedId);
  if (!op) return;
  insertAction(op);
  closeAddPopup();
};

// ─── Модалка редактирования ────────────────────────────────────────────────
const editPopup = reactive({
  show: false,
  nodeId: '' as string,
  form: {
    name: '',
    description: '',
    resultVariables: [] as IOperationVariable[],
    characteristicVariables: [] as IOperationVariable[]
  }
});

const handleEditNode = (nodeId: string) => {
  const node = nodes.value.find(n => n.id === nodeId);
  if (!node) return;

  editPopup.nodeId = nodeId;
  editPopup.form.name = node.data.title as string;
  editPopup.form.description = node.data.description as string;

  if (node.data.operationId) {
    const op = opVarStore.getOperationById(node.data.operationId as number);
    editPopup.form.resultVariables = op
      ? op.resultVariables.map(v => ({ ...v }))
      : [];
    editPopup.form.characteristicVariables = op
      ? op.characteristicVariables.map(v => ({ ...v }))
      : [];
  } else {
    editPopup.form.resultVariables = [];
    editPopup.form.characteristicVariables = [];
  }

  editPopup.show = true;
};

const closeEditPopup = () => {
  editPopup.show = false;
};

const confirmEditAction = (data: {
  name: string;
  description: string;
  resultVariables: IOperationVariable[];
  characteristicVariables: IOperationVariable[];
}) => {
  const node = nodes.value.find(n => n.id === editPopup.nodeId);
  if (!node) return;

  node.data = {
    ...node.data,
    title: data.name,
    description: data.description
  };

  if (node.data.operationId) {
    const op = opVarStore.getOperationById(node.data.operationId as number);
    if (op) {
      op.resultVariables = data.resultVariables.map(v => ({ ...v }));
      op.characteristicVariables = data.characteristicVariables.map(v => ({
        ...v
      }));
    }
  }

  closeEditPopup();
};

const variableFieldTypeOptions: Array<{
  key: VariableFieldType;
  value: string;
}> = [
  { key: 'Number', value: 'Число' },
  { key: 'Float', value: 'Число с точкой' },
  { key: 'Boolean', value: 'Логическое' }
];

const variableUnitOptions: Array<{ key: VariableUnit; value: string }> = [
  { key: 'none', value: 'Не выбрано' },
  { key: 'tons', value: 'Тонны' }
];

const variableTargetMechanismOptions: Array<{
  key: VariableTargetMechanism;
  value: string;
}> = [
  { key: 'none', value: 'Не выбрано' },
  { key: 'bath', value: 'Ванна' },
  { key: 'rod', value: 'Шток' }
];

const variableEditPopup = reactive<{
  open: boolean;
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

const variableRangeStep = computed(() =>
  variableEditPopup.form.fieldType === 'Float' ? 0.1 : 1
);

const normalizeVariableRangeByFieldType = () => {
  if (variableEditPopup.form.fieldType !== 'Number') return;

  variableEditPopup.form.minValue =
    variableEditPopup.form.minValue === null
      ? null
      : Math.round(variableEditPopup.form.minValue);
  variableEditPopup.form.maxValue =
    variableEditPopup.form.maxValue === null
      ? null
      : Math.round(variableEditPopup.form.maxValue);
};

const handleVariableMinValueChange = (value: number | null) => {
  variableEditPopup.form.minValue = value;

  if (
    value !== null &&
    variableEditPopup.form.maxValue !== null &&
    value > variableEditPopup.form.maxValue
  ) {
    variableEditPopup.form.maxValue = value;
  }

  normalizeVariableRangeByFieldType();
};

const handleVariableMaxValueChange = (value: number | null) => {
  variableEditPopup.form.maxValue = value;

  if (
    value !== null &&
    variableEditPopup.form.minValue !== null &&
    value < variableEditPopup.form.minValue
  ) {
    variableEditPopup.form.minValue = value;
  }

  normalizeVariableRangeByFieldType();
};

watch(
  () => variableEditPopup.form.fieldType,
  value => {
    if (value === 'Boolean') {
      variableEditPopup.form.unit = 'none';
      variableEditPopup.form.minValue = null;
      variableEditPopup.form.maxValue = null;
      variableEditPopup.form.targetMechanism = 'none';
      return;
    }

    normalizeVariableRangeByFieldType();
  }
);

watch(
  () => variableEditPopup.form.unit,
  value => {
    if (value !== 'tons') {
      variableEditPopup.form.targetMechanism = 'none';
    }
  }
);

const openVariableEditPopup = (variableId: number) => {
  const variable = opVarStore.getVariableById(variableId);
  if (!variable) {
    showMessage('', 'Переменная не найдена', 'w');
    return;
  }

  variableEditPopup.editId = variable.id;
  variableEditPopup.form.name = variable.name;
  variableEditPopup.form.description = variable.description;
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

const buildVariablePayload = (): Omit<IVariable, 'id'> => ({
  name: variableEditPopup.form.name.trim(),
  description: variableEditPopup.form.description,
  registerAddress: variableEditPopup.form.registerAddress,
  fieldType: variableEditPopup.form.fieldType,
  unit: variableEditPopup.form.unit,
  minValue: variableEditPopup.form.minValue,
  maxValue: variableEditPopup.form.maxValue,
  targetMechanism: variableEditPopup.form.targetMechanism
});

const syncVariableInOperations = (variable: IVariable) => {
  opVarStore.allOperations.forEach(operation => {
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

const saveVariableFromEditor = async () => {
  if (!variableEditPopup.editId) return;
  if (!variableEditPopup.form.name.trim()) return;
  if (isVariableSaving.value) return;

  if (
    variableEditPopup.form.unit === 'tons' &&
    variableEditPopup.form.targetMechanism === 'none'
  ) {
    showMessage('', 'Выберите целевой механизм для тонн', 'w');
    return;
  }

  isVariableSaving.value = true;

  try {
    const variable = await variablesApi.updateVariable(
      variableEditPopup.editId,
      buildVariablePayload()
    );
    opVarStore.upsertVariable(variable);
    syncVariableInOperations(variable);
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

// ─── Обработчики нод ───────────────────────────────────────────────────────
const onNodesChange = (changes: NodeChange[]) => {
  for (const change of changes) {
    if (change.type === 'position' && change.position) {
      const node = nodes.value.find(n => n.id === change.id);
      if (node) {
        node.position = change.position;
      }
    }
  }
};

const handleAddNode = (afterNodeId: string) => {
  addPopup.afterNodeId = afterNodeId;
  addPopup.search = '';
  addPopup.selectedId = null;
  addPopup.show = true;
  // nextTick — сначала v-if отрисовывает DOM, потом open запускает анимацию
  setTimeout(() => {
    addPopup.open = true;
  }, 10);
};

const closeAddPopup = () => {
  addPopup.open = false;
  addPopup.search = '';
  addPopup.selectedId = null;
  // Даём анимации завершиться
  setTimeout(() => {
    addPopup.show = false;
  }, 300);
};

const insertAction = (op: IOperation) => {
  const afterNodeId = addPopup.afterNodeId;
  const afterNode = nodes.value.find(n => n.id === afterNodeId);
  if (!afterNode) return;

  const edgeIndex = edges.value.findIndex(e => e.source === afterNodeId);
  const nextNodeId = edgeIndex >= 0 ? edges.value[edgeIndex].target : null;

  const newId = generateNodeId();
  const newNode: Node = {
    id: newId,
    type: 'cycleAction',
    position: {
      x: afterNode.position.x + 360,
      y: afterNode.position.y
    },
    data: {
      nodeId: newId,
      title: op.name,
      description: op.description,
      operationId: op.id,
      isFixed: false,
      isLast: false
    }
  };

  nodes.value.push(newNode);

  if (edgeIndex >= 0) {
    edges.value.splice(edgeIndex, 1);
  }

  edges.value.push({
    id: `edge_${afterNodeId}_${newId}`,
    source: afterNodeId,
    target: newId,
    type: 'smoothstep',
    animated: true,
    style: { stroke: '#4d7cfe', strokeWidth: 2 }
  });

  if (nextNodeId) {
    edges.value.push({
      id: `edge_${newId}_${nextNodeId}`,
      source: newId,
      target: nextNodeId,
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#4d7cfe', strokeWidth: 2 }
    });
    shiftNodesRight(nextNodeId, 360);
  }

  closeAddPopup();
  updateLastFlags();
};

const shiftNodesRight = (startId: string, dx: number) => {
  const visited = new Set<string>();
  const queue = [startId];

  while (queue.length > 0) {
    const id = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);

    const node = nodes.value.find(n => n.id === id);
    if (node) {
      node.position = { x: node.position.x + dx, y: node.position.y };
    }

    for (const edge of edges.value) {
      if (edge.source === id && !visited.has(edge.target)) {
        queue.push(edge.target);
      }
    }
  }
};

const handleDeleteNode = (nodeId: string) => {
  const node = nodes.value.find(n => n.id === nodeId);
  if (!node || node.data.isFixed) return;

  const inEdge = edges.value.find(e => e.target === nodeId);
  const outEdge = edges.value.find(e => e.source === nodeId);

  nodes.value = nodes.value.filter(n => n.id !== nodeId);
  edges.value = edges.value.filter(
    e => e.source !== nodeId && e.target !== nodeId
  );

  if (inEdge && outEdge) {
    edges.value.push({
      id: `edge_${inEdge.source}_${outEdge.target}`,
      source: inEdge.source,
      target: outEdge.target,
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#4d7cfe', strokeWidth: 2 }
    });
  }

  updateLastFlags();
};

const updateLastFlags = () => {
  for (const node of nodes.value) {
    const hasOutgoing = edges.value.some(e => e.source === node.id);
    node.data = { ...node.data, isLast: !hasOutgoing };
  }
};

// ─── Сохранение / Навигация ────────────────────────────────────────────────
const goBack = () => {
  router.push({ name: 'cycles' });
};

const getStartNode = () => {
  return nodes.value.find(
    node => !edges.value.some(edge => edge.target === node.id)
  );
};

const getOrderedNodes = () => {
  const orderedNodes: Node[] = [];
  const visited = new Set<string>();
  let current = getStartNode();

  while (current && !visited.has(current.id)) {
    orderedNodes.push(current);
    visited.add(current.id);

    const nextEdge = edges.value.find(edge => edge.source === current?.id);
    current = nextEdge
      ? nodes.value.find(node => node.id === nextEdge.target)
      : undefined;
  }

  return orderedNodes;
};

const buildCycleActions = (): ICycleAction[] => {
  return getOrderedNodes().map((node, index) => ({
    id: index + 1,
    title: String(node.data.title ?? ''),
    description: String(node.data.description ?? ''),
    duration: Number(node.data.duration) || (node.data.operationId ? 10 : 5),
    operationId: node.data.operationId
      ? Number(node.data.operationId)
      : undefined
  }));
};

const saveCycle = async () => {
  if (!form.name.trim()) return;
  if (isSaving.value) return;

  isSaving.value = true;

  try {
    const payload = {
      name: form.name.trim(),
      description: form.description,
      actions: buildCycleActions()
    };

    if (editId) {
      const cycle = await cyclesApi.updateCycle(
        editId,
        payload,
        opVarStore.allOperations
      );
      cycleStore.upsertCycle(cycle);
      showMessage('', 'Цикл обновлен', 's');
    } else {
      const cycle = await cyclesApi.createCycle(
        payload,
        opVarStore.allOperations
      );
      cycleStore.upsertCycle(cycle);
      showMessage('', 'Цикл создан', 's');
    }

    goBack();
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось сохранить цикл'), 'e');
  } finally {
    isSaving.value = false;
  }
};

// ─── Обработка событий от нод ──────────────────────────────────────────────
const onNodeEvent = (event: CustomEvent) => {
  const { type, nodeId, variableId } = event.detail;
  switch (type) {
    case 'add-node':
      handleAddNode(nodeId);
      break;
    case 'delete-node':
      handleDeleteNode(nodeId);
      break;
    case 'edit-node':
      handleEditNode(nodeId);
      break;
    case 'edit-variable':
      if (typeof variableId === 'number') {
        openVariableEditPopup(variableId);
      }
      break;
  }
};

const handleNodeEvent = (e: Event) => onNodeEvent(e as CustomEvent);

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const loadEditorData = async () => {
  try {
    const [variables, operations] = await Promise.all([
      variablesApi.fetchVariables(),
      operationsApi.fetchOperations()
    ]);

    opVarStore.setVariables(variables);
    opVarStore.setOperations(operations);

    if (editId) {
      const cycle = await cyclesApi.fetchCycle(editId, operations);
      cycleStore.upsertCycle(cycle);
      loadCycleForEdit(cycle.id);
      return;
    }

    createDefaultNodes();
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось загрузить данные редактора цикла'),
      'e'
    );

    if (!nodes.value.length) {
      createDefaultNodes();
    }
  }
};

onMounted(() => {
  window.addEventListener('cycle-node-event', handleNodeEvent);
  loadEditorData();
});

onUnmounted(() => {
  window.removeEventListener('cycle-node-event', handleNodeEvent);
});
</script>

<style>
@import '@vue-flow/core/dist/style.css';
@import '@vue-flow/core/dist/theme-default.css';
@import '@vue-flow/controls/dist/style.css';

.vue-flow__edge-path {
  stroke: #4d7cfe;
  stroke-width: 2;
}

.vue-flow__edge.animated path {
  stroke-dasharray: 5;
  animation: dashdraw 0.5s linear infinite;
}

@keyframes dashdraw {
  to {
    stroke-dashoffset: -10;
  }
}
</style>

<style scoped>
/* ═══════ Белый блок информации (как Creator) ═══════ */
.cycle-editor-page__info {
  display: flex;
  gap: 20px;
  padding: 20px;
  background: var(--white, #fff);
  border-radius: 5px;
  margin-bottom: 16px;
}

.cycle-editor-page__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 300px;
  flex: none;
}

.cycle-editor-page__field--wide :deep(textarea) {
  resize: vertical;
  width: 300px;
  max-width: 300px;
}

.cycle-editor-page__label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color, #181818);
}

/* ═══════ Канвас ═══════ */
.cycle-editor-page__canvas {
  height: calc(100vh - 340px);
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--border-color, #e0e0e0);
  background: #f5f7fa;
  margin-bottom: 100px;
}

.cycle-editor-page__flow {
  width: 100%;
  height: 100%;
  background-color: #f5f7fa;
}

/* ═══════ Footer center (внутри ButtonSaveAndCancel) ═══════ */
.cycle-editor-page__footer-center {
  display: flex;
  gap: 20px;
  justify-content: center;
  align-items: center;
  width: 100%;
  grid-column: 1 / -1;
}

/* ═══════ Модалка добавления действия ═══════ */
.cycle-add-modal {
  overflow-y: auto;
  width: 700px;
  height: 100%;
}

.cycle-add-modal__content {
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 30px;
  height: 100%;
}

.cycle-add-modal__main {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.cycle-add-modal__main h3 {
  margin: 0 0 15px;
  font-weight: bold;
  font-size: 20px;
}

.cycle-add-modal__table {
  flex: 1;
}

.cycle-add-modal__row {
  cursor: pointer;
  transition: background-color 0.15s;
}

.cycle-add-modal__row:hover {
  background-color: var(--primary-hover-light-color, #f0f4ff);
}

.cycle-add-modal__row_active {
  background-color: var(--primary-hover-light-color, #e8eeff) !important;
}

.cycle-add-modal__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.cycle-add-modal__cell:first-child {
  width: 56px;
  text-align: center;
}

.cycle-add-modal__cell:nth-child(2) {
  width: 25%;
}

.cycle-add-modal__cell:nth-child(3) {
  width: auto;
}

.cycle-add-modal__cell-center {
  text-align: center;
}

.cycle-add-modal__footer {
  position: sticky;
  bottom: 30px;
  background-color: var(--white);
}

.cycle-add-modal__buttons {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  border-radius: 5px;
}

.cycle-variable-modal__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cycle-variable-modal__label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

:deep(fieldset.cycle-variable-modal__textarea textarea.input-yui-kit__input) {
  height: 110px;
  color: #181818;
}

.cycle-variable-modal__input {
  max-height: 30px;
}

.cycle-variable-modal__numbers-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.cycle-variable-modal__numbers-row_single {
  grid-template-columns: minmax(0, 1fr);
}

.cycle-variable-modal__numbers-row .cycle-variable-modal__input {
  width: 100%;
}

.cycle-variable-modal__filters-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.cycle-variable-modal__filters-row_triple {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.cycle-variable-modal__filters-row_single {
  grid-template-columns: minmax(0, 1fr);
}

.cycle-variable-modal__filter {
  min-width: 0;
}

.cycle-variable-modal__filter-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.cycle-variable-modal__filter :deep(.base-filter-yui-kit) {
  width: 100%;
  max-width: 100%;
}

.cycle-variable-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>
