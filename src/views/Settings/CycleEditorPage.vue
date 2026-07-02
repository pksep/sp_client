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
        panel-class="cycle-editor-page__bottom-panel"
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

      <!-- ═══════════ Модальное окно добавления задержки ═══════════ -->
      <YDialog
        v-if="delayPopup.show"
        class="operations-modal"
        data-testid="CycleEditor-DelayModal"
        width="420px"
        :open="delayPopup.open"
        @close="closeDelayPopup"
      >
        <div class="operations-modal__content">
          <h3 class="operations-modal__title">Добавить задержку</h3>
          <div class="operations-modal__field">
            <div class="operations-modal__label">Время задержки, сек</div>
            <YInputNumber
              v-model="delayPopup.seconds"
              class="minor table-input operations-modal__value-input"
              data-testid="CycleEditor-DelaySeconds"
              size="small"
              :min="0.1"
            />
          </div>
          <div class="operations-modal__buttons">
            <YButton
              data-testid="CycleEditor-DelayCancel"
              type="outline"
              @click="closeDelayPopup"
            >
              Отменить
            </YButton>
            <YButton
              data-testid="CycleEditor-DelayConfirm"
              @click="confirmAddDelay"
            >
              Добавить
            </YButton>
          </div>
        </div>
      </YDialog>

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

      <VariableEditModal
        v-if="variableEditPopup.open"
        data-testid-prefix="CycleEditorVariableModal"
        :form="variableEditPopup.form"
        :is-saving="isVariableSaving"
        :show="variableEditPopup.open"
        @close="closeVariableEditPopup"
        @save="saveVariableFromEditor"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { ref, reactive, computed, markRaw, onMounted, onUnmounted } from 'vue';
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
  Dialog as YDialog,
  Input as YInput,
  InputNumber as YInputNumber,
  Textarea as YTextarea
} from '@pksep/yui';

import BasePage from '@/components/BasePage/BasePage.vue';
import ButtonSaveAndCancel from '@/components/Editor/ButtonSaveAndCancel.vue';
import CycleActionNode from './components/CycleActionNode.vue';
import OperationEditModal from './components/OperationEditModal.vue';
import VariableEditModal from './components/VariableEditModal.vue';
import { useCycleStore } from '@/stores/cycle';
import { useOperationVariableStore } from '@/stores/operation-variable';
import { useCycleNodeOverrides } from './composables/useCycleNodeOverrides';
import useCyclesApi from '@/api/cycles';
import useOperationsApi from '@/api/operations';
import useVariablesApi from '@/api/variables';
import { showMessage } from '@/utils';
import type {
  ICycleAction,
  ICycleActionVariableOverride
} from '@/stores/interfaces/cycle';
import type { IOperation } from '@/stores/interfaces/operation';
import type { IOperationVariable } from '@/stores/interfaces/operation';
import type { IVariable } from '@/stores/interfaces/variable';

defineOptions({ name: 'CycleEditorPage' });

const router = useRouter();
const route = useRoute();
const cycleStore = useCycleStore();
const opVarStore = useOperationVariableStore();
const nodeOverrides = useCycleNodeOverrides();
const cyclesApi = useCyclesApi();
const operationsApi = useOperationsApi();
const variablesApi = useVariablesApi();
const editId = route.params.id ? Number(route.params.id) : null;
const isSaving = ref(false);
const isVariableSaving = ref(false);

const isEditMode = computed(() => !!route.params.id && route.params.id !== '0');

