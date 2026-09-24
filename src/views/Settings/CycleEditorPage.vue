<template>
  <BasePage class="cycle-editor-page" data-testid="CycleEditorPage">
    <template #title>
      {{ isEditMode ? 'Редактирование цикла' : 'Создание цикла' }}
    </template>

    <template #default>
      <!-- ═══════════ Верхняя секция: Белый блок с полями ═══════════ -->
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
          <Panel
            class="cycle-editor-page__details-panel nodrag nopan nowheel"
            position="top-right"
          >
            <div class="cycle-editor-page__field">
              <div class="cycle-editor-page__label">Название</div>
              <YInput
                v-model="form.name"
                class="minor"
                data-testid="CycleEditor-Name"
                placeholder="Введите название"
              />
            </div>
            <div
              v-show="isDescriptionExpanded"
              id="cycle-editor-description"
              class="cycle-editor-page__field cycle-editor-page__field--wide"
            >
              <div class="cycle-editor-page__label">Описание</div>
              <YTextarea
                v-model="form.description"
                data-testid="CycleEditor-Description"
                placeholder="Введите описание"
                type="minor"
              />
            </div>
            <button
              aria-controls="cycle-editor-description"
              class="cycle-editor-page__description-toggle center_block"
              data-testid="CycleEditor-DescriptionToggle"
              type="button"
              :aria-expanded="isDescriptionExpanded"
              :aria-label="
                isDescriptionExpanded ? 'Скрыть описание' : 'Показать описание'
              "
              @click="isDescriptionExpanded = !isDescriptionExpanded"
            >
              <YIcon
                :height="16"
                :name="
                  isDescriptionExpanded
                    ? IconNameEnum.chevronUp
                    : IconNameEnum.chevronDown
                "
                :width="16"
              />
            </button>
          </Panel>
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
import { Panel, VueFlow, useVueFlow } from '@vue-flow/core';
import { Background } from '@vue-flow/background';
import { Controls } from '@vue-flow/controls';
import type { Node, Edge, NodeChange } from '@vue-flow/core';

