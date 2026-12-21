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
          :default-viewport="initialViewport"
          :edges="displayEdges"
          :max-zoom="2"
          :min-zoom="0.3"
          :node-types="nodeTypes"
          :nodes="nodes"
          :nodes-connectable="false"
          :delete-key-code="null"
          @node-click="selectNodeChain"
          @nodes-change="onNodesChange"
          @pane-click="clearChainSelection"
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
                :type="TextareaTypeEnum.minor"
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
        :exit-path="catalogueName"
        panel-class="cycle-editor-page__bottom-panel"
        :route-name="catalogueName + '-editor'"
        @save="saveCycle"
      >
        <div class="cycle-editor-page__footer-center">
          <YButton
            data-testid="CycleEditor-Back"
            :size="SizesEnum.medium"
            :type="ButtonTypeEnum.outline"
            @click="goBack"
          >
            Вернуться
          </YButton>
          <YButton
            data-testid="CycleEditor-Save"
            :size="SizesEnum.medium"
            :disabled="!form.name.trim()"
            @click="saveCycle"
          >
            Сохранить
          </YButton>
        </div>
      </ButtonSaveAndCancel>

      <!-- ═══════════ Модальное окно выбора действия ═══════════ -->
      <ModalConfirm
        v-if="pendingRemoval"
        :open="true"
        cancel-label="Отмена"
        confirm-label="Удалить"
        @unmount-close="pendingRemoval = null"
        @unmount-confirm="confirmRemoval"
      >
        <template #title>
          {{
            pendingRemoval.deleteNode
              ? 'Удалить действие вместе с цепочкой?'
              : 'Вы уверены, что хотите удалить цепочку?'
          }}
        </template>
        Будут удалены условие и все действия этой цепочки.
      </ModalConfirm>

      <ActionPickerModal
        v-if="addAfterNodeId !== null"
        test-id-prefix="CycleEditor"
        :operations="pickerOperations"
        @close="addAfterNodeId = null"
        @select="confirmAddAction"
      />

      <CycleActionModal
        v-if="actionPopup"
        data-testid-prefix="CycleEditorEditModal"
        :adding="actionPopup.mode === 'insert'"
        :snapshot="actionPopup.snapshot"
        @close="actionPopup = null"
        @save="saveCycleAction"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import {
  ref,
  shallowRef,
  type Ref,
  reactive,
  computed,
  markRaw,
  nextTick,
  onMounted,
  onUnmounted
} from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { MarkerType, Panel, VueFlow, useVueFlow } from '@vue-flow/core';
import { Background } from '@vue-flow/background';
import { Controls } from '@vue-flow/controls';
import type { Node, Edge, NodeChange } from '@vue-flow/core';

import {
  Button as YButton,
  ButtonTypeEnum,
  SizesEnum,
  TextareaTypeEnum,
  Icon as YIcon,
  IconNameEnum,
  Input as YInput,
  Textarea as YTextarea
} from '@pksep/yui';

import BasePage from '@/components/BasePage/BasePage.vue';
import ButtonSaveAndCancel from '@/components/Editor/ButtonSaveAndCancel.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import CycleActionNode from './components/CycleActionNode.vue';
import CycleActionModal from './components/CycleActionModal.vue';
import ActionPickerModal from './components/ActionPickerModal.vue';
import type { ICycle } from '@/stores/interfaces/cycle';
import { useOperationVariableStore } from '@/stores/operation-variable';
import { useCycleNodeOverrides } from './composables/useCycleNodeOverrides';
import useCyclesApi, {
  createCycleOperationSnapshot,
  getCycleActionOperation,
  getCycleVariableValues
} from '@/api/cycles';
import useOperationsApi from '@/api/operations';
import useVariablesApi from '@/api/variables';
import { showMessage } from '@/utils';
import { createUuid } from '@/utils/uuid';
import { isDelayOperation } from '@/utils/operation';
import type {
  ICycleAction,
  ICycleActionVariableOverride
} from '@/stores/interfaces/cycle';
import type { IOperation } from '@/stores/interfaces/operation';

defineOptions({ name: 'CycleEditorPage' });

