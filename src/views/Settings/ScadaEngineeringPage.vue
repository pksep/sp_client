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

      <div
        class="scada-workspace__layout"
        :class="{ 'scada-workspace__layout_workflow': mode === 'workflow' }"
      >
        <aside
          v-if="mode === 'scheme'"
          class="scada-workspace__panel scada-workspace__library"
        >
          <div class="scada-workspace__panel-title">
            Библиотека оборудования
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
          <div
            v-if="mode === 'workflow' && selectedDefinition"
            class="scada-workspace__workflow-toolbar"
          >
            <div class="scada-workspace__workflow-target">
              <strong>Технологический процесс</strong>
              <span>{{ workflowInsertionHint }}</span>
            </div>
            <div class="scada-workspace__workflow-actions">
              <YButton
                :size="SizesEnum.small"
                @click="openCyclePicker(selectedNodeId)"
              >
                Добавить цикл
              </YButton>
              <YButton
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                @click="addWorkflowLogic('wait')"
              >
                Ожидание
              </YButton>
              <YButton
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                @click="addWorkflowLogic('condition')"
              >
                Условие
              </YButton>
              <YButton
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                @click="addWorkflowLogic('parallel')"
              >
                Параллельно
              </YButton>
              <YButton
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                @click="addWorkflowLogic('sequence')"
              >
                Группа
              </YButton>
            </div>
          </div>

          <div v-if="!selectedDefinition" class="scada-workspace__empty">
            <strong>Создайте или выберите документ</strong>
            <span>
              {{
                mode === 'scheme'
                  ? 'Затем добавляйте оборудование из библиотеки слева.'
                  : 'После этого можно собрать процесс из готовых циклов.'
              }}
            </span>
          </div>
          <div
            v-else-if="mode === 'workflow' && !hasWorkflowSteps"
            class="scada-workspace__empty scada-workspace__workflow-empty"
          >
            <strong>Процесс пока пуст</strong>
            <span>
              Начните с готового цикла. Затем добавляйте следующие шаги через
              «+» на узле или панель сверху.
            </span>
            <div class="scada-workspace__workflow-empty-actions">
              <YButton
                :disabled="!cycles.length"
                @click="openCyclePicker(null)"
              >
                Добавить первый цикл
              </YButton>
              <YButton
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                @click="addWorkflowLogic('wait')"
              >
                Начать с ожидания
              </YButton>
            </div>
            <span v-if="!cycles.length">
              Готовых циклов пока нет — сначала создайте цикл в настройках.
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
          <template v-if="mode === 'scheme' && selectedNode">
            <label class="scada-workspace__field">
              <span>Название</span>
              <YInput v-model="selectedNode.data.title" class="minor" />
            </label>

            <div class="scada-workspace__section-title">Привязки сигналов</div>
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

            <YButton
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.outline"
              @click="deleteSelectedNode"
            >
              Удалить элемент
            </YButton>
          </template>
          <template v-else-if="mode === 'workflow' && selectedWorkflowNode">
            <label class="scada-workspace__field">
              <span>Название</span>
              <YInput v-model="selectedWorkflowTitle" class="minor" />
            </label>

            <label
              v-if="selectedWorkflowNode.type === 'runCycle'"
              class="scada-workspace__field"
            >
              <span>Цикл</span>
              <YBaseFilter
                v-model="selectedWorkflowCycleKey"
                class="scada-workspace__cycle-filter"
                default-option="Выберите цикл"
                title="Цикл"
                :options="cycleOptions"
              />
            </label>

            <div
              v-if="selectedWorkflowNode.type === 'runCycle'"
              class="scada-workspace__fields-row"
            >
              <label class="scada-workspace__field">
                <span>Повторы</span>
                <YInputNumber
                  input-message=""
                  :min="1"
                  :model-value="selectedIterationCount"
                  :size="SizesEnum.small"
                  @update:model-value="setIterationCount"
                />
              </label>
              <label class="scada-workspace__check-field">
                <YCheckbox v-model="selectedTestMode" />
                <span>Тестовый режим</span>
              </label>
            </div>

            <label
              v-if="selectedWorkflowNode.type === 'wait'"
              class="scada-workspace__field"
            >
              <span>Задержка, мс</span>
              <YInputNumber
                data-testid="ScadaWorkflow-WaitDuration"
                input-message=""
                :min="100"
                :model-value="Number(selectedWorkflowNode.durationMs ?? 1000)"
                :size="SizesEnum.small"
                @update:model-value="setWaitDuration"
              />
            </label>

            <template v-if="selectedWorkflowNode.type === 'condition'">
              <label class="scada-workspace__field">
                <span>Переменная</span>
                <YBaseFilter
                  v-model="selectedConditionVariableKey"
                  class="scada-workspace__cycle-filter"
                  default-option="Выберите переменную"
                  title="Переменная"
                  is-search
                  :options="conditionVariableOptions"
                />
              </label>
              <div class="scada-workspace__condition-row">
                <label class="scada-workspace__field">
                  <span>Условие</span>
                  <YBaseFilter
                    v-model="selectedConditionOperator"
                    class="scada-workspace__cycle-filter"
                    default-option="Равно"
                    title="Условие"
                    :options="conditionOperatorOptions"
                  />
                </label>
                <label class="scada-workspace__field">
                  <span>Значение</span>
                  <YInputNumber
                    input-message=""
                    :model-value="Number(selectedWorkflowNode.value ?? 0)"
                    :size="SizesEnum.small"
                    @update:model-value="setConditionValue"
                  />
                </label>
              </div>
            </template>

            <template v-if="selectedWorkflowNode.type === 'runCycle'">
              <div class="scada-workspace__section-title">Ресурс</div>
              <label class="scada-workspace__field">
                <span>Ключ оборудования</span>
                <YInput
                  v-model="selectedResourceKey"
                  class="minor"
                  placeholder="equipment:pump-1"
                />
              </label>
              <label class="scada-workspace__field">
                <span>Режим доступа</span>
                <YBaseFilter
                  v-model="selectedResourceMode"
                  class="scada-workspace__cycle-filter"
                  default-option="Эксклюзивный"
                  title="Режим доступа"
                  :options="resourceModeOptions"
                />
              </label>
            </template>

            <div
              v-if="isWorkflowContainer(selectedWorkflowNode)"
              class="scada-workspace__hint scada-workspace__hint_spaced"
            >
              {{
                selectedWorkflowNode.children?.length
                  ? 'Новые элементы добавляются внутрь выбранной группы.'
                  : 'Группа пуста. Добавьте цикл или логику с панели над полотном.'
              }}
            </div>

            <YButton
              v-if="
                selectedWorkflowNode.id !== workflowRoot?.id &&
                !isSelectedConditionBranch
              "
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.outline"
              @click="deleteSelectedNode"
            >
              Удалить элемент
            </YButton>
          </template>
          <div v-else class="scada-workspace__hint">
            {{
              mode === 'workflow'
                ? 'Выберите шаг процесса, чтобы изменить его параметры. Без выбора новые шаги добавляются в конец основного процесса.'
                : 'Выберите элемент на полотне, чтобы изменить его свойства.'
            }}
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

      <YModal
        v-if="cyclePicker.show"
        class="scada-cycle-picker"
        data-testid="ScadaWorkflow-CyclePicker"
        :open="cyclePicker.open"
        @close="closeCyclePicker"
      >
        <div class="scada-cycle-picker__content">
          <div class="scada-cycle-picker__main">
            <h3 class="scada-cycle-picker__title">Добавить цикл</h3>
            <YTableNew
              class="scada-cycle-picker__table"
              is-show-vertical-scroll
              @unmount-scroll="() => {}"
            >
              <template #head>
                <YHeadTableRowNew>
                  <YTableTh class="scada-cycle-picker__number">№</YTableTh>
                  <YTableTh>Название</YTableTh>
                  <YTableTh>Описание</YTableTh>
                </YHeadTableRowNew>
              </template>
              <template #search>
                <YSearch
                  v-model="cyclePicker.search"
                  placeholder="Поиск по названию"
                  @enter="(value: string) => (cyclePicker.search = value)"
                />
              </template>
              <template #body>
                <YTableRowNew
                  v-for="(cycle, index) in filteredPickerCycles"
                  :key="cycle.id"
                  class="scada-cycle-picker__row"
                  :class="{
                    'scada-cycle-picker__row_active':
                      cyclePicker.selectedId === cycle.id
                  }"
                  @click="cyclePicker.selectedId = cycle.id"
                >
                  <YTableTd class="scada-cycle-picker__number">
                    {{ index + 1 }}
                  </YTableTd>
                  <YTableTd>{{ cycle.name }}</YTableTd>
                  <YTableTd>{{ cycle.description || '—' }}</YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>
            <div
              v-if="!filteredPickerCycles.length"
              class="scada-cycle-picker__empty"
            >
              {{
                cycles.length
                  ? 'По вашему запросу циклы не найдены.'
                  : 'Готовых циклов пока нет.'
              }}
            </div>
          </div>
          <div class="scada-cycle-picker__footer">
            <YButton :type="ButtonTypeEnum.outline" @click="closeCyclePicker">
              Отменить
            </YButton>
            <YButton
              :disabled="!cyclePicker.selectedId"
              @click="confirmCyclePicker"
            >
              Добавить
            </YButton>
          </div>
        </div>
      </YModal>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import {
  computed,
  markRaw,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref
} from 'vue';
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
  Checkbox as YCheckbox,
  Dropdown as YDropdown,
  Input as YInput,
  InputNumber as YInputNumber,
  Modal as YModal,
  Search as YSearch,
  Switch as YSwitch,
  TableNew as YTableNew,
  HeadTableRowNew as YHeadTableRowNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  Textarea as YTextarea,
  ButtonTypeEnum,
  SizesEnum,
  TextareaTypeEnum
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalRight from '@/UI/ModalRight.vue';
import ScadaCanvasNode from './components/ScadaCanvasNode.vue';
import CycleActionNode from './components/CycleActionNode.vue';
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
type WorkflowLogicType = Extract<
  WorkflowNode['type'],
  'sequence' | 'parallel' | 'condition' | 'wait'
