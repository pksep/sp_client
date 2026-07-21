<template>
  <BasePage class="scada-workspace" data-testid="ScadaEngineeringPage">
    <template #title>Инженерный редактор</template>
    <template #default>
      <header class="scada-workspace__toolbar">
        <YSwitch
          aria-label="Раздел редактора"
          class="scada-workspace__mode"
          :default-value="modeLabel"
          :items="modeItems"
          @change="handleModeChange"
        />

        <div class="scada-workspace__definition">
          <YBaseFilter
            v-model="selectedDefinitionKey"
            class="scada-workspace__definition-filter"
            title="Документ"
            :default-option="definitionPlaceholder"
            :disabled="!definitionOptions.length"
            :options="definitionOptions"
          />
        </div>

        <div class="scada-workspace__actions">
          <YButton
            :size="SizesEnum.small"
            :type="ButtonTypeEnum.outline"
            @click="openCreateDialog"
          >
            Новый
          </YButton>
          <YButton
            :disabled="!selectedDefinition"
            :size="SizesEnum.small"
            :type="ButtonTypeEnum.outline"
            @click="saveDraft"
          >
            Сохранить черновик
          </YButton>
          <YButton
            :disabled="!activeVersion"
            :size="SizesEnum.small"
            @click="publish"
          >
            Опубликовать
          </YButton>
        </div>
      </header>

      <div class="scada-workspace__layout">
        <aside class="scada-workspace__panel scada-workspace__library">
          <div class="scada-workspace__panel-title">
            {{
              mode === 'scheme' ? 'Библиотека оборудования' : 'Узлы процесса'
            }}
          </div>
          <YSearch
            v-model="search"
            placeholder="Поиск"
            @enter="(value: string) => (search = value)"
          />
          <div class="scada-workspace__palette">
            <YButton
              v-for="item in paletteItems"
              :key="item.key"
              class="scada-workspace__palette-item"
              :disabled="!selectedDefinition"
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.outline"
              @click="addPaletteItem(item)"
            >
              {{ item.name }}
            </YButton>
          </div>
        </aside>

        <main aria-label="Полотно редактора" class="scada-workspace__canvas">
          <div v-if="!selectedDefinition" class="scada-workspace__empty">
            <strong>Создайте или выберите документ</strong>
            <span>
              Затем добавляйте элементы из библиотеки слева и настраивайте их
              свойства справа.
            </span>
          </div>
          <VueFlow
            v-else
            v-model:edges="edges"
            v-model:nodes="nodes"
            class="scada-workspace__flow"
            :default-edge-options="edgeOptions"
            :fit-view-on-init="true"
            :max-zoom="2"
            :min-zoom="0.25"
            :node-types="nodeTypes"
            @connect="onConnect"
            @node-click="onNodeClick"
            @pane-click="selectedNodeId = null"
          >
            <Background pattern-color="#dce3ef" :gap="24" :size="1" />
            <Controls position="bottom-left" />
          </VueFlow>
        </main>

        <aside class="scada-workspace__panel scada-workspace__inspector">
          <div class="scada-workspace__panel-title">Инспектор</div>
          <template v-if="selectedNode">
            <label class="scada-workspace__field">
              <span>Название</span>
              <YInput v-model="selectedNode.data.title" class="minor" />
            </label>

            <template v-if="mode === 'scheme'">
              <div class="scada-workspace__section-title">
                Привязки сигналов
              </div>
              <label
                v-for="signal in selectedEquipmentType?.signals ?? []"
                :key="signal.key"
                class="scada-workspace__field"
              >
                <span>
                  {{ signal.name }}
                  <i v-if="signal.required">обязательно</i>
                </span>
                <YDropdown
                  :default-option="bindingLabel(signal.key)"
                  :options="variableOptions"
                  @change="value => updateBinding(signal.key, value)"
                />
              </label>
            </template>

            <template v-else>
              <label
                v-if="selectedNode.data.workflowType === 'runCycle'"
                class="scada-workspace__field"
              >
                <span>Цикл</span>
                <YBaseFilter
                  v-model="selectedCycleKey"
                  class="scada-workspace__cycle-filter"
                  default-option="Выберите цикл"
                  title="Цикл"
                  :options="cycleOptions"
                />
              </label>
              <label
                v-if="selectedNode.data.workflowType === 'wait'"
                class="scada-workspace__field"
              >
                <span>Задержка, мс</span>
                <YInputNumber
                  data-testid="ScadaWorkflow-WaitDuration"
                  input-message=""
                  :min="0"
                  :model-value="Number(selectedNode.data.durationMs ?? 0)"
                  :size="SizesEnum.small"
                  @update:model-value="
                    value => (selectedNode.data.durationMs = Number(value))
                  "
                />
              </label>
              <label
                v-if="selectedNode.data.workflowType === 'runCycle'"
                class="scada-workspace__field"
              >
                <span>Ресурс оборудования</span>
                <YInput
                  v-model="selectedNode.data.resourceKey"
                  class="minor"
                  placeholder="equipment:pump-1"
                />
              </label>
            </template>

            <YButton
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.outline"
              @click="deleteSelectedNode"
            >
              Удалить элемент
            </YButton>
          </template>
          <div v-else class="scada-workspace__hint">
            Выберите элемент на полотне, чтобы изменить его свойства.
          </div>
        </aside>
      </div>

      <ModalRight
        v-if="createDialog"
        class="scada-workspace__drawer"
        data-testid="ScadaEngineering-CreateDocument"
        :open="createDialogOpen"
        @unmount-close="closeCreateDialog"
        @unmount-end-animation="finishCloseCreateDialog"
      >
        <template #title>Новый документ</template>

        <template #default>
          <div class="scada-workspace__dialog">
            <label class="scada-workspace__field">
              <span>Название</span>
              <YInput
                v-model="newName"
                class="minor"
                placeholder="Введите название"
              />
            </label>
            <label class="scada-workspace__field">
              <span>Описание</span>
              <YTextarea
                v-model="newDescription"
                class="scada-workspace__textarea"
                placeholder="Введите описание"
                :type="TextareaTypeEnum.minor"
              />
            </label>
          </div>
        </template>

        <template #bottom>
          <div class="scada-workspace__dialog-actions">
            <YButton :type="ButtonTypeEnum.outline" @click="closeCreateDialog">
              Отменить
            </YButton>
            <YButton :disabled="!newName.trim()" @click="createDefinition">
              Создать
            </YButton>
          </div>
        </template>
      </ModalRight>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, markRaw, nextTick, onMounted, ref } from 'vue';