const router = useRouter();
const route = useRoute();
const isTest = route.meta.testCycles === true;
const catalogueName = isTest ? 'test-cycles' : 'cycles';
const opVarStore = useOperationVariableStore();
const nodeOverrides = useCycleNodeOverrides();
const cyclesApi = useCyclesApi();
const operationsApi = useOperationsApi();
const variablesApi = useVariablesApi();
const {
  findNode,
  setNodes: setFlowNodes,
  setCenter,
  vueFlowRef,
  setViewport,
  getViewport
} = useVueFlow();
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
const isDescriptionExpanded = ref(false);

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
const nodes: Ref<Node[]> = ref([]);
const edges = shallowRef<Edge[]>([]);
const cycleNodeDragHandle = '.cycle-action-node__header';
type CycleBranch = 'main' | 'pause' | 'stop';

const cycleBranchColors: Record<CycleBranch, string> = {
  main: '#4d7cfe',
  pause: '#f59e0b',
  stop: 'var(--error-color, #ff4d4f)'
};

const selectedBranch = ref<CycleBranch | null>(null);

// Обратные линии показывают повтор и не участвуют в сохранении порядка действий.
const displayEdges = computed<Edge[]>(() => {
  const start = nodes.value.find(node => node.data.isStart);
  if (!start) return edges.value;

  const stroke = 'var(--purple-color)';
  const returns: Edge[] = [];
  for (const node of nodes.value) {
    if (!node.data.operationSnapshot?.loop) continue;

    returns.push({
      id: `loop-return-${node.id}`,
      source: node.id,
      sourceHandle: 'loop-output',
      target: start.id,
      targetHandle: 'loop-input',
      type: 'smoothstep',
      pathOptions: { offset: 40 + returns.length * 20 },
      markerEnd: { type: MarkerType.ArrowClosed, color: stroke },
      ariaLabel: 'Возврат к запуску станции',
      selectable: false,
      style: {
        stroke,
        strokeWidth: selectedBranch.value === 'main' ? 4 : 2,
        opacity:
          selectedBranch.value && selectedBranch.value !== 'main' ? 0.35 : 1
      }
    });
  }

  return [...edges.value, ...returns, ...timeoutEdges()];
});

const initialViewport =
  window.innerHeight < 900
    ? { x: 42, y: -60, zoom: 0.8 }
    : { x: 50, y: 50, zoom: 0.9 };

const MAIN_BRANCH_Y = 150;
const PAUSE_BRANCH_Y = 480;
const STOP_BRANCH_Y = 810;
const NODE_HORIZONTAL_GAP = 320;
const BRANCH_VERTICAL_GAP = 40;
const initialBranchY = {
  main: MAIN_BRANCH_Y,
  pause: PAUSE_BRANCH_Y,
  stop: STOP_BRANCH_Y
};
let branchY = { ...initialBranchY };
let nodeIdCounter = 0;

const generateNodeId = (): string => `node_${++nodeIdCounter}`;

const setCycleGraph = (nextNodes: Node[], nextEdges: Edge[]): void => {
  branchY = { ...initialBranchY };
  selectedBranch.value = null;
  nodes.value = nextNodes;
  edges.value = nextEdges;
  updateNodeFlags();
  setFlowNodes(nextNodes);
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
    stroke: cycleBranchColors[branch],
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

const loadCycleForEdit = (cycle: ICycle): void => {
  nodeOverrides.clear();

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

  const loadedIds = new Map<string, string>();
  const appendOperationNode = (
    action: ICycleAction,
    index: number,
    branch: CycleBranch,
    ownerId?: string
  ): string => {
    const id = generateNodeId();

    if (action.cycleActionId) loadedIds.set(action.cycleActionId, id);

    const variableOverrides: Record<number, number> = {};
    (action.variableValues ?? []).forEach(ov => {
      variableOverrides[ov.variableId] = ov.value;
    });
    nodeOverrides.setNodeOverrides(id, variableOverrides);

    const liveOperation = action.operationId
      ? opVarStore.getOperationById(action.operationId)
      : null;
    const delayOperation = action.operationSnapshot ?? liveOperation;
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
        y: initialBranchY[branch]
      },
      data: {
        nodeId: id,
        ownerId,
        title: isDelay ? 'Задержка' : action.title,
        description: action.description,
        operationId: action.operationId,
        cycleActionId: copySourceId
          ? createUuid()
          : action.cycleActionId ?? createUuid(),
        operationSnapshot: action.operationSnapshot,
        isOperationOutdated: action.isOperationOutdated,
        isFixed: false,
        isLast: false,
        isDelay,
        delaySeconds,
        branch
      }
    });

    if (action.timeoutBranch) {
      const parent = nextNodes[nextNodes.length - 1];
      parent.data.timeoutIds = action.timeoutBranch.actions.map((child, i) =>
        appendOperationNode(child, i, 'main', id)
      );
      parent.data.destination = action.timeoutBranch.target;
    }

    return id;
  };

  let previousMainId = startId;
  mainOperationActions.forEach((action, index) => {
    const id = appendOperationNode(action, index + 1, 'main');
    nextEdges.push(createCycleEdge(previousMainId, id, 'main'));
    previousMainId = id;
  });
  nextEdges.push(createCycleEdge(previousMainId, endId, 'main'));
  for (const node of nextNodes) {
    if (!node.data.timeoutIds) continue;

    node.data.destination =
      node.data.destination === 'finish'
        ? endId
        : loadedIds.get(node.data.destination);
  }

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