const variablesByRegisterAddress = computed(
  () =>
    new Map(
      opVarStore.allVariables.map(variable => [
        variable.registerAddress,
        variable.id
      ])
    )
);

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
  nodeOverrides.clear();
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

    // Собираем overrides из actionData в nodeOverrides
    const variableOverrides: Record<number, number> = {};
    (action.variableValues ?? []).forEach(ov => {
      variableOverrides[ov.variableId] = ov.value;
    });
    nodeOverrides.setNodeOverrides(id, variableOverrides);

    const op = action.operationId
      ? opVarStore.getOperationById(action.operationId)
      : null;
    const isDelay = !!op && !isFirst && !isLast && isDelayOperation(op);
    const delaySeconds = isDelay
      ? (op?.waitAssignments?.[0]?.waitMs ?? 0) / 1000
      : undefined;

    nodes.value.push({
      id,
      type: 'cycleAction',
      position: { x: 50 + index * 360, y: 120 },
      data: {
        nodeId: id,
        title: isDelay ? 'Задержка' : action.title,
        description: action.description,
        operationId: action.operationId,
        isFixed: isFirst || isLast,
        isLast,
        isDelay,
        delaySeconds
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

// Операция-задержка = только wait-шаг(и), без записи/сравнения.
const isDelayOperation = (op: IOperation): boolean =>
  (op.waitAssignments?.length ?? 0) > 0 &&
  (op.resultVariables?.length ?? 0) === 0 &&
  (op.compareAssignments?.length ?? 0) === 0;

// ─── Список операций (для popup) ───────────────────────────────────────────
const filteredOperations = computed(() => {
  const q = addPopup.search.toLowerCase().trim();
  // Задержки добавляются отдельной кнопкой «+ Задержка», в пикере действий их не показываем.
  const ops = opVarStore.allOperations.filter(op => !isDelayOperation(op));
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
  insertAction(op, addPopup.afterNodeId);
  closeAddPopup();
};

// ─── Модалка добавления задержки ───────────────────────────────────────────
const delayPopup = reactive({
  show: false,
  open: false,
  afterNodeId: '',
  seconds: 5 as number | string
});

const handleAddDelay = (afterNodeId: string) => {
  delayPopup.afterNodeId = afterNodeId;
  delayPopup.seconds = 5;
  delayPopup.show = true;
  setTimeout(() => {
    delayPopup.open = true;
  }, 10);
};

const closeDelayPopup = () => {
  delayPopup.open = false;
  delayPopup.show = false;
};

// «Задержка» = операция из одного wait-шага. Реюзаем существующую с тем же
// временем, иначе создаём новую (бэкенд исполняет wait-шаг в авто-режиме).
const resolveDelayOperation = async (
  seconds: number
): Promise<IOperation | null> => {
  const waitMs = Math.round(seconds * 1000);
  if (waitMs < 100) return null;

  const existing = opVarStore.allOperations.find(
    candidate =>
      isDelayOperation(candidate) &&
      candidate.waitAssignments?.[0]?.waitMs === waitMs
  );
  if (existing) return existing;

  const created = await operationsApi.createOperation(
    {
      name: `Задержка ${seconds} с`,
      description: '',
      resultVariables: [],
      characteristicVariables: [],
      compareAssignments: [],
      waitAssignments: [{ stepType: 'wait', waitMs, sortOrder: 0 }]
    },
    variablesByRegisterAddress.value
  );
  opVarStore.upsertOperation(created);
  return created;
};

const confirmAddDelay = async () => {
  const seconds = Number(delayPopup.seconds);
  if (!Number.isFinite(seconds) || seconds <= 0) {
    showMessage('', 'Введите время задержки в секундах', 'w');
    return;
  }
  if (Math.round(seconds * 1000) < 100) {
    showMessage('', 'Минимальная задержка — 0.1 секунды', 'w');
    return;
  }
  const afterNodeId = delayPopup.afterNodeId;

  let op: IOperation | null;
  try {
    op = await resolveDelayOperation(seconds);
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось создать задержку'), 'e');
    return;
  }

  if (!op) return;
  insertAction(op, afterNodeId, {
    isDelay: true,
    title: 'Задержка',
    delaySeconds: seconds,
    duration: seconds
  });
  closeDelayPopup();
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

const handleUpdateDelay = (nodeId: string, seconds: number) => {
  const node = nodes.value.find(n => n.id === nodeId);
  if (!node) return;
  node.data = { ...node.data, delaySeconds: seconds, duration: seconds };
};

const handleEditNode = (nodeId: string) => {
  const node = nodes.value.find(n => n.id === nodeId);
  if (!node || node.data.isDelay) return;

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

const confirmEditAction = async (data: {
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

      try {
        const { id, ...operationData } = op;
        const payload = {
          ...operationData,
          name: data.name.trim(),
          description: data.description
        };
        const updated = await operationsApi.updateOperation(
          id,
          payload,
          variablesByRegisterAddress.value
        );
        opVarStore.upsertOperation(updated);
      } catch (error) {
        showMessage(
          '',
          error instanceof Error
            ? error.message
            : 'Не удалось сохранить действие',
          'e'
        );
      }
    }
  }

  closeEditPopup();
};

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

const openVariableEditPopup = (variableId: number) => {
  const variable = opVarStore.getVariableById(variableId);
  if (!variable) {
    showMessage('', 'Переменная не найдена', 'w');
    return;
  }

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

const saveVariableFromEditor = async (payload: Omit<IVariable, 'id'>) => {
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

const insertAction = (
  op: IOperation,
  afterNodeId: string,
  extraData: Record<string, unknown> = {}
) => {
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
      isLast: false,
      ...extraData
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

const getEditableVariableValues = (
  operationId: number,
  node: Node
): ICycleActionVariableOverride[] | undefined => {
  const op = opVarStore.getOperationById(operationId);
  if (!op) return undefined;

  const variables = [
    ...op.resultVariables.filter(
      v => v.editable && (v.compareValueSource ?? 'write') === 'write'
    ),
    ...op.characteristicVariables.filter(v => v.editable)
  ];

  if (!variables.length) return undefined;

  const nodeOverridesObj = nodeOverrides.getNodeOverrides(node.id) || {};

  const overrides = variables
    .filter(v => v.variableId != null)
    .map(v => ({
      variableId: v.variableId as number,
      value:
        v.variableId! in nodeOverridesObj
          ? nodeOverridesObj[v.variableId!]
          : v.value
    }))
    .filter(v => Number.isFinite(v.value));

  return overrides.length ? overrides : undefined;
};

const buildCycleActions = async (): Promise<ICycleAction[]> => {
  const ordered = getOrderedNodes();
  const actions: ICycleAction[] = [];

  for (let index = 0; index < ordered.length; index++) {
    const node = ordered[index];
    let operationId = node.data.operationId
      ? Number(node.data.operationId)
      : undefined;

    // Задержка: операция определяется по текущему (возможно отредактированному
    // прямо в ноде) времени — find-or-create wait-операции.
    if (node.data.isDelay) {
      const seconds = Number(node.data.delaySeconds);
      const delayOp =
        Number.isFinite(seconds) && seconds > 0
          ? await resolveDelayOperation(seconds)
          : null;
      operationId = delayOp?.id ?? operationId;
    }

    actions.push({
      id: index + 1,
      title: String(node.data.title ?? ''),
      description: String(node.data.description ?? ''),
      duration: Number(node.data.duration) || (operationId ? 10 : 5),
      operationId,
      variableValues:
        operationId && !node.data.isDelay
          ? getEditableVariableValues(operationId, node)
          : undefined
    });
  }

  return actions;
};

const saveCycle = async () => {
  if (!form.name.trim()) return;
  if (isSaving.value) return;

  isSaving.value = true;

  try {
    const payload = {
      name: form.name.trim(),
      description: form.description,
      actions: await buildCycleActions()
    };

    if (editId) {
      const cycle = await cyclesApi.updateCycle(
        editId,
        payload,
        opVarStore.allOperations
      );
      cycleStore.upsertCycle(cycle);
      showMessage('', 'Изменения сохранены', 's');

      const refreshed = await cyclesApi.fetchCycle(
        editId,
        opVarStore.allOperations
      );
      cycleStore.upsertCycle(refreshed);
      loadCycleForEdit(refreshed.id);
    } else {
      const cycle = await cyclesApi.createCycle(
        payload,
        opVarStore.allOperations
      );
      cycleStore.upsertCycle(cycle);
      showMessage('', 'Цикл создан', 's');
      goBack();
    }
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
    case 'add-delay':
      handleAddDelay(nodeId);
      break;
    case 'delete-node':
      handleDeleteNode(nodeId);
      break;
    case 'edit-node':
      handleEditNode(nodeId);
      break;
    case 'update-delay':
      if (typeof event.detail.value === 'number') {
        handleUpdateDelay(nodeId, event.detail.value);
      }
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
:deep(.cycle-editor-page__bottom-panel.editor-buttons) {
  display: flex;
  align-items: center;
  justify-content: center;
  left: 50%;
  right: auto;
  width: fit-content;
  min-width: 320px;
  max-width: calc(100vw - 48px);
  transform: translateX(-50%);
}

:deep(.cycle-editor-page__bottom-panel.editor-buttons__large) {
  left: 50%;
  width: fit-content;
}

.cycle-editor-page__footer-center {
  display: flex;
  gap: 20px;
  justify-content: center;
  align-items: center;
}

/* ═══════ Модалка добавления действия ═══════ */
/* Канвас vue-flow создаёт стек-контекст; поднимаем модалку поверх нод. */
.cycle-add-modal {
  overflow-y: auto;
  width: 700px;
  height: 100%;
  z-index: 1100;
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

/* ═══════ Модалка задержки (копия «Редактирование параметра») ═══════ */
.operations-modal {
  width: 420px;
  max-width: calc(100vw - 32px);
  background: #fff;
}

.operations-modal__content {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.operations-modal__title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-color, #181818);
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

.operations-modal__value-input {
  width: 261px;
  max-width: 100%;
  height: 32px !important;
  margin-left: 0;
  font-size: 14px;
  --background: var(--background-light-color) !important;
}

.operations-modal__value-input :deep(.input-yui-kit__input) {
  font-size: 14px !important;
}

:deep(fieldset.input-yui-kit.small.operations-modal__value-input) {
  height: 32px !important;
}

:deep(
    fieldset.input-yui-kit.small.operations-modal__value-input
      input.input-yui-kit__input
  ) {
  padding: 6.5px !important;
  padding-right: 0 !important;
}

.operations-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>