>;
type ResourceMode = NonNullable<WorkflowNode['resources']>[number]['mode'];
type ConditionOperator = NonNullable<WorkflowNode['operator']>;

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
const workflowRoot = ref<WorkflowNode | null>(null);
const search = ref('');
const createDialog = ref(false);
const createDialogOpen = ref(false);
const newName = ref('');
const newDescription = ref('');
const cyclePicker = reactive({
  show: false,
  open: false,
  search: '',
  selectedId: null as number | null,
  afterNodeId: null as string | null
});
let nodeCounter = 0;

const nodeTypes = {
  scada: markRaw(ScadaCanvasNode),
  cycleAction: markRaw(CycleActionNode)
};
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
const findWorkflowNode = (
  id: string | null,
  current = workflowRoot.value
): WorkflowNode | null => {
  if (!id || !current) return null;
  if (current.id === id) return current;
  for (const child of workflowChildren(current)) {
    const found = findWorkflowNode(id, child);
    if (found) return found;
  }
  return null;
};
const selectedWorkflowNode = computed(() =>
  findWorkflowNode(selectedNodeId.value)
);
const hasWorkflowSteps = computed(
  () => (workflowRoot.value?.children?.length ?? 0) > 0
);
const workflowInsertionHint = computed(() => {
  const selected = selectedWorkflowNode.value;
  if (!selected) return 'Новый шаг добавится в конец основного процесса';
  if (isWorkflowContainer(selected)) {
    return `Добавление внутрь: ${selected.name ?? workflowTypeLabel[selected.type]}`;
  }
  return `Добавление после: ${selected.name ?? workflowTypeLabel[selected.type]}`;
});
const isSelectedConditionBranch = computed(() =>
  selectedWorkflowNode.value
    ? findWorkflowParent(selectedWorkflowNode.value.id)?.type === 'condition'
    : false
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
const conditionVariableOptions = computed(() =>
  variables.value.map(item => ({ key: String(item.id), value: item.name }))
);
const conditionOperatorOptions = [
  { key: 'eq', value: 'Равно' },
  { key: 'ne', value: 'Не равно' },
  { key: 'gt', value: 'Больше' },
  { key: 'gte', value: 'Больше или равно' },
  { key: 'lt', value: 'Меньше' },
  { key: 'lte', value: 'Меньше или равно' }
];
const resourceModeOptions = [
  { key: 'exclusive', value: 'Эксклюзивный' },
  { key: 'shared', value: 'Совместный' },
  { key: 'reservation', value: 'Резервирование' }
];
const selectedWorkflowTitle = computed({
  get: () => selectedWorkflowNode.value?.name ?? '',
  set: value => {
    if (!selectedWorkflowNode.value) return;
    selectedWorkflowNode.value.name = value;
    rebuildWorkflowCanvas();
  }
});
const selectedWorkflowCycleKey = computed({
  get: () => String(selectedWorkflowNode.value?.cycleId ?? ''),
  set: value => {
    if (!selectedWorkflowNode.value) return;
    selectedWorkflowNode.value.cycleId = Number(value);
    rebuildWorkflowCanvas();
  }
});
const selectedTestMode = computed({
  get: () => Boolean(selectedWorkflowNode.value?.testMode),
  set: value => {
    if (selectedWorkflowNode.value) selectedWorkflowNode.value.testMode = value;
  }
});
const selectedResourceKey = computed({
  get: () => selectedWorkflowNode.value?.resources?.[0]?.key ?? '',
  set: value => setSelectedResource(value, selectedResourceMode.value)
});
const selectedResourceMode = computed<ResourceMode>({
  get: () => selectedWorkflowNode.value?.resources?.[0]?.mode ?? 'exclusive',
  set: value => setSelectedResource(selectedResourceKey.value, value)
});
const selectedConditionVariableKey = computed({
  get: () => String(selectedWorkflowNode.value?.variableId ?? ''),
  set: value => {
    if (!selectedWorkflowNode.value) return;
    selectedWorkflowNode.value.variableId = Number(value);
    rebuildWorkflowCanvas();
  }
});
const selectedConditionOperator = computed<ConditionOperator>({
  get: () => selectedWorkflowNode.value?.operator ?? 'eq',
  set: value => {
    if (!selectedWorkflowNode.value) return;
    selectedWorkflowNode.value.operator = value;
    rebuildWorkflowCanvas();
  }
});
const selectedIterationCount = computed(
  () => selectedWorkflowNode.value?.iterationCount ?? 1
);
const filteredPickerCycles = computed(() => {
  const query = cyclePicker.search.trim().toLowerCase();
  if (!query) return cycles.value;
  return cycles.value.filter(cycle =>
    `${cycle.name} ${cycle.description ?? ''}`.toLowerCase().includes(query)
  );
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
  workflowRoot.value = null;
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
    workflowRoot.value = cloneWorkflowNode(
      workflow?.root ?? createWorkflowRoot()
    );
    rebuildWorkflowCanvas();
  }
};
const createWorkflowRoot = (): WorkflowNode => ({
  id: 'root',
  type: 'sequence',
  name: 'Основная последовательность',
  children: []
});
const cloneWorkflowNode = (node: WorkflowNode): WorkflowNode =>
  JSON.parse(JSON.stringify(node)) as WorkflowNode;
const workflowChildren = (node: WorkflowNode): WorkflowNode[] => {
  if (node.type === 'condition') {
    return [node.then, node.else].filter((child): child is WorkflowNode =>
      Boolean(child)
    );
  }
  return node.children ?? [];
};
const isWorkflowContainer = (node: WorkflowNode) =>
  node.type === 'sequence' || node.type === 'parallel';
const workflowTypeLabel: Record<WorkflowNode['type'], string> = {
  sequence: 'Последовательность',
  parallel: 'Параллельная группа',
  runCycle: 'Запуск цикла',
  wait: 'Ожидание',
  condition: 'Условие'
};
const conditionOperatorLabel: Record<ConditionOperator, string> = {
  eq: '=',
  ne: '≠',
  gt: '>',
  gte: '≥',
  lt: '<',
  lte: '≤'
};
const workflowNodeDescription = (node: WorkflowNode) => {
  if (node.type === 'runCycle') {
    const cycleName = cycles.value.find(item => item.id === node.cycleId)?.name;
    const repeats = node.iterationCount ?? 1;
    return `${cycleName ?? 'Цикл не выбран'} · ${repeats} повт.`;
  }
  if (node.type === 'condition') {
    const variableName = variables.value.find(
      item => item.id === node.variableId
    )?.name;
    return `${variableName ?? 'Переменная не выбрана'} ${conditionOperatorLabel[node.operator ?? 'eq']} ${node.value ?? 0}`;
  }
  if (node.type === 'parallel') {
    return `${node.children?.length ?? 0} параллельных веток`;
  }
  if (node.type === 'sequence') {
    return `${node.children?.length ?? 0} элементов`;
  }
  return 'Технологическая задержка';
};
const workflowNodeToCanvas = (
  item: WorkflowNode,
  position: { x: number; y: number }
): Node => ({
  id: item.id,
  type: 'cycleAction',
  position,
  data: {
    nodeId: item.id,
    title: item.name ?? workflowTypeLabel[item.type],
    description: workflowNodeDescription(item),
    isFixed: findWorkflowParent(item.id)?.type === 'condition',
    isLast: false,
    isDelay: item.type === 'wait',
    delaySeconds: Number(item.durationMs ?? 1000) / 1000,
    addActionLabel: 'Цикл',
    addDelayLabel: 'Ожидание'
  }
});
const rebuildWorkflowCanvas = () => {
  if (!workflowRoot.value) {
    nodes.value = [];
    edges.value = [];
    return;
  }

  const canvasNodes: Node[] = [];
  const canvasEdges: Edge[] = [];
  let row = 0;

  const visit = (
    node: WorkflowNode,
    depth: number,
    sourceId?: string,
    edgeLabel?: string
  ) => {
    const currentRow = row++;
    canvasNodes.push(
      workflowNodeToCanvas(node, {
        x: 70 + depth * 310,
        y: 125 + currentRow * 150
      })
    );
    if (sourceId) {
      canvasEdges.push({
        id: `wf-${sourceId}-${node.id}`,
        source: sourceId,
        target: node.id,
        type: 'smoothstep',
        label: edgeLabel
      });
    }

    if (node.type === 'sequence') {
      let previousId = node.id;
      for (const child of node.children ?? []) {
        visit(child, depth + 1, previousId);
        previousId = child.id;
      }
    } else if (node.type === 'parallel') {
      (node.children ?? []).forEach(child => visit(child, depth + 1, node.id));
    } else if (node.type === 'condition') {
      if (node.then) visit(node.then, depth + 1, node.id, 'Да');
      if (node.else) visit(node.else, depth + 1, node.id, 'Нет');
    }
  };

  let previousRootChildId: string | undefined;
  for (const child of workflowRoot.value.children ?? []) {
    visit(child, 0, previousRootChildId);
    previousRootChildId = child.id;
  }
  nodes.value = canvasNodes;
  edges.value = canvasEdges;
};
const openCyclePicker = async (afterNodeId: string | null) => {
  cyclePicker.afterNodeId = afterNodeId;
  cyclePicker.search = '';
  cyclePicker.selectedId = null;
  cyclePicker.show = true;
  cyclePicker.open = false;
  await nextTick();
  cyclePicker.open = true;
};
const closeCyclePicker = () => {
  cyclePicker.open = false;
  window.setTimeout(() => {
    if (cyclePicker.open) return;
    cyclePicker.show = false;
    cyclePicker.search = '';
    cyclePicker.selectedId = null;
  }, 300);
};
const confirmCyclePicker = () => {
  const cycle = cycles.value.find(item => item.id === cyclePicker.selectedId);
  if (!cycle) return;
  const id = `workflow-${Date.now()}-${++nodeCounter}`;
  insertWorkflowNode(
    {
      id,
      type: 'runCycle',
      name: cycle.name,
      cycleId: cycle.id,
      iterationCount: 1,
      testMode: false
    },
    cyclePicker.afterNodeId
  );
  closeCyclePicker();
};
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
    insertWorkflowNode({
      id,
      type: 'runCycle',
      name: cycle.name,
      cycleId: cycle.id,
      iterationCount: 1,
      testMode: false
    });
  }
};
const addWorkflowLogic = (
  type: WorkflowLogicType,
  afterNodeId = selectedNodeId.value
) => {
  if (!selectedDefinition.value) return;
  const id = `workflow-${Date.now()}-${++nodeCounter}`;
  if (type === 'condition') {
    insertWorkflowNode(
      {
        id,
        type,
        name: 'Условие',
        operator: 'eq',
        value: 0,
        then: {
          id: `${id}-then`,
          type: 'sequence',
          name: 'Да',
          children: []
        },
        else: {
          id: `${id}-else`,
          type: 'sequence',
          name: 'Нет',
          children: []
        }
      },
      afterNodeId
    );
    return;
  }
  insertWorkflowNode(
    {
      id,
      type,
      name: workflowTypeLabel[type],
      children: type === 'sequence' || type === 'parallel' ? [] : undefined,
      durationMs: type === 'wait' ? 1000 : undefined
    },
    afterNodeId
  );
};
const findWorkflowParent = (
  nodeId: string,
  current = workflowRoot.value
): WorkflowNode | null => {
  if (!current) return null;
  if (workflowChildren(current).some(child => child.id === nodeId)) {
    return current;
  }
  for (const child of workflowChildren(current)) {
    const found = findWorkflowParent(nodeId, child);
    if (found) return found;
  }
  return null;
};
const workflowInsertionContainer = (
  afterNodeId = selectedNodeId.value
): WorkflowNode | null => {
  const target = findWorkflowNode(afterNodeId);
  if (target && isWorkflowContainer(target)) return target;
  if (target) {
    const parent = findWorkflowParent(target.id);
    if (parent && isWorkflowContainer(parent)) return parent;
  }
  return workflowRoot.value && isWorkflowContainer(workflowRoot.value)
    ? workflowRoot.value
    : null;
};
const insertWorkflowNode = (
  node: WorkflowNode,
  afterNodeId = selectedNodeId.value
) => {
  const container = workflowInsertionContainer(afterNodeId);
  if (!container) return;
  container.children ??= [];
  const target = findWorkflowNode(afterNodeId);
  const targetIndex = target
    ? container.children.findIndex(child => child.id === target.id)
    : -1;
  if (targetIndex >= 0 && !isWorkflowContainer(target as WorkflowNode)) {
    container.children.splice(targetIndex + 1, 0, node);
  } else {
    container.children.push(node);
  }
  selectedNodeId.value = node.id;
  rebuildWorkflowCanvas();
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
  if (mode.value === 'workflow') {
    if (selectedNodeId.value === workflowRoot.value?.id) return;
    const parent = findWorkflowParent(selectedNodeId.value);
    if (!parent) return;
    if (parent.type === 'condition') {
      if (parent.then?.id === selectedNodeId.value) parent.then = undefined;
      if (parent.else?.id === selectedNodeId.value) parent.else = undefined;
    } else {
      parent.children = (parent.children ?? []).filter(
        child => child.id !== selectedNodeId.value
      );
    }
    selectedNodeId.value =
      parent.id === workflowRoot.value?.id ? null : parent.id;
    rebuildWorkflowCanvas();
    return;
  }
  nodes.value = nodes.value.filter(node => node.id !== selectedNodeId.value);
  edges.value = edges.value.filter(
    edge =>
      edge.source !== selectedNodeId.value &&
      edge.target !== selectedNodeId.value
  );
  selectedNodeId.value = null;
};
const setIterationCount = (value: number | string) => {
  if (!selectedWorkflowNode.value) return;
  selectedWorkflowNode.value.iterationCount = Math.max(1, Number(value) || 1);
  rebuildWorkflowCanvas();
};
const setWaitDuration = (value: number | string) => {
  if (!selectedWorkflowNode.value) return;
  selectedWorkflowNode.value.durationMs = Math.max(100, Number(value) || 100);
  rebuildWorkflowCanvas();
};
const setConditionValue = (value: number | string) => {
  if (!selectedWorkflowNode.value) return;
  selectedWorkflowNode.value.value = Number(value) || 0;
  rebuildWorkflowCanvas();
};
const setSelectedResource = (key: string, resourceMode: ResourceMode) => {
  if (!selectedWorkflowNode.value) return;
  const normalizedKey = key.trim();
  selectedWorkflowNode.value.resources = normalizedKey
    ? [{ key: normalizedKey, mode: resourceMode }]
    : undefined;
};
const handleCycleNodeEvent = (event: Event) => {
  if (mode.value !== 'workflow') return;
  const detail = (event as CustomEvent).detail as {
    type?: string;
    nodeId?: string;
    value?: number;
  };
  const target = findWorkflowNode(detail.nodeId ?? null);
  if (!target) return;
  selectedNodeId.value = target.id;
  if (detail.type === 'delete-node') {
    deleteSelectedNode();
  } else if (detail.type === 'add-node') {
    void openCyclePicker(target.id);
  } else if (detail.type === 'add-delay') {
    addWorkflowLogic('wait', target.id);
  } else if (detail.type === 'update-delay' && target.type === 'wait') {
    target.durationMs = Math.max(100, Number(detail.value ?? 0) * 1000);
    rebuildWorkflowCanvas();
  }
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
  root: workflowRoot.value ? cloneWorkflowNode(workflowRoot.value) : null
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
const validateWorkflowForPublish = (
  root: WorkflowNode | null
): { nodeId: string | null; message: string } | null => {
  if (!root) {
    return {
      nodeId: null,
      message: 'Технологический процесс пуст. Добавьте цикл или элемент логики.'
    };
  }

  const nodeIds = new Set<string>();
  const visit = (
    node: WorkflowNode
  ): { nodeId: string; message: string } | null => {
    const nodeName = node.name?.trim() || workflowTypeLabel[node.type];
    if (!node.id?.trim() || nodeIds.has(node.id)) {
      return {
        nodeId: node.id,
        message: `Узел «${nodeName}» имеет некорректный идентификатор.`
      };
    }
    nodeIds.add(node.id);

    if (isWorkflowContainer(node)) {
      if (!node.children?.length) {
        return {
          nodeId: node.id,
          message:
            node.id === root.id
              ? 'Технологический процесс пуст. Добавьте первый цикл или элемент логики.'
              : `Группа «${nodeName}» пуста. Выберите её и добавьте цикл или элемент логики.`
        };
      }
      for (const child of node.children) {
        const problem = visit(child);
        if (problem) return problem;
      }
    }

    if (node.type === 'runCycle') {
      if (!Number.isInteger(node.cycleId) || Number(node.cycleId) < 1) {
        return {
          nodeId: node.id,
          message: `В узле «${nodeName}» не выбран цикл.`
        };
      }
      if (
        !Number.isInteger(node.iterationCount ?? 1) ||
        Number(node.iterationCount ?? 1) < 1
      ) {
        return {
          nodeId: node.id,
          message: `В узле «${nodeName}» указано некорректное число повторов.`
        };
      }
      const invalidResource = node.resources?.find(
        resource =>
          !resource.key?.trim() ||
          !resourceModeOptions.some(option => option.key === resource.mode)
      );
      if (invalidResource) {
        return {
          nodeId: node.id,
          message: `В узле «${nodeName}» некорректно настроен ресурс.`
        };
      }
    }

    if (
      node.type === 'wait' &&
      (!Number.isInteger(node.durationMs) || Number(node.durationMs) < 0)
    ) {
      return {
        nodeId: node.id,
        message: `В узле «${nodeName}» указано некорректное время ожидания.`
      };
    }

    if (node.type === 'condition') {
      if (!Number.isInteger(node.variableId) || Number(node.variableId) < 1) {
        return {
          nodeId: node.id,
          message: `В условии «${nodeName}» не выбрана переменная.`
        };
      }
      if (!Number.isFinite(node.value)) {
        return {
          nodeId: node.id,
          message: `В условии «${nodeName}» указано некорректное значение.`
        };
      }
      if (
        !conditionOperatorOptions.some(option => option.key === node.operator)
      ) {
        return {
          nodeId: node.id,
          message: `В условии «${nodeName}» не выбран оператор сравнения.`
        };
      }
      if (!node.then) {
        return {
          nodeId: node.id,
          message: `В условии «${nodeName}» отсутствует ветка «Да».`
        };
      }
      const thenProblem = visit(node.then);
      if (thenProblem) return thenProblem;
      if (node.else) return visit(node.else);
    }

    return null;
  };

  return visit(root);
};
const publish = async () => {
  try {
    if (mode.value === 'workflow') {
      const problem = validateWorkflowForPublish(workflowRoot.value);
      if (problem) {
        selectedNodeId.value = problem.nodeId;
        showMessage('', problem.message, 'e');
        return;
      }
    }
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
  window.addEventListener('cycle-node-event', handleCycleNodeEvent);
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
onBeforeUnmount(() => {
  window.removeEventListener('cycle-node-event', handleCycleNodeEvent);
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
.scada-workspace__layout_workflow {
  grid-template-columns: minmax(520px, 1fr) minmax(260px, 300px);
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
  max-block-size: 340px;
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
.scada-workspace__workflow-toolbar {
  position: absolute;
  z-index: 5;
  inset-block-start: 12px;
  inset-inline: 12px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid var(--scada-border);
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 4px 14px rgb(23 35 60 / 7%);
}
.scada-workspace__workflow-target {
  display: grid;
  gap: 3px;
  min-inline-size: 0;
}
.scada-workspace__workflow-target strong {
  color: #17233c;
  font-size: 13px;
}
.scada-workspace__workflow-target span {
  overflow: hidden;
  color: var(--scada-muted);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.scada-workspace__workflow-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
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
.scada-workspace__workflow-empty {
  padding-block-start: 110px;
}
.scada-workspace__workflow-empty > span {
  max-inline-size: 520px;
  line-height: 1.5;
}
.scada-workspace__workflow-empty-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-block-start: 8px;
}
.scada-workspace__field {
  display: grid;
  gap: 7px;
  margin-block-end: 14px;
  color: #45516a;
  font-size: 12px;
}
.scada-workspace__fields-row,
.scada-workspace__condition-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 10px;
}
.scada-workspace__check-field {
  display: flex;
  align-items: center;
  gap: 8px;
  min-inline-size: 0;
  margin-block: 23px 14px;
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
.scada-workspace__hint_spaced {
  margin-block: 4px 14px;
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
.scada-cycle-picker {
  z-index: 1100;
  width: 700px;
  height: 100%;
  overflow-y: auto;
}
.scada-cycle-picker__content {
  display: flex;
  flex-direction: column;
  gap: 30px;
  height: 100%;
  padding: 30px;
}
.scada-cycle-picker__main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-block-size: 0;
}
.scada-cycle-picker__title {
  margin: 0 0 15px;
  color: #17233c;
  font-size: 20px;
  font-weight: 700;
}
.scada-cycle-picker__table {
  flex: 1;
  min-block-size: 260px;
}
.scada-cycle-picker__row {
  cursor: pointer;
  transition: background-color 0.15s;
}
.scada-cycle-picker__row:hover,
.scada-cycle-picker__row_active {
  background-color: var(--primary-hover-light-color, #e8eeff) !important;
}
.scada-cycle-picker__number {
  width: 56px;
  text-align: center;
}
.scada-cycle-picker__empty {
  padding: 32px 12px;
  color: var(--scada-muted);
  font-size: 13px;
  text-align: center;
}
.scada-cycle-picker__footer {
  position: sticky;
  bottom: 30px;
  display: flex;
  justify-content: center;
  gap: 20px;
  padding: 15px;
  border-radius: 5px;
  background: #fff;
  box-shadow: 0 0 22px 0 rgb(0 0 0 / 7%);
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
  .scada-workspace__layout_workflow {
    grid-template-columns: minmax(420px, 1fr);
  }
}
@media (max-width: 720px) {
  .scada-workspace__drawer,
  .scada-workspace__drawer :deep(.modal-yui-kit__modal-content) {
    width: min(100dvw, 666px);
  }
}
</style>