const pickerOperations = computed(() =>
  opVarStore.allOperations.filter(operation => !isDelayOperation(operation))
);
const addAfterNodeId = ref<string | null>(null);

function confirmAddAction(operationId: number): void {
  const operation = opVarStore.getOperationById(operationId);
  if (!operation || addAfterNodeId.value === null) return;

  insertAction(operation, addAfterNodeId.value);
  addAfterNodeId.value = null;
}

const actionPopup = shallowRef<{
  mode: 'insert' | 'edit';
  nodeId: string;
  snapshot: IOperation;
} | null>(null);

const createDelaySnapshot = (seconds: number): IOperation => ({
  id: 0,
  name: 'Задержка',
  description: '',
  resultVariables: [],
  characteristicVariables: [],
  compareAssignments: [],
  waitAssignments: [
    { stepType: 'wait', waitMs: Math.round(seconds * 1000), sortOrder: 0 }
  ]
});

const openNewStep = (nodeId: string, kind: 'delay' | 'loop'): void => {
  const node = nodes.value.find(item => item.id === nodeId);
  if (!node || node.data.isLast) return;

  const snapshot: IOperation =
    kind === 'delay'
      ? createDelaySnapshot(5)
      : {
          id: 0,
          name: 'Зацикливание',
          description: '',
          loop: { type: 'repeat', count: 1 },
          resultVariables: [],
          characteristicVariables: []
        };

  actionPopup.value = { mode: 'insert', nodeId, snapshot };
};

const handleUpdateDelay = (nodeId: string, seconds: number): void => {
  const node = nodes.value.find(n => n.id === nodeId);
  if (!node) return;
  node.data = {
    ...node.data,
    delaySeconds: seconds,
    duration: seconds,
    operationSnapshot: createDelaySnapshot(seconds)
  };
};

const handleEditNode = (nodeId: string): void => {
  const node = nodes.value.find(n => n.id === nodeId);
  if (!node || node.data.isFixed) return;

  const snapshot = getCycleActionOperation({
    operationSnapshot: node.data.operationSnapshot,
    variableValues: Object.entries(nodeOverrides.getNodeOverrides(nodeId)).map(
      ([id, value]) => ({ variableId: Number(id), value })
    )
  });
  if (snapshot) actionPopup.value = { mode: 'edit', nodeId, snapshot };
};

const saveCycleAction = (operation: IOperation): void => {
  const popup = actionPopup.value;
  if (!popup) return;

  const node = nodes.value.find(item => item.id === popup.nodeId);
  if (!node) return;

  const delay = isDelayOperation(operation);
  const seconds = (operation.waitAssignments?.[0]?.waitMs ?? 0) / 1000;
  const delayFields = delay
    ? { isDelay: true, delaySeconds: seconds, duration: seconds }
    : {};

  if (popup.mode === 'insert') {
    if (node.data.isLast) return;

    if (!insertAction(operation, node.id, delayFields)) return;
    if (delay) showMessage('', `Задержка ${seconds} сек добавлена`, 's');
  } else {
    node.data = {
      ...node.data,
      ...delayFields,
      title: operation.name,
      description: operation.description,
      operationSnapshot: {
        ...operation,
        emergencyAfterSeconds:
          node.data.operationSnapshot?.emergencyAfterSeconds
      }
    };
    nodeOverrides.setNodeOverrides(node.id, {});
    setFlowNodes(nodes.value);
  }

  actionPopup.value = null;
};