import {
  Button as YButton,
  Icon as YIcon,
  IconNameEnum,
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
import useCyclesApi, {
  createCycleOperationSnapshot,
  getCycleVariableValues
} from '@/api/cycles';
import useOperationsApi from '@/api/operations';
import useVariablesApi from '@/api/variables';
import { showMessage } from '@/utils';
import { isDelayOperation } from '@/utils/operation';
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
const { setNodes: setFlowNodes, setEdges: setFlowEdges } = useVueFlow();
const editId = route.params.id ? Number(route.params.id) : null;
const copySourceIdValue =
  typeof route.query.copyFrom === 'string'
    ? Number(route.query.copyFrom)
    : null;
const copySourceId: number | null =
  copySourceIdValue !== null &&
  Number.isInteger(copySourceIdValue) &&
  copySourceIdValue > 0
    ? copySourceIdValue
    : null;
const isSaving = ref(false);
const isVariableSaving = ref(false);
const isDescriptionExpanded = ref(false);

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
const cycleNodeDragHandle = '.cycle-action-node__header';
type CycleBranch = 'main' | 'pause' | 'stop';

const MAIN_BRANCH_Y = 150;
const PAUSE_BRANCH_Y = 480;
const STOP_BRANCH_Y = 810;
const NODE_HORIZONTAL_GAP = 320;
let nodeIdCounter = 0;

const generateNodeId = (): string => `node_${++nodeIdCounter}`;

const setCycleGraph = (nextNodes: Node[], nextEdges: Edge[]): void => {
  nodes.value = nextNodes;
  edges.value = nextEdges;
  updateNodeFlags();
  setFlowNodes(nextNodes);
  setFlowEdges(nextEdges);
};

const createCycleEdge = (
  source: string,
  target: string,
  branch: CycleBranch,
  handles: {
    sourceHandle?: string;
    targetHandle?: string;
  } = {}
): Edge => ({
  id: `edge_${branch}_${source}_${target}`,
  source,
  target,
  sourceHandle: handles.sourceHandle ?? 'output',
  targetHandle: handles.targetHandle ?? 'input',
  type: 'smoothstep',
  animated: true,
  data: { branch },
  style: {
    stroke: branch === 'pause' ? '#f59e0b' : '#4d7cfe',
    strokeWidth: 2
  }
});

const getNodeBranch = (node: Node): CycleBranch => {
  if (node.data.branch === 'pause') return 'pause';
  if (node.data.branch === 'stop') return 'stop';

  return 'main';
};

const getEdgeBranch = (edge: Edge): CycleBranch => {
  if (edge.data?.branch === 'pause') return 'pause';
  if (edge.data?.branch === 'stop') return 'stop';

  return 'main';
};

const getBranchY = (branch: CycleBranch): number => {
  if (branch === 'pause') return PAUSE_BRANCH_Y;
  if (branch === 'stop') return STOP_BRANCH_Y;

  return MAIN_BRANCH_Y;
};

// ─── Инициализация ─────────────────────────────────────────────────────────
const createDefaultNodes = (): void => {
  const startId = generateNodeId();
  const stopId = generateNodeId();
  const pauseId = generateNodeId();
  const endId = generateNodeId();

  const nextNodes: Node[] = [
    {
      id: startId,
      type: 'cycleAction',
      dragHandle: cycleNodeDragHandle,
      position: { x: 50, y: MAIN_BRANCH_Y },
      data: {
        nodeId: startId,
        title: 'Запуск станции',
        description: 'Включение',
        isFixed: true,
        isLast: false,
        isStart: true,
        branch: 'main'
      }
    },
    {
      id: stopId,
      type: 'cycleAction',
      dragHandle: cycleNodeDragHandle,
      position: { x: 50, y: STOP_BRANCH_Y },
      data: {
        nodeId: stopId,
        title: 'Кнопка стоп',
        description: 'Остановка',
        isFixed: true,
        isLast: false,
        isStopTrigger: true,
        branch: 'stop'
      }
    },
    {
      id: pauseId,
      type: 'cycleAction',
      dragHandle: cycleNodeDragHandle,
      position: { x: 50, y: PAUSE_BRANCH_Y },
      data: {
        nodeId: pauseId,
        title: 'Кнопка пауза',
        description: 'Приостановка',
        isFixed: true,
        isLast: false,
        isPauseTrigger: true,
        branch: 'pause'
      }
    },
    {
      id: endId,
      type: 'cycleAction',
      dragHandle: cycleNodeDragHandle,
      position: { x: 50 + NODE_HORIZONTAL_GAP, y: MAIN_BRANCH_Y },
      data: {
        nodeId: endId,
        title: 'Выключение',
        description: 'Выключение',
        isFixed: true,
        isLast: true,
        isFinish: true,
        branch: 'main'
      }
    }
  ];

  const nextEdges: Edge[] = [
    createCycleEdge(startId, endId, 'main'),
    createCycleEdge(startId, stopId, 'stop', {
      sourceHandle: 'stop-output',
      targetHandle: 'stop-input'
    }),
    createCycleEdge(stopId, endId, 'stop', {
      targetHandle: 'stop-input'
    }),
    createCycleEdge(startId, pauseId, 'pause', {
      sourceHandle: 'stop-output',
      targetHandle: 'stop-input'
    }),
    createCycleEdge(pauseId, endId, 'pause', {
      targetHandle: 'stop-input'
    })
  ];

  setCycleGraph(nextNodes, nextEdges);
};

const loadCycleForEdit = (cycleId: number): void => {
  nodeOverrides.clear();
  const cycle = cycleStore.allCycles.find(c => c.id === cycleId);
  if (!cycle) return createDefaultNodes();

  form.name = cycle.name;
  form.description = cycle.description;

  const nextNodes: Node[] = [];
  const nextEdges: Edge[] = [];
  const mainOperationActions = cycle.actions.slice(1, -1);
  const stopActions = cycle.stopActions.length
    ? cycle.stopActions
    : [
        {
          id: 1,
          title: 'Кнопка стоп',
          description: 'Остановка',
          duration: 0
        },
        cycle.actions[cycle.actions.length - 1]
      ];
  const pauseActions = cycle.pauseActions.length
    ? cycle.pauseActions
    : [
        {
          id: 1,
          title: 'Кнопка пауза',
          description: 'Приостановка',
          duration: 0
        },
        cycle.actions[cycle.actions.length - 1]
      ];
  const stopOperationActions = stopActions.slice(1, -1);
  const pauseOperationActions = pauseActions.slice(1, -1);
  const endColumn = Math.max(
    mainOperationActions.length + 1,
    stopOperationActions.length + 1,
    pauseOperationActions.length + 1,
    1
  );
  const startId = generateNodeId();
  const stopId = generateNodeId();
  const pauseId = generateNodeId();
  const endId = generateNodeId();
  const startAction = cycle.actions[0];
  const endAction = cycle.actions[cycle.actions.length - 1];
  const stopAction = stopActions[0];
  const pauseAction = pauseActions[0];

  nextNodes.push(
    {
      id: startId,
      type: 'cycleAction',
      dragHandle: cycleNodeDragHandle,
      position: { x: 50, y: MAIN_BRANCH_Y },
      data: {
        nodeId: startId,
        title: startAction?.title ?? 'Запуск станции',
        description: startAction?.description ?? 'Включение',
        isFixed: true,
        isLast: false,
        isStart: true,
        branch: 'main'
      }
    },
    {
      id: stopId,
      type: 'cycleAction',
      dragHandle: cycleNodeDragHandle,
      position: { x: 50, y: STOP_BRANCH_Y },
      data: {
        nodeId: stopId,
        title: stopAction?.title ?? 'Кнопка стоп',
        description: stopAction?.description ?? 'Остановка',
        isFixed: true,
        isLast: false,
        isStopTrigger: true,
        branch: 'stop'
      }
    },
    {
      id: pauseId,
      type: 'cycleAction',
      dragHandle: cycleNodeDragHandle,
      position: { x: 50, y: PAUSE_BRANCH_Y },
      data: {
        nodeId: pauseId,
        title: pauseAction?.title ?? 'Кнопка пауза',
        description: pauseAction?.description ?? 'Приостановка',
        isFixed: true,
        isLast: false,
        isPauseTrigger: true,
        branch: 'pause'
      }
    },
    {
      id: endId,
      type: 'cycleAction',
      dragHandle: cycleNodeDragHandle,
      position: {
        x: 50 + endColumn * NODE_HORIZONTAL_GAP,
        y: MAIN_BRANCH_Y
      },
      data: {
        nodeId: endId,
        title: endAction?.title ?? 'Выключение',
        description: endAction?.description ?? 'Выключение',
        isFixed: true,
        isLast: true,
        isFinish: true,
        branch: 'main'
      }
    }
  );

  const appendOperationNode = (
    action: ICycleAction,
    index: number,
    branch: CycleBranch
  ): string => {
    const id = generateNodeId();

    const variableOverrides: Record<number, number> = {};
    (action.variableValues ?? []).forEach(ov => {
      variableOverrides[ov.variableId] = ov.value;
    });
    nodeOverrides.setNodeOverrides(id, variableOverrides);

    const liveOperation = action.operationId
      ? opVarStore.getOperationById(action.operationId)
      : null;
    const delayOperation = liveOperation ?? action.operationSnapshot;
    const isDelay = !!delayOperation && isDelayOperation(delayOperation);
    const delaySeconds = isDelay
      ? (delayOperation.waitAssignments?.[0]?.waitMs ?? 0) / 1000
      : undefined;

    nextNodes.push({
      id,
      type: 'cycleAction',
      dragHandle: cycleNodeDragHandle,
      position: {
        x: 50 + index * NODE_HORIZONTAL_GAP,
        y: getBranchY(branch)
      },
      data: {
        nodeId: id,
        title: isDelay ? 'Задержка' : action.title,
        description: action.description,
        operationId: action.operationId,
        operationSnapshot: action.operationSnapshot,
        isOperationOutdated: action.isOperationOutdated,
        isFixed: false,
        isLast: false,
        isDelay,
        delaySeconds,
        branch
      }
    });

    return id;
  };

  let previousMainId = startId;
  mainOperationActions.forEach((action, index) => {
    const id = appendOperationNode(action, index + 1, 'main');
    nextEdges.push(createCycleEdge(previousMainId, id, 'main'));
    previousMainId = id;
  });
  nextEdges.push(createCycleEdge(previousMainId, endId, 'main'));

  nextEdges.push(
    createCycleEdge(startId, stopId, 'stop', {
      sourceHandle: 'stop-output',
      targetHandle: 'stop-input'
    })
  );
  let previousStopId = stopId;
  stopOperationActions.forEach((action, index) => {
    const id = appendOperationNode(action, index + 1, 'stop');
    nextEdges.push(createCycleEdge(previousStopId, id, 'stop'));
    previousStopId = id;
  });
  nextEdges.push(
    createCycleEdge(previousStopId, endId, 'stop', {
      targetHandle: 'stop-input'
    })
  );

  nextEdges.push(
    createCycleEdge(startId, pauseId, 'pause', {
      sourceHandle: 'stop-output',
      targetHandle: 'stop-input'
    })
  );
  let previousPauseId = pauseId;
  pauseOperationActions.forEach((action, index) => {
    const id = appendOperationNode(action, index + 1, 'pause');
    nextEdges.push(createCycleEdge(previousPauseId, id, 'pause'));
    previousPauseId = id;
  });
  nextEdges.push(
    createCycleEdge(previousPauseId, endId, 'pause', {
      targetHandle: 'stop-input'
    })
  );

  setCycleGraph(nextNodes, nextEdges);
};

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
  seconds: 5
});