import {
  VueFlow,
  addEdge,
  type Connection,
  type Edge,
  type Node,
  type NodeMouseEvent
} from '@vue-flow/core';
import { Background } from '@vue-flow/background';
import { Controls } from '@vue-flow/controls';
import {
  BaseFilter as YBaseFilter,
  Button as YButton,
  Dropdown as YDropdown,
  Input as YInput,
  InputNumber as YInputNumber,
  Search as YSearch,
  Switch as YSwitch,
  Textarea as YTextarea,
  ButtonTypeEnum,
  SizesEnum,
  TextareaTypeEnum
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalRight from '@/UI/ModalRight.vue';
import ScadaCanvasNode from './components/ScadaCanvasNode.vue';
import useScadaCoreApi, {
  type CoreDefinition,
  type EquipmentType,
  type SchemeDocument,
  type Version,
  type WorkflowDocument,
  type WorkflowNode
} from '@/api/scada-core';
import useCyclesApi from '@/api/cycles';
import useVariablesApi from '@/api/variables';
import { showMessage } from '@/utils';

type EditorMode = 'scheme' | 'workflow';
type Definition = CoreDefinition<SchemeDocument | WorkflowDocument>;

const api = useScadaCoreApi();
const cyclesApi = useCyclesApi();
const variablesApi = useVariablesApi();
const mode = ref<EditorMode>('scheme');
const schemes = ref<CoreDefinition<SchemeDocument>[]>([]);
const workflows = ref<CoreDefinition<WorkflowDocument>[]>([]);
const equipmentTypes = ref<EquipmentType[]>([]);
const variables = ref<{ id: number; name: string }[]>([]);
const cycles = ref<{ id: number; name: string; description?: string }[]>([]);
const selectedDefinitionId = ref<number | null>(null);
const selectedNodeId = ref<string | null>(null);
const nodes = ref<Node[]>([]);
const edges = ref<Edge[]>([]);
const search = ref('');
const createDialog = ref(false);
const createDialogOpen = ref(false);
const newName = ref('');
const newDescription = ref('');
let nodeCounter = 0;

const nodeTypes = { scada: markRaw(ScadaCanvasNode) };
const edgeOptions = {
  type: 'smoothstep',
  animated: true,
  style: { stroke: '#4d7cfe', strokeWidth: 2 }
};
const definitions = computed<Definition[]>(() =>
  mode.value === 'scheme' ? schemes.value : workflows.value
);
const modeItems = ['Схема', 'Процесс'];
const modeLabel = computed(() =>
  mode.value === 'scheme' ? modeItems[0] : modeItems[1]
);
const selectedDefinition = computed(() =>
  definitions.value.find(item => item.id === selectedDefinitionId.value)
);
const activeVersion = computed<Version<any> | null>(() => {
  const versions = selectedDefinition.value?.versions ?? [];
  return (
    versions.find(version => version.status === 'draft') ??
    versions.find(
      version => version.id === selectedDefinition.value?.publishedVersionId
    ) ??
    null
  );
});
const definitionOptions = computed(() =>
  definitions.value.map(item => ({ key: String(item.id), value: item.name }))
);
const definitionPlaceholder = computed(() =>
  definitionOptions.value.length ? 'Выберите документ' : 'Документов пока нет'
);
const selectedDefinitionKey = computed({
  get: () =>
    selectedDefinitionId.value === null
      ? ''
      : String(selectedDefinitionId.value),
  set: value => selectDefinitionById(Number(value))
});
const selectedNode = computed(() =>
  nodes.value.find(node => node.id === selectedNodeId.value)
);
const selectedEquipmentType = computed(() =>
  equipmentTypes.value.find(
    item => item.id === selectedNode.value?.data.equipmentTypeId
  )
);
const variableOptions = computed(() => [
  'Не привязано',
  ...variables.value.map(item => item.name)
]);
const cycleOptions = computed(() =>
  cycles.value.map(item => ({ key: String(item.id), value: item.name }))
);
const selectedCycleKey = computed({
  get: () => String(selectedNode.value?.data.cycleId ?? ''),
  set: value => {
    if (selectedNode.value) selectedNode.value.data.cycleId = Number(value);
  }
});
const paletteItems = computed(() => {
  const items =
    mode.value === 'scheme'
      ? equipmentTypes.value.map(item => ({
          key: String(item.id),
          name: item.name,
          description: item.description ?? item.capabilities.join(', '),
          source: item
        }))
      : cycles.value.map(item => ({
          key: String(item.id),
          name: item.name,
          description: item.description ?? '',
          source: item
        }));
  const query = search.value.trim().toLowerCase();
  return query
    ? items.filter(item => item.name.toLowerCase().includes(query))
    : items;
});

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;
const nextPosition = () => ({
  x: 90 + (nodeCounter % 3) * 260,
  y: 80 + Math.floor(nodeCounter / 3) * 150
});

const switchMode = (next: EditorMode) => {
  if (mode.value === next) return;
  mode.value = next;
  selectedDefinitionId.value = null;
  selectedNodeId.value = null;
  nodes.value = [];
  edges.value = [];
};
const handleModeChange = ({ value }: { value: string }) => {
  switchMode(value === modeItems[1] ? 'workflow' : 'scheme');
};
const selectDefinitionById = (id: number) => {
  const definition = definitions.value.find(item => item.id === id);
  if (!definition) return;
  selectedDefinitionId.value = definition.id;
  loadDocument();
};
const loadDocument = () => {
  const document = activeVersion.value?.document;
  selectedNodeId.value = null;
  if (mode.value === 'scheme') {
    const scheme = document as SchemeDocument | undefined;
    nodes.value = (scheme?.instances ?? []).map(instance => {
      const type = equipmentTypes.value.find(
        item => item.id === instance.equipmentTypeId
      );
      return {
        id: instance.id,
        type: 'scada',
        position: instance.position,
        data: {
          kind: 'equipment',
          eyebrow: type?.name ?? 'Оборудование',
          title: instance.name,
          equipmentTypeId: instance.equipmentTypeId,
          bindings: instance.bindings ?? [],
          ports: type?.ports ?? []
        }
      };
    });
    edges.value = (scheme?.connections ?? []).map(connection => ({
      id: connection.id,
      source: connection.from.instanceId,
      sourceHandle: connection.from.portKey,
      target: connection.to.instanceId,
      targetHandle: connection.to.portKey
    }));
  } else {
    const workflow = document as WorkflowDocument | undefined;
    const children = workflow?.root?.children ?? [];
    nodes.value = children.map((item, index) =>
      workflowNodeToCanvas(item, index)
    );
    edges.value = nodes.value.slice(1).map((node, index) => ({
      id: `wf-edge-${index}`,
      source: nodes.value[index].id,
      target: node.id
    }));
  }
};
const workflowNodeToCanvas = (item: WorkflowNode, index: number): Node => ({
  id: item.id,
  type: 'scada',
  position: { x: 90 + index * 250, y: 130 },
  data: {
    kind: item.type,
    workflowType: item.type,
    eyebrow: 'Узел процесса',
    title: item.name ?? item.type,
    cycleId: item.cycleId,
    durationMs: item.durationMs ?? 1000,
    resourceKey: item.resources?.[0]?.key ?? ''
  }
});
const addPaletteItem = (item: any) => {
  if (!selectedDefinition.value) return;
  const id = `${mode.value}-${Date.now()}-${++nodeCounter}`;
  if (mode.value === 'scheme') {
    const type = item.source as EquipmentType;
    nodes.value.push({
      id,
      type: 'scada',
      position: nextPosition(),
      data: {
        kind: 'equipment',
        eyebrow: type.name,
        title: `${type.name} ${nodes.value.length + 1}`,
        equipmentTypeId: type.id,
        bindings: [],
        ports: type.ports
      }
    });
  } else {
    const cycle = item.source as {
      id: number;
      name: string;
      description?: string;
    };
    nodes.value.push(
      workflowNodeToCanvas(
        {
          id,
          type: 'runCycle',
          name: cycle.name,
          cycleId: cycle.id,
          iterationCount: 1
        } as WorkflowNode,
        nodes.value.length
      )
    );
    rebuildWorkflowEdges();
  }
};
const onConnect = (connection: Connection) => {
  if (mode.value !== 'scheme') return;
  edges.value = addEdge(connection, edges.value) as unknown as Edge[];
};
const onNodeClick = (event: NodeMouseEvent) => {
  selectedNodeId.value = event.node.id;
};
const deleteSelectedNode = () => {
  if (!selectedNodeId.value) return;
  nodes.value = nodes.value.filter(node => node.id !== selectedNodeId.value);
  edges.value = edges.value.filter(
    edge =>
      edge.source !== selectedNodeId.value &&
      edge.target !== selectedNodeId.value
  );
  selectedNodeId.value = null;
  if (mode.value === 'workflow') rebuildWorkflowEdges();
};
const rebuildWorkflowEdges = () => {
  edges.value = nodes.value.slice(1).map((node, index) => ({
    id: `wf-edge-${index}`,
    source: nodes.value[index].id,
    target: node.id
  }));
};
const bindingLabel = (signalKey: string) => {
  const binding = selectedNode.value?.data.bindings?.find(
    item => item.signalKey === signalKey
  );
  return (
    variables.value.find(item => item.id === binding?.variableId)?.name ??
    'Не привязано'
  );
};
const updateBinding = (signalKey: string, variableName: string) => {
  if (!selectedNode.value) return;
  const variable = variables.value.find(item => item.name === variableName);
  const bindings = (selectedNode.value.data.bindings ?? []).filter(
    item => item.signalKey !== signalKey
  );
  if (variable) bindings.push({ signalKey, variableId: variable.id });
  selectedNode.value.data.bindings = bindings;
};
const schemeDocument = (): SchemeDocument => ({
  instances: nodes.value.map(node => ({
    id: node.id,
    equipmentTypeId: node.data.equipmentTypeId,
    name: node.data.title,
    position: node.position,
    bindings: node.data.bindings ?? []
  })),
  connections: edges.value.map(edge => ({
    id: edge.id,
    from: {
      instanceId: edge.source,
      portKey: String(edge.sourceHandle ?? '')
    },
    to: {
      instanceId: edge.target,
      portKey: String(edge.targetHandle ?? '')
    }
  }))
});
const workflowDocument = (): WorkflowDocument => ({
  root: {
    id: 'root',
    type: 'sequence',
    name: 'Основная последовательность',
    children: nodes.value.map(node => ({
      id: node.id,
      type: node.data.workflowType,
      name: node.data.title,
      cycleId:
        node.data.workflowType === 'runCycle' ? node.data.cycleId : undefined,
      iterationCount: node.data.workflowType === 'runCycle' ? 1 : undefined,
      durationMs:
        node.data.workflowType === 'wait' ? node.data.durationMs : undefined,
      children: node.data.workflowType === 'parallel' ? [] : undefined,
      resources:
        node.data.workflowType === 'runCycle' && node.data.resourceKey
          ? [{ key: node.data.resourceKey, mode: 'exclusive' }]
          : undefined
    }))
  }
});
const ensureDraft = async () => {
  if (!selectedDefinition.value || !activeVersion.value) return null;
  if (activeVersion.value.status === 'draft') return activeVersion.value;
  return mode.value === 'scheme'
    ? api.createSchemeDraft(selectedDefinition.value.id)
    : api.createWorkflowDraft(selectedDefinition.value.id);
};
const saveDraft = async () => {
  if (!selectedDefinition.value) return;
  try {
    const version = (await ensureDraft()) as Version<any>;
    if (!version) return;
    if (mode.value === 'scheme') {
      await api.saveSchemeDraft(
        selectedDefinition.value.id,
        version.id,
        schemeDocument()
      );
    } else {
      await api.saveWorkflowDraft(
        selectedDefinition.value.id,
        version.id,
        workflowDocument()
      );
    }
    await loadDefinitions(true);
    showMessage('', 'Черновик сохранён', 's');
  } catch (error) {
    showMessage('', errorMessage(error, 'Не удалось сохранить черновик'), 'e');
  }
};
const publish = async () => {
  try {
    await saveDraft();
    if (!selectedDefinition.value || !activeVersion.value) return;
    const draft = selectedDefinition.value.versions.find(
      version => version.status === 'draft'
    );
    if (!draft) return;
    if (mode.value === 'scheme') {
      await api.publishScheme(selectedDefinition.value.id, draft.id);
    } else {
      await api.publishWorkflow(selectedDefinition.value.id, draft.id);
    }
    await loadDefinitions(true);
    showMessage('', 'Версия опубликована', 's');
  } catch (error) {
    showMessage(
      '',
      errorMessage(error, 'Публикация отклонена серверной проверкой'),
      'e'
    );
  }
};
const openCreateDialog = async () => {
  newName.value = '';
  newDescription.value = '';
  createDialog.value = true;
  createDialogOpen.value = false;
  await nextTick();
  createDialogOpen.value = true;
};
const closeCreateDialog = () => {
  createDialogOpen.value = false;
};
const finishCloseCreateDialog = () => {
  if (createDialogOpen.value) return;
  createDialog.value = false;
};
const createDefinition = async () => {
  try {
    const created: any =
      mode.value === 'scheme'
        ? await api.createScheme({
            name: newName.value,
            description: newDescription.value
          })
        : await api.createWorkflow({
            name: newName.value,
            description: newDescription.value
          });
    closeCreateDialog();
    await loadDefinitions();
    selectedDefinitionId.value = created.id;
    loadDocument();
  } catch (error) {
    showMessage('', errorMessage(error, 'Не удалось создать документ'), 'e');
  }
};
const loadDefinitions = async (preserveSelection = false) => {
  const selectedId = preserveSelection ? selectedDefinitionId.value : null;
  [schemes.value, workflows.value] = await Promise.all([
    api.getSchemes(),
    api.getWorkflows()
  ]);
  selectedDefinitionId.value = selectedId;
  if (selectedId) loadDocument();
};
onMounted(async () => {
  try {
    const [types, variableList, cycleList] = await Promise.all([
      api.getEquipmentTypes(),
      variablesApi.fetchVariables(),
      cyclesApi.fetchCycles()
    ]);
    equipmentTypes.value = types;
    variables.value = variableList.map(item => ({
      id: item.id,
      name: item.name
    }));
    cycles.value = cycleList.map(item => ({
      id: item.id,
      name: item.name,
      description: item.description
    }));
    await loadDefinitions();
  } catch (error) {
    showMessage('', errorMessage(error, 'Не удалось загрузить Core API'), 'e');
  }
});
</script>

<style scoped>
.scada-workspace {
  --scada-border: #dce3ef;
  --scada-muted: #74819a;
}
.scada-workspace__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: safe center;
  gap: 12px;
  margin-block-end: 14px;
  padding: 12px;
  border: 1px solid var(--scada-border);
  border-radius: 12px;
  background: #fff;
}
.scada-workspace__mode,
.scada-workspace__actions,
.scada-workspace__definition {
  display: flex;
  align-items: safe center;
  gap: 8px;
}
.scada-workspace__definition {
  flex: 0 1 auto;
  min-inline-size: 0;
}
.scada-workspace__definition-filter {
  width: 180px;
}
.scada-workspace__definition-filter :deep(.select-list-yui-kit__current),
.scada-workspace__definition-filter :deep(.filter__header),
.scada-workspace__definition-filter :deep(.select-list-yui-kit__list) {
  width: 100%;
  max-width: 180px;
}
.scada-workspace__actions {
  margin-inline-start: auto;
}
.scada-workspace__layout {
  display: grid;
  grid-template-columns: minmax(220px, 260px) minmax(420px, 1fr) minmax(
      240px,
      300px
    );
  min-block-size: 660px;
  overflow: clip;
  border: 1px solid var(--scada-border);
  border-radius: 14px;
  background: #f7f9fc;
}
.scada-workspace__panel {
  min-inline-size: 0;
  padding: 16px;
  background: #fff;
}
.scada-workspace__library {
  border-inline-end: 1px solid var(--scada-border);
}
.scada-workspace__inspector {
  border-inline-start: 1px solid var(--scada-border);
}
.scada-workspace__panel-title {
  margin-block-end: 12px;
  color: #17233c;
  font-size: 14px;
  font-weight: 700;
}
.scada-workspace__palette {
  display: grid;
  gap: 8px;
  max-block-size: 570px;
  margin-block-start: 12px;
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
}
.scada-workspace__palette-item {
  justify-content: flex-start;
  width: 100%;
  text-align: start;
}
.scada-workspace__canvas {
  position: relative;
  min-inline-size: 0;
}
.scada-workspace__flow {
  inline-size: 100%;
  block-size: 660px;
}
.scada-workspace__empty {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  gap: 8px;
  padding: 32px;
  color: var(--scada-muted);
  text-align: center;
}
.scada-workspace__empty strong {
  color: #17233c;
  font-size: 17px;
}
.scada-workspace__field {
  display: grid;
  gap: 7px;
  margin-block-end: 14px;
  color: #45516a;
  font-size: 12px;
}
.scada-workspace__field i {
  color: #d97706;
  font-size: 10px;
  font-style: normal;
}
.scada-workspace__cycle-filter,
.scada-workspace__cycle-filter :deep(.select-list-yui-kit),
.scada-workspace__cycle-filter :deep(.select-list-yui-kit__current),
.scada-workspace__cycle-filter :deep(.filter__header),
.scada-workspace__cycle-filter :deep(.select-list-yui-kit__list) {
  width: 100%;
  max-width: 100%;
}
.scada-workspace__cycle-filter :deep(.select-list-yui-kit__item) {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.scada-workspace__section-title {
  margin-block: 20px 10px;
  color: #17233c;
  font-size: 13px;
  font-weight: 700;
}
.scada-workspace__hint {
  color: var(--scada-muted);
  font-size: 13px;
  line-height: 1.5;
}
.scada-workspace__dialog {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.scada-workspace__dialog .scada-workspace__field {
  margin: 0;
}
.scada-workspace__drawer,
.scada-workspace__drawer :deep(.modal-yui-kit__modal-content) {
  width: 666px;
}
:deep(fieldset.scada-workspace__textarea textarea.input-yui-kit__input) {
  min-height: 110px;
  color: var(--text-color, #181818);
}
.scada-workspace__dialog-actions {
  display: flex;
  justify-content: center;
  gap: 20px;
}
@media (max-width: 1100px) {
  .scada-workspace__layout {
    grid-template-columns: 220px minmax(420px, 1fr);
  }
  .scada-workspace__inspector {
    grid-column: 1 / -1;
    border-block-start: 1px solid var(--scada-border);
    border-inline-start: 0;
  }
}
@media (max-width: 720px) {
  .scada-workspace__drawer,
  .scada-workspace__drawer :deep(.modal-yui-kit__modal-content) {
    width: min(100dvw, 666px);
  }
}
</style>