const refreshChainHighlight = (): void => {
  const branch = selectedBranch.value;
  const selectedEdges = branch
    ? edges.value.filter(edge => getEdgeBranch(edge) === branch)
    : [];
  const chainNodes = new Set(
    selectedEdges.flatMap(edge => [edge.source, edge.target])
  );
  nodes.value.forEach(node => {
    node.data = {
      ...node.data,
      isChainHighlighted:
        chainNodes.has(node.id) || (!!node.data.ownerId && branch === 'main')
    };
  });
  edges.value = edges.value.map(edge => ({
    ...edge,
    style: {
      stroke: cycleBranchColors[getEdgeBranch(edge)],
      strokeWidth: branch === getEdgeBranch(edge) ? 4 : 2,
      opacity: branch && branch !== getEdgeBranch(edge) ? 0.35 : 1
    }
  }));
  setFlowNodes(nodes.value);
};

const selectNodeChain = ({ node }: { node: Node }): void => {
  selectedBranch.value = node.data.isFinish
    ? selectedBranch.value ?? 'main'
    : getNodeBranch(node);
  refreshChainHighlight();
};

const clearChainSelection = (): void => {
  selectedBranch.value = null;
  refreshChainHighlight();
};

// ─── Обработчики нод ───────────────────────────────────────────────────────
const pendingRemoval = ref<{ id: string; deleteNode: boolean } | null>(null);

function confirmRemoval(): void {
  const pending = pendingRemoval.value;
  pendingRemoval.value = null;
  if (!pending) return;

  const node = nodes.value.find(item => item.id === pending.id);
  if (!node) return;
  if (pending.deleteNode) handleDeleteNode(node.id, true);
  else setTimeoutValue(node, null);
}

function setTimeoutValue(node: Node, value: number | null): void {
  const snapshot = node.data.operationSnapshot;
  if (!snapshot) return;

  if (value == null) clearAlternative(node);
  node.data = {
    ...node.data,
    operationSnapshot: { ...snapshot, emergencyAfterSeconds: value }
  };
  if ((snapshot.emergencyAfterSeconds == null) === (value == null)) {
    setFlowNodes(nodes.value);
    return;
  }

  updateNodeFlags();
  if (value != null && node.data.timeoutIds) {
    void nextTick().then(() => revealAlarm(node));
  }
}

function revealAlarm(node: Node): void {
  const alarm = children(node)[0];
  const canvas = vueFlowRef.value;
  if (!alarm || !canvas) return;

  const { x, y, zoom } = getViewport();
  const height = findNode(alarm.id)?.dimensions.height || 110;
  const bottom = y + (alarm.position.y + height) * zoom;
  const available = canvas.clientHeight - 96;
  if (bottom <= available) return;

  void setViewport({ x, y: y - (bottom - available), zoom }, { duration: 240 });
}

function children(node: Node): Node[] {
  const ids: string[] = node.data.timeoutIds ?? [];

  return ids.map(id => nodes.value.find(item => item.id === id)!);
}

function hasAlternative(node: Node): boolean {
  return children(node).some(child => !child.data.isAlarm);
}

function clearAlternative(node: Node): void {
  for (const child of children(node)) {
    clearAlternative(child);
    nodes.value = nodes.value.filter(item => item.id !== child.id);
  }

  delete node.data.timeoutIds;
  delete node.data.destination;
}

function syncAlternatives(): void {
  const finish = nodes.value.find(node => node.data.isFinish);
  if (!finish) return;

  type Choice = { key: string; value: string };

  function visit(
    row: Node[],
    exits: Choice[],
    prefix: string,
    owner?: Node
  ): void {
    const options = row.map((node, i) => ({
      key: node.id,
      value: `${prefix}${i + 1}. ${node.data.title}`
    }));
    for (const [index, node] of row.entries()) {
      if (node.data.isAlarm) continue;

      const last = owner && index === row.length - 1;
      node.data.firstInBranch = !!owner && index === 0;
      node.data.joinOptions = last ? exits : undefined;
      node.data.joinTarget = last
        ? exits.find(option => option.key === owner.data.destination)?.value
        : undefined;

      if (
        node.data.operationSnapshot?.emergencyAfterSeconds == null ||
        !node.data.operationId
      )
        continue;
      if (!node.data.timeoutIds?.length) {
        const id = generateNodeId();
        node.data.timeoutIds = [id];
        delete node.data.destination;
        nodes.value.push({
          id,
          type: 'cycleAction',
          draggable: false,
          position: { ...node.position },
          data: {
            nodeId: id,
            title: 'Авария',
            description: '',
            isFixed: true,
            isAlarm: true,
            firstInBranch: true,
            ownerId: node.id,
            branch: 'main'
          }
        });
      }

      visit(
        children(node),
        [...options.slice(index + 1), ...exits],
        `${prefix}${index + 1}.`,
        node
      );
    }
  }

  visit(
    getBranchNodes('main').filter(node => !node.data.isFixed),
    [{ key: finish.id, value: finish.data.title }],
    ''
  );
}