const canAddDelayAfter = (nodeId: string): boolean => {
  const node = nodes.value.find(candidate => candidate.id === nodeId);
  if (!node || node.data.isDelay) return false;

  const branch = getNodeBranch(node);
  const nextEdge = edges.value.find(
    edge => edge.source === nodeId && getEdgeBranch(edge) === branch
  );
  const nextNode = nextEdge
    ? nodes.value.find(candidate => candidate.id === nextEdge.target)
    : undefined;

  return nextNode?.data.isDelay !== true;
};

const handleAddDelay = (afterNodeId: string): void => {
  if (!canAddDelayAfter(afterNodeId)) {
    showMessage('', 'Нельзя добавлять две задержки подряд', 'w');
    return;
  }

  delayPopup.afterNodeId = afterNodeId;
  delayPopup.seconds = 5;
  delayPopup.show = true;
  setTimeout(() => {
    delayPopup.open = true;
  }, 10);
};

const closeDelayPopup = (): void => {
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

const confirmAddDelay = (): void => {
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

  if (!canAddDelayAfter(afterNodeId)) {
    showMessage('', 'Нельзя добавлять две задержки подряд', 'w');
    closeDelayPopup();
    return;
  }

  insertAction(null, afterNodeId, {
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
  op: IOperation | null,
  afterNodeId: string,
  extraData: Record<string, unknown> = {}
): void => {
  const afterNode = nodes.value.find(n => n.id === afterNodeId);
  if (!afterNode) return;

  const branch = getNodeBranch(afterNode);
  const edgeIndex = edges.value.findIndex(
    edge => edge.source === afterNodeId && getEdgeBranch(edge) === branch
  );
  const nextNodeId = edgeIndex >= 0 ? edges.value[edgeIndex].target : null;

  const newId = generateNodeId();
  const newNode: Node = {
    id: newId,
    type: 'cycleAction',
    dragHandle: cycleNodeDragHandle,
    position: {
      x: afterNode.position.x + NODE_HORIZONTAL_GAP,
      y: afterNode.position.y
    },
    data: {
      nodeId: newId,
      title: op?.name ?? '',
      description: op?.description ?? '',
      operationId: op?.id,
      operationSnapshot: op ? createCycleOperationSnapshot(op) : undefined,
      isFixed: false,
      isLast: false,
      ...extraData,
      branch
    }
  };

  nodes.value.push(newNode);

  if (edgeIndex >= 0) {
    edges.value.splice(edgeIndex, 1);
  }

  edges.value.push(createCycleEdge(afterNodeId, newId, branch));

  if (nextNodeId) {
    const nextNode = nodes.value.find(node => node.id === nextNodeId);
    edges.value.push(
      createCycleEdge(newId, nextNodeId, branch, {
        targetHandle:
          branch !== 'main' && nextNode?.data.isFinish ? 'stop-input' : 'input'
      })
    );
    shiftNodesRight(nextNodeId, NODE_HORIZONTAL_GAP);
  }

  updateNodeFlags();
};

const shiftNodesRight = (startId: string, dx: number): void => {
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

const handleDeleteNode = (nodeId: string): void => {
  const node = nodes.value.find(n => n.id === nodeId);
  if (!node || node.data.isFixed) return;

  const branch = getNodeBranch(node);
  const inEdge = edges.value.find(
    edge => edge.target === nodeId && getEdgeBranch(edge) === branch
  );
  const outEdge = edges.value.find(
    edge => edge.source === nodeId && getEdgeBranch(edge) === branch
  );

  nodes.value = nodes.value.filter(n => n.id !== nodeId);
  edges.value = edges.value.filter(
    e => e.source !== nodeId && e.target !== nodeId
  );

  if (inEdge && outEdge) {
    const targetNode = nodes.value.find(node => node.id === outEdge.target);
    edges.value.push(
      createCycleEdge(inEdge.source, outEdge.target, branch, {
        targetHandle:
          branch !== 'main' && targetNode?.data.isFinish
            ? 'stop-input'
            : 'input'
      })
    );
  }

  updateNodeFlags();
};

const updateNodeFlags = (): void => {
  for (const node of nodes.value) {
    const hasOutgoing = edges.value.some(e => e.source === node.id);
    const branch = getNodeBranch(node);
    const nextEdge = edges.value.find(
      edge => edge.source === node.id && getEdgeBranch(edge) === branch
    );
    const nextNode = nextEdge
      ? nodes.value.find(candidate => candidate.id === nextEdge.target)
      : undefined;

    node.data = {
      ...node.data,
      isLast: !hasOutgoing,
      canAddDelay: node.data.isDelay !== true && nextNode?.data.isDelay !== true
    };
  }
};

// ─── Сохранение / Навигация ────────────────────────────────────────────────
const goBack = (): void => {
  router.push({ name: 'cycles' });
};

const getStartNode = (): Node | undefined => {
  return nodes.value.find(
    node => !edges.value.some(edge => edge.target === node.id)
  );
};

const getBranchNodes = (branch: CycleBranch): Node[] => {
  const orderedNodes: Node[] = [];
  const visited = new Set<string>();
  let current: Node | undefined;

  if (branch === 'stop') {
    current = nodes.value.find(node => node.data.isStopTrigger === true);
  } else if (branch === 'pause') {
    current = nodes.value.find(node => node.data.isPauseTrigger === true);
  } else {
    current = getStartNode();
  }

  while (current && !visited.has(current.id)) {
    orderedNodes.push(current);
    visited.add(current.id);

    const nextEdge = edges.value.find(
      edge => edge.source === current?.id && getEdgeBranch(edge) === branch
    );
    current = nextEdge
      ? nodes.value.find(node => node.id === nextEdge.target)
      : undefined;
  }

  return orderedNodes;
};

const getSavedVariableValues = (
  operation: IOperation,
  node: Node
): ICycleActionVariableOverride[] | undefined => {
  const nodeOverridesObj = nodeOverrides.getNodeOverrides(node.id) || {};
  const overrides = getCycleVariableValues(operation, nodeOverridesObj);

  return overrides.length ? overrides : undefined;
};

const buildCycleActions = async (ordered: Node[]): Promise<ICycleAction[]> => {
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

    const liveOperation = operationId
      ? opVarStore.getOperationById(operationId)
      : null;
    const storedSnapshot = node.data.operationSnapshot as
      | IOperation
      | undefined;
    const operationSnapshot = node.data.isDelay
      ? liveOperation
        ? createCycleOperationSnapshot(liveOperation)
        : storedSnapshot
      : storedSnapshot ??
        (liveOperation
          ? createCycleOperationSnapshot(liveOperation)
          : undefined);

    actions.push({
      id: index + 1,
      title: String(node.data.title ?? ''),
      description: String(node.data.description ?? ''),
      duration: Number(node.data.duration) || (operationId ? 10 : 5),
      operationId,
      operationSnapshot,
      variableValues:
        operationSnapshot && !node.data.isDelay
          ? getSavedVariableValues(operationSnapshot, node)
          : undefined
    });
  }

  return actions;
};

const hasConsecutiveDelays = (ordered: Node[]): boolean =>
  ordered.some(
    (node, index) =>
      node.data.isDelay === true && ordered[index + 1]?.data.isDelay === true
  );

const saveCycle = async (): Promise<void> => {
  if (!form.name.trim()) return;
  if (isSaving.value) return;

  const mainNodes = getBranchNodes('main');
  const stopNodes = getBranchNodes('stop');
  const pauseNodes = getBranchNodes('pause');

  if (
    hasConsecutiveDelays(mainNodes) ||
    hasConsecutiveDelays(stopNodes) ||
    hasConsecutiveDelays(pauseNodes)
  ) {
    showMessage('', 'В цикле нельзя сохранять две задержки подряд', 'w');
    return;
  }

  isSaving.value = true;

  try {
    const payload = {
      name: form.name.trim(),
      description: form.description,
      actions: await buildCycleActions(mainNodes),
      stopActions: await buildCycleActions(stopNodes),
      pauseActions: await buildCycleActions(pauseNodes)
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

    if (copySourceId) {
      const sourceCycle = await cyclesApi.fetchCycle(copySourceId, operations);
      cycleStore.upsertCycle(sourceCycle);
      loadCycleForEdit(sourceCycle.id);
      form.name = `${sourceCycle.name} — копия`;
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
:global(body:has(.cycle-editor-page)) {
  overflow-y: hidden;
}

/* ═══════ Белый блок информации (как Creator) ═══════ */
.cycle-editor-page :deep(.base-page__content) {
  overflow: hidden;
}

.cycle-editor-page__details-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: calc(100% - 30px);
  padding: 16px;
  overflow: visible;
  background: var(--white, #fff);
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 5px;
  box-shadow: 0 0 22px 0 #00000012;
}

.cycle-editor-page__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 300px;
  flex: none;
}

.cycle-editor-page__field--wide :deep(textarea) {
  resize: none;
  width: 300px;
  max-width: 300px;
}

.cycle-editor-page__description-toggle {
  position: absolute;
  bottom: -12px;
  left: 50%;
  width: 24px;
  height: 24px;
  padding: 0;
  transform: translateX(-50%);
  border: 0;
  border-radius: 50%;
  box-shadow: 0 0 22px 0 #00000012;
  background-color: var(--surface-overlay, #fff);
  color: var(--text-primary, #181818);
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.cycle-editor-page__description-toggle:hover {
  background-color: var(--action-secondary-hover-bg, #f1f5f9);
}

.cycle-editor-page__description-toggle:focus-visible {
  outline: 2px solid var(--primary-color, #4d7cfe);
  outline-offset: 2px;
}

.cycle-editor-page__label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color, #181818);
}

/* ═══════ Канвас ═══════ */
.cycle-editor-page__canvas {
  height: calc(100vh - 160px);
  height: calc(100dvh - 160px);
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--border-color, #e0e0e0);
  background: #f5f7fa;
  margin-bottom: 0;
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