function timeoutEdges(): Edge[] {
  const result: Edge[] = [];
  const stroke = '#7952b3';

  function connect(
    source: string,
    target: string,
    sourceHandle: string,
    targetHandle: string
  ): void {
    result.push({
      id: `condition-${source}-${target}`,
      source,
      target,
      sourceHandle,
      targetHandle,
      type: 'smoothstep',
      selectable: false,
      ...(sourceHandle === 'timeout-output' && {
        label: 'Время истекло',
        labelStyle: { fill: stroke, fontWeight: 600, fontSize: '14px' }
      }),
      markerEnd: { type: MarkerType.ArrowClosed, color: stroke },
      style: {
        stroke,
        strokeWidth: 2.5,
        opacity:
          selectedBranch.value && selectedBranch.value !== 'main' ? 0.35 : 1
      }
    });
  }

  for (const node of nodes.value) {
    const ids: string[] = node.data.timeoutIds;
    if (!ids?.length) continue;

    connect(node.id, ids[0], 'timeout-output', 'timeout-input');
    for (let i = 1; i < ids.length; i++)
      connect(ids[i - 1], ids[i], 'output', 'input');
    if (node.data.destination)
      connect(
        ids[ids.length - 1],
        node.data.destination,
        'output',
        'join-input'
      );
  }

  return result;
}

// Reserve horizontal space for each subtree. Its return travels up in the
// destination column, clear of the earlier steps and the pause/stop rows.
function layoutAlternatives(): void {
  const rows: Node[][] = [];
  const columns = new Map<string, number>();

  function addRow(row: Node[], start: number): number {
    rows.push(row);
    let column = start;
    for (const node of row) {
      columns.set(node.id, column);
      const branch = children(node);
      column = branch.length ? addRow(branch, column) : column + 1;
    }

    return column;
  }

  const main = getBranchNodes('main');
  addRow(main, 0);
  const pause = getBranchNodes('pause').filter(node => !node.data.isFinish);
  const stop = getBranchNodes('stop').filter(node => !node.data.isFinish);
  const finish = main[main.length - 1];
  columns.set(
    finish.id,
    Math.max(columns.get(finish.id) ?? 0, pause.length, stop.length)
  );
  addRow(pause, 0);
  addRow(stop, 0);

  let changed = false;
  let y = MAIN_BRANCH_Y;
  for (const row of rows) {
    if (row === pause) branchY.pause = y;
    if (row === stop) branchY.stop = y;
    let height = 0;
    for (const node of row) {
      const x = 50 + (columns.get(node.id) ?? 0) * NODE_HORIZONTAL_GAP;
      height = Math.max(height, findNode(node.id)?.dimensions.height || 150);
      if (node.position.x === x && node.position.y === y) continue;

      node.position = { x, y };
      changed = true;
    }
    y += height + 88;
  }

  if (changed) setFlowNodes(nodes.value);
}

const spaceBranchRows = (): void => {
  if (nodes.value.some(node => node.data.ownerId)) {
    layoutAlternatives();
    return;
  }
  const height = { main: 0, pause: 0 };

  for (const node of nodes.value) {
    const branch = getNodeBranch(node);
    if (branch === 'stop' || node.position.y !== branchY[branch]) continue;

    height[branch] = Math.max(
      height[branch],
      findNode(node.id)?.dimensions.height ?? 0
    );
  }

  const pause = Math.max(
    PAUSE_BRANCH_Y,
    MAIN_BRANCH_Y + height.main + BRANCH_VERTICAL_GAP
  );
  const stop =
    pause +
    Math.max(
      STOP_BRANCH_Y - PAUSE_BRANCH_Y,
      height.pause + BRANCH_VERTICAL_GAP
    );
  if (pause === branchY.pause && stop === branchY.stop) return;

  const next = { main: MAIN_BRANCH_Y, pause, stop };
  for (const node of nodes.value) {
    const branch = getNodeBranch(node);
    if (
      node.position.y === branchY[branch] &&
      next[branch] !== branchY[branch]
    ) {
      node.position = { ...node.position, y: next[branch] };
    }
  }

  branchY = next;
  setFlowNodes(nodes.value);
};

let focusAfterMeasure: string | undefined;

function centerAddedNode(): void {
  if (!focusAfterMeasure) return;

  const node = findNode(focusAfterMeasure);
  const canvas = vueFlowRef.value;
  if (!node?.dimensions.height || !canvas) return;

  focusAfterMeasure = undefined;
  const { zoom } = getViewport();
  const { width, height } = node.dimensions;
  const center = height / 2;
  // Длинная ветка должна оставлять выбор следующего шага над панелью сохранения.
  const offset = node.data.ownerId
    ? Math.max(
        center + 48 / zoom,
        height - (canvas.clientHeight / 2 - 96) / zoom
      )
    : center;

  void setCenter(node.position.x + width / 2, node.position.y + offset, {
    zoom,
    duration: 300
  });
}

const onNodesChange = (changes: NodeChange[]): void => {
  for (const change of changes) {
    if (change.type === 'position' && change.position) {
      const node = nodes.value.find(n => n.id === change.id);
      if (node) {
        node.position = change.position;
      }
    }
  }

  if (changes.some(change => change.type === 'dimensions')) {
    spaceBranchRows();
    if (focusAfterMeasure) void nextTick().then(centerAddedNode);
  }
};

function handleAddNode(afterNodeId: string): void {
  addAfterNodeId.value = afterNodeId;
}

const insertAction = (
  op: IOperation,
  afterNodeId: string,
  extraData: Record<string, unknown> = {}
): Node | null => {
  const afterNode = nodes.value.find(n => n.id === afterNodeId);
  if (!afterNode) return null;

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
      title: op.name,
      description: op.description,
      operationId: op.id,
      cycleActionId: createUuid(),
      operationSnapshot: createCycleOperationSnapshot(op),
      isFixed: false,
      isLast: false,
      ...extraData,
      branch
    }
  };

  nodes.value.push(newNode);

  const owner = nodes.value.find(node => node.id === afterNode.data.ownerId);
  if (owner) {
    const ids: string[] = owner.data.timeoutIds;
    newNode.data.ownerId = owner.id;
    if (afterNode.data.isAlarm) {
      owner.data.timeoutIds = [newId];
      owner.data.destination = nodes.value.find(node => node.data.isFinish)?.id;
      nodes.value = nodes.value.filter(node => node.id !== afterNode.id);
    } else {
      ids.splice(ids.indexOf(afterNode.id) + 1, 0, newId);
    }
  } else {
    if (edgeIndex >= 0) edges.value.splice(edgeIndex, 1);
    edges.value.push(createCycleEdge(afterNodeId, newId, branch));
  }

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

  focusAfterMeasure = newId;
  updateNodeFlags();

  return newNode;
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

const handleDeleteNode = (nodeId: string, confirmed = false): void => {
  const node = nodes.value.find(n => n.id === nodeId);
  if (!node || node.data.isFixed) return;

  if (nodes.value.some(item => item.data.destination === nodeId)) {
    showMessage(
      '',
      'Сначала измените переход на этот шаг в ветке условия',
      'w'
    );
    return;
  }

  if (!confirmed && node.data.timeoutIds?.length) {
    pendingRemoval.value = { id: nodeId, deleteNode: true };
    return;
  }

  clearAlternative(node);
  const owner = nodes.value.find(item => item.id === node.data.ownerId);
  if (owner) {
    const ids: string[] = owner.data.timeoutIds;
    ids.splice(ids.indexOf(nodeId), 1);
  }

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
  syncAlternatives();

  for (const node of nodes.value) {
    const hasOutgoing =
      !node.data.isAlarm &&
      (!!node.data.ownerId || edges.value.some(e => e.source === node.id));

    node.data = {
      ...node.data,
      isLast: !hasOutgoing,
      canAddDelay: hasOutgoing
    };
  }

  refreshChainHighlight();
  spaceBranchRows();
};

// ─── Сохранение / Навигация ────────────────────────────────────────────────
const goBack = (): void => {
  router.push({ name: catalogueName });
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
    const operationId = node.data.isFixed
      ? undefined
      : Number(node.data.operationId ?? 0);
    const operationSnapshot = node.data.operationSnapshot as
      | IOperation
      | undefined;

    const limit = operationSnapshot?.emergencyAfterSeconds;
    if (
      limit != null &&
      (!Number.isFinite(limit) || limit < 0.001 || limit > 2147483.647)
    ) {
      throw new Error(
        `«${node.data.title}»: укажите время от 0,001 до 2147483,647 секунды.`
      );
    }

    let timeoutBranch: ICycleAction['timeoutBranch'];
    if (hasAlternative(node)) {
      const destination = nodes.value.find(
        item => item.id === node.data.destination
      );
      const target = destination?.data.isFinish
        ? 'finish'
        : destination?.data.cycleActionId;
      if (!target) throw new Error('Выберите шаг перехода для ветки условия');

      timeoutBranch = {
        actions: await buildCycleActions(children(node)),
        target
      };
    }

    actions.push({
      timeoutBranch,
      id: index + 1,
      title: String(node.data.title ?? ''),
      description: String(node.data.description ?? ''),
      duration: Number(node.data.duration) || (operationId ? 10 : 5),
      operationId,
      cycleActionId: node.data.cycleActionId as string | undefined,
      operationSnapshot,
      variableValues:
        operationSnapshot && !node.data.isDelay
          ? getSavedVariableValues(operationSnapshot, node)
          : undefined
    });
  }

  return actions;
};

const saveCycle = async (): Promise<void> => {
  if (!form.name.trim()) return;
  if (isSaving.value) return;

  const mainNodes = getBranchNodes('main');
  const stopNodes = getBranchNodes('stop');
  const pauseNodes = getBranchNodes('pause');

  isSaving.value = true;

  try {
    const payload = {
      isTest,
      name: form.name.trim(),
      description: form.description,
      actions: await buildCycleActions(mainNodes),
      stopActions: await buildCycleActions(stopNodes),
      pauseActions: await buildCycleActions(pauseNodes)
    };

    if (editId) {
      await cyclesApi.updateCycle(editId, payload, opVarStore.allOperations);
      showMessage('', 'Изменения сохранены', 's');

      const refreshed = await cyclesApi.fetchCycle(
        editId,
        opVarStore.allOperations
      );
      loadCycleForEdit(refreshed);
    } else {
      await cyclesApi.createCycle(payload, opVarStore.allOperations);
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
      openNewStep(nodeId, 'delay');
      break;
    case 'add-loop':
      openNewStep(nodeId, 'loop');
      break;
    case 'delete-node':
      handleDeleteNode(nodeId);
      break;
    case 'edit-node':
      handleEditNode(nodeId);
      break;
    case 'join': {
      const node = nodes.value.find(item => item.id === nodeId);
      if (node) {
        node.data.destination = event.detail.value;
        updateNodeFlags();
      }
      break;
    }
    case 'update-timeout': {
      const node = nodes.value.find(item => item.id === nodeId);
      if (node?.data.timeoutIds?.length && event.detail.value == null) {
        pendingRemoval.value = { id: node.id, deleteNode: false };
      } else if (node) {
        setTimeoutValue(node, event.detail.value);
      }
      break;
    }
    case 'update-delay':
      if (typeof event.detail.value === 'number') {
        handleUpdateDelay(nodeId, event.detail.value);
      }
      break;
    case 'edit-variable':
      if (typeof variableId === 'number') {
        handleEditNode(nodeId);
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
      if (Boolean(cycle.isTest) !== isTest) return goBack();
      loadCycleForEdit(cycle);
      return;
    }

    if (copySourceId) {
      const sourceCycle = await cyclesApi.fetchCycle(copySourceId, operations);
      if (Boolean(sourceCycle.isTest) !== isTest) return goBack();
      loadCycleForEdit(sourceCycle);
      form.name = `${sourceCycle.name} (копия)`;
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
</style>
