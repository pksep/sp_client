<template>
  <div
    class="cycle-action-node"
    :class="{
      'cycle-action-node--fixed': data.isFixed && !data.isAlarm,
      'cycle-action-node--alternative': data.ownerId && !data.isAlarm,
      'cycle-action-node--alarm': data.isAlarm,
      'cycle-action-node--action': !data.isFixed && operation,
      'cycle-action-node--loop': operation?.loop,
      'cycle-action-node--delay': data.isDelay,
      'cycle-action-node--stop': data.isStopTrigger,
      'cycle-action-node--pause': data.isPauseTrigger,
      'cycle-action-node--outdated': data.isOperationOutdated,
      'cycle-action-node--chain-highlighted': data.isChainHighlighted
    }"
    :data-cycle-action-id="data.cycleActionId"
    :data-cycle-branch="data.branch"
  >
    <Handle
      v-if="!data.isAlarm"
      id="input"
      type="target"
      :position="Position.Left"
    />
    <Handle
      v-if="data.isStart"
      id="loop-input"
      type="target"
      :connectable="false"
      :position="Position.Top"
    />
    <Handle
      v-if="operation?.loop"
      id="loop-output"
      type="source"
      :connectable="false"
      :position="Position.Top"
    />
    <Handle
      v-if="data.isStopTrigger || data.isPauseTrigger || data.isFinish"
      id="stop-input"
      type="target"
      :position="data.isFinish ? Position.Bottom : Position.Top"
    />

    <Handle
      v-if="data.firstInBranch"
      id="timeout-input"
      type="target"
      :position="Position.Top"
    />
    <Handle
      v-if="data.branch === 'main' && !data.isStart && !data.isAlarm"
      id="join-input"
      type="target"
      :position="Position.Bottom"
      :style="{ left: '75%' }"
    />
    <Handle
      v-if="data.timeoutIds"
      id="timeout-output"
      type="source"
      :position="Position.Bottom"
      :style="{ left: '40%' }"
    />

    <div class="cycle-action-node__header">
      <div class="cycle-action-node__title">{{ data.title }}</div>

      <div
        v-if="!data.isFixed || data.isAlarm"
        ref="menuRef"
        class="cycle-action-node__menu nodrag"
        @click.stop="toggleMenu"
        @mousedown.stop
      >
        ⋮
        <div v-if="menuOpen" class="cycle-action-node__dropdown">
          <div
            v-if="data.isAlarm"
            class="cycle-action-node__dropdown-item"
            @click.stop="emitNodeEvent('add-node')"
          >
            Заменить действие
          </div>
          <div
            v-else
            class="cycle-action-node__dropdown-item"
            @click.stop="emitNodeEvent('edit-node')"
          >
            Редактировать
          </div>
          <div
            v-if="!data.isAlarm"
            class="cycle-action-node__dropdown-item cycle-action-node__dropdown-item--danger"
            @click.stop="emitNodeEvent('delete-node')"
          >
            Удалить
          </div>
        </div>
      </div>
    </div>

    <!-- Тело ноды-задержки: редактируемое время в секундах -->
    <div v-if="data.isDelay" class="cycle-action-node__delay" @mousedown.stop>
      <div class="cycle-action-node__delay-label">Время задержки, сек</div>
      <YInputNumber
        input-message=""
        class="cycle-action-node__delay-input"
        :size="SizesEnum.small"
        :min="0.1"
        :model-value="data.delaySeconds"
        @click.stop
        @update:model-value="onDelayInput"
      />
    </div>

    <template v-else-if="!data.isAlarm">
      <div class="cycle-action-node__description">{{ data.description }}</div>

      <template
        v-if="
          !data.isFixed && variableGroups.some(group => group.items.length > 0)
        "
      >
        <div class="cycle-action-node__separator" />
        <div
          v-for="group in variableGroups"
          v-show="group.items.length > 0"
          :key="group.key"
          class="cycle-action-node__vars"
        >
          <div class="cycle-action-node__vars-title">{{ group.title }}</div>
          <div
            v-for="variable in group.items"
            :key="`${group.key}-${variable.registerAddress}`"
            class="cycle-action-node__var"
          >
            <div class="cycle-action-node__var-info">
              <div
                v-if="group.key === 'result'"
                class="cycle-action-node__result-expression"
              >
                <span
                  class="cycle-action-node__result-name link"
                  @click.stop="openVariable(getResultLeftVariableId(variable))"
                >
                  {{ getResultLeftName(variable) }}
                </span>
                <span class="cycle-action-node__result-operator">
                  {{ getResultOperator(variable) }}
                </span>
                <YInputNumber
                  input-message=""
                  v-if="
                    variable.editable &&
                    (variable.compareValueSource ?? 'write') === 'write'
                  "
                  class="cycle-action-node__result-input"
                  :size="SizesEnum.small"
                  :max="getVariableMax(variable)"
                  :min="getVariableMin(variable)"
                  :model-value="getDisplayValue(variable)"
                  @click.stop
                  @update:model-value="
                    (val: number | string) => updateOverride(variable, val)
                  "
                />
                <span
                  v-else
                  class="cycle-action-node__result-value"
                  :class="{
                    link:
                      (variable.compareValueSource ?? 'write') ===
                      'compare-variable'
                  }"
                  @click.stop="openVariable(getResultRightVariableId(variable))"
                >
                  {{ getResultRightValue(variable) }}
                </span>
              </div>
              <div v-else class="cycle-action-node__var-name">
                {{ getVariableNameWithUnit(variable) }}
              </div>
              <div class="cycle-action-node__var-desc">
                {{ variable.description }}
              </div>
            </div>
            <div
              v-if="group.key !== 'result'"
              class="cycle-action-node__var-value"
            >
              <YInputNumber
                input-message=""
                v-if="variable.editable"
                class="cycle-action-node__var-input"
                :size="SizesEnum.small"
                :max="getVariableMax(variable)"
                :min="getVariableMin(variable)"
                :model-value="getDisplayValue(variable)"
                @update:model-value="
                  (val: number | string) => updateOverride(variable, val)
                "
              />
              <span v-else class="cycle-action-node__var-readonly">
                {{ getDisplayValue(variable) }}
              </span>
            </div>
          </div>
        </div>
      </template>
    </template>

    <CycleActionTimeout
      v-if="!data.isFixed && !data.isDelay && data.operationId && operation"
      :branching="data.branch === 'main'"
      :model-value="operation.emergencyAfterSeconds"
      @update:model-value="updateTimeout"
    />

    <div
      v-if="data.joinOptions"
      class="cycle-action-node__join nodrag nopan nowheel"
      :class="{ 'cycle-action-node__join--above': openAbove }"
      @click.capture="positionJoinList"
      @keydown.enter.capture="positionJoinList"
      @mousedown.stop
      @click.stop
    >
      <span>Перейти к шагу</span>
      <YDropdown
        class="minor"
        data-testid="CycleEditor-Join"
        :default-option="data.joinTarget"
        :options="data.joinOptions"
        @change="changeTarget"
      />
    </div>

    <Handle
      v-if="!data.isAlarm"
      id="output"
      type="source"
      :position="Position.Right"
    />
    <Handle
      v-if="data.isStart"
      id="stop-output"
      type="source"
      :position="Position.Bottom"
    />

    <div v-if="!data.isLast" class="cycle-action-node__add" @mousedown.stop>
      <button
        ref="addMenuRef"
        class="cycle-action-node__add-btn"
        type="button"
        aria-label="Добавить блок"
        :aria-expanded="addMenuOpen"
        :class="{ 'cycle-action-node__add-btn_active': addMenuOpen }"
        @click.stop="addMenuOpen = !addMenuOpen"
      >
        +
      </button>
      <Teleport v-if="addMenuOpen && vueFlowRef" :to="vueFlowRef">
        <div
          ref="addMenuPanel"
          class="cycle-action-node__add-menu"
          @keydown.esc.stop.prevent="closeAddMenu"
          @mousedown.stop
        >
          <button
            class="cycle-action-node__add-item"
            type="button"
            @click.stop="onAddSelect('add-node')"
          >
            + Действие
          </button>
          <button
            v-if="data.canAddDelay !== false"
            class="cycle-action-node__add-item"
            type="button"
            @click.stop="onAddSelect('add-delay')"
          >
            + Задержка
          </button>
          <button
            v-if="data.branch === 'main' && !data.ownerId"
            class="cycle-action-node__add-item"
            type="button"
            @click.stop="onAddSelect('add-loop')"
          >
            + Зацикливание
          </button>
        </div>
      </Teleport>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { Handle, Position, useVueFlow } from '@vue-flow/core';
import { createPopper } from '@popperjs/core';
import {
  Dropdown as YDropdown,
  InputNumber as YInputNumber,
  SizesEnum
} from '@pksep/yui';
import { useOperationVariableStore } from '@/stores/operation-variable';
import { useCycleNodeOverrides } from '../composables/useCycleNodeOverrides';
import type {
  IOperation,
  IOperationVariable,
  OperationCompareOperator
} from '@/stores/interfaces/operation';
import type { VariableUnit } from '@/stores/interfaces/variable';
import { getFlagStateLabel } from '@/utils/operation-flag';
import CycleActionTimeout from './CycleActionTimeout.vue';

const props = defineProps<{
  data: {
    nodeId: string;
    cycleActionId?: string;
    ownerId?: string;
    timeoutIds?: string[];
    firstInBranch?: boolean;
    joinTarget?: string;
    joinOptions?: { key: string; value: string }[];
    isAlarm?: boolean;
    branch?: 'main' | 'stop' | 'pause';
    title: string;
    description: string;
    operationId?: number;
    operationSnapshot?: IOperation;
    isOperationOutdated?: boolean;
    isChainHighlighted?: boolean;
    isFixed?: boolean;
    isLast?: boolean;
    isStart?: boolean;
    isStopTrigger?: boolean;
    isPauseTrigger?: boolean;
    isFinish?: boolean;
    isDelay?: boolean;
    delaySeconds?: number;
    canAddDelay?: boolean;
  };
}>();

const opVarStore = useOperationVariableStore();
const nodeOverrides = useCycleNodeOverrides();
const menuOpen = ref(false);
const menuRef = ref<HTMLElement | null>(null);
const addMenuOpen = ref(false);
const addMenuRef = ref<HTMLButtonElement | null>(null);
const addMenuPanel = ref<HTMLElement | null>(null);
const { vueFlowRef, onViewportChange, onNodeDragStart } = useVueFlow();

const closeAddMenu = (): void => {
  addMenuOpen.value = false;
  addMenuRef.value?.focus({ preventScroll: true });
};

watch(
  addMenuPanel,
  (panel, _, onCleanup) => {
    const trigger = addMenuRef.value;
    const boundary = vueFlowRef.value;
    if (!panel || !trigger || !boundary) return;

    const popper = createPopper(trigger, panel, {
      placement: 'top',
      onFirstUpdate: () =>
        panel.querySelector('button')?.focus({ preventScroll: true }),
      modifiers: [
        { name: 'offset', options: { offset: [0, 8] } },
        { name: 'flip', options: { boundary, padding: 4 } },
        { name: 'preventOverflow', options: { boundary, padding: 4 } }
      ]
    });
    const viewportChange = onViewportChange(() => {
      void popper.update();
    });
    const dragStart = onNodeDragStart(() => {
      addMenuOpen.value = false;
    });

    onCleanup(() => {
      viewportChange.off();
      dragStart.off();
      popper.destroy();
    });
  },
  { flush: 'post' }
);

const liveOperation = computed<IOperation | null>(() => {
  if (!props.data.operationId) return null;
  return opVarStore.getOperationById(props.data.operationId);
});

const operation = computed<IOperation | null>(
  () => props.data.operationSnapshot ?? liveOperation.value
);

const openAbove = ref(false);

function positionJoinList(event: Event): void {
  if (!(event.currentTarget instanceof HTMLElement) || !vueFlowRef.value)
    return;

  const canvas = vueFlowRef.value.getBoundingClientRect();
  const field = event.currentTarget.getBoundingClientRect();
  openAbove.value =
    canvas.bottom - field.bottom < 230 && field.top - canvas.top > 160;
}

function changeTarget(key: string | number): void {
  window.dispatchEvent(
    new CustomEvent('cycle-node-event', {
      detail: {
        type: 'join',
        nodeId: props.data.ownerId,
        value: String(key)
      }
    })
  );
}

function updateTimeout(value: number | null): void {
  window.dispatchEvent(
    new CustomEvent('cycle-node-event', {
      detail: { type: 'update-timeout', nodeId: props.data.nodeId, value }
    })
  );
}

// ─── Overrides (общий реактивный стор, не мутирует opVarStore) ───────────────
const getDisplayValue = (variable: IOperationVariable): number => {
  if (variable.variableId != null) {
    const override = nodeOverrides.getOverride(
      props.data.nodeId,
      variable.variableId
    );
    if (override !== undefined) return override;
  }
  return variable.value;
};

const updateOverride = (
  variable: IOperationVariable,
  newValue: number | string
) => {
  if (variable.variableId == null) return;
  const parsed = Number(newValue);
  if (!Number.isNaN(parsed)) {
    nodeOverrides.setOverride(props.data.nodeId, variable.variableId, parsed);
  }
};

const getVariableMin = (variable: IOperationVariable): number => {
  if (variable.variableId == null) return 0;
  const sourceVar = opVarStore.allVariables.find(
    v => v.id === variable.variableId
  );
  return sourceVar?.minValue ?? 0;
};

const getVariableMax = (variable: IOperationVariable): number | undefined => {
  if (variable.variableId == null) return undefined;
  const sourceVar = opVarStore.allVariables.find(
    v => v.id === variable.variableId
  );
  return sourceVar?.maxValue ?? undefined;
};

const variableUnitLabels: Record<VariableUnit, string> = {
  none: '',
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

const compareOperatorLabels: Record<OperationCompareOperator, string> = {
  eq: '=',
  flag_eq: 'ожидание:',
  reached: 'Достигло или пересекло значение',
  ne: '!=',
  lt: '<',
  gt: '>',
  lte: '<=',
  gte: '>='
};

const formatVariableValue = (value?: number | null) => {
  return typeof value === 'number' && Number.isFinite(value)
    ? String(value)
    : '—';
};

const variableGroups = computed(() => [
  {
    key: 'result',
    title: 'Результат',
    items: operation.value?.resultVariables ?? []
  },
  {
    key: 'characteristics',
    title: 'Характеристики',
    items: operation.value?.characteristicVariables ?? []
  }
]);

const getVariableNameWithUnit = (variable: IOperationVariable) => {
  const sourceVariable = opVarStore.allVariables.find(
    item => item.registerAddress === variable.registerAddress
  );
  const unitLabel = sourceVariable
    ? variableUnitLabels[sourceVariable.unit]
    : '';

  return unitLabel ? `${variable.name} (${unitLabel})` : variable.name;
};

const getResultLeftName = (variable: IOperationVariable) => {
  return getVariableNameWithUnit(variable);
};

const getResultLeftVariableId = (variable: IOperationVariable) => {
  if (variable.variableId) return variable.variableId;

  return (
    opVarStore.allVariables.find(
      item => item.registerAddress === variable.registerAddress
    )?.id ?? null
  );
};

const getResultOperator = (variable: IOperationVariable) => {
  if ((variable.compareValueSource ?? 'write') === 'write') return '->';

  return compareOperatorLabels[variable.compareOperator ?? 'eq'] ?? '=';
};

const getCompareRightVariableName = (variable: IOperationVariable) => {
  const sourceVariable = opVarStore.allVariables.find(
    item => item.id === variable.compareRightVariableId
  );

  if (sourceVariable) {
    const unitLabel = variableUnitLabels[sourceVariable.unit];
    return unitLabel
      ? `${sourceVariable.name} (${unitLabel})`
      : sourceVariable.name;
  }

  return variable.compareRightVariableName || 'Переменная не выбрана';
};

const getResultRightVariableId = (variable: IOperationVariable) => {
  if ((variable.compareValueSource ?? 'write') !== 'compare-variable') {
    return null;
  }

  return variable.compareRightVariableId ?? null;
};

const getResultRightValue = (variable: IOperationVariable): string => {
  if (variable.compareValueSource === 'wait-flag') {
    return getFlagStateLabel(variable.compareRightValue ?? variable.value);
  }

  if ((variable.compareValueSource ?? 'write') === 'compare-variable') {
    return getCompareRightVariableName(variable);
  }

  if ((variable.compareValueSource ?? 'write') === 'compare-number') {
    return formatVariableValue(variable.compareRightValue ?? variable.value);
  }

  return formatVariableValue(getDisplayValue(variable));
};

const openVariable = (variableId?: number | null) => {
  if (!variableId) return;

  window.dispatchEvent(
    new CustomEvent('cycle-node-event', {
      detail: {
        type: 'edit-variable',
        nodeId: props.data.nodeId,
        variableId
      }
    })
  );
};

const toggleMenu = () => {
  menuOpen.value = !menuOpen.value;
};

const handleOutsideClick = (event: MouseEvent): void => {
  if (menuOpen.value && !menuRef.value?.contains(event.target as Node)) {
    menuOpen.value = false;
  }
  if (
    addMenuOpen.value &&
    !addMenuRef.value?.contains(event.target as Node) &&
    !addMenuPanel.value?.contains(event.target as Node)
  ) {
    addMenuOpen.value = false;
  }
};

const emitNodeEvent = (type: string) => {
  menuOpen.value = false;
  addMenuOpen.value = false;
  window.dispatchEvent(
    new CustomEvent('cycle-node-event', {
      detail: { type, nodeId: props.data.nodeId }
    })
  );
};

const onAddSelect = (type: string) => {
  addMenuOpen.value = false;
  emitNodeEvent(type);
};

// Инлайн-редактирование времени задержки прямо в ноде.
const onDelayInput = (val: number | string) => {
  const num = Number(val);
  if (!Number.isFinite(num)) return;
  window.dispatchEvent(
    new CustomEvent('cycle-node-event', {
      detail: { type: 'update-delay', nodeId: props.data.nodeId, value: num }
    })
  );
};

onMounted(() => {
  window.addEventListener('click', handleOutsideClick, true);
});

onUnmounted(() => {
  window.removeEventListener('click', handleOutsideClick, true);
});
</script>

<style scoped>
.cycle-action-node--chain-highlighted {
  outline: 3px solid #4d7cfe;
  outline-offset: 4px;
  box-shadow: 0 0 0 7px #4d7cfe1a;
}

.cycle-action-node {
  position: relative;
  min-width: 220px;
  max-width: 280px;
  padding: 0;
  background: var(--white, #fff);
  border: 2px solid var(--border-color, #e0e0e0);
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  font-size: 13px;
  cursor: default;
}

.cycle-action-node--fixed {
  border-color: var(--primary-color, #4d7cfe);
  padding: 12px;
}

.cycle-action-node--action {
  border-color: #d0d7de;
}

.cycle-action-node--alternative {
  border-color: var(--purple-color, #7451b5);
}

.cycle-action-node--alternative .cycle-action-node__header {
  background: #f2eefb;
}

.cycle-action-node__join {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 6px;
  padding: 12px;
  border-top: 1px solid var(--border-table);
}

/* Внутри масштабируемой схемы список привязан к полю, а не к окну. */
.cycle-action-node__join :deep(.dropdown-yui-kit) {
  position: relative;
  min-width: 0;
}

.cycle-action-node__join :deep(.select-list-yui-kit__list) {
  position: absolute;
  top: 100% !important;
  left: 0;
  width: 100%;
}

.cycle-action-node__join--above :deep(.select-list-yui-kit__list) {
  top: auto !important;
  bottom: calc(100% + 4px);
}

.cycle-action-node--alarm {
  border-color: var(--error-color);
}

.cycle-action-node--alarm .cycle-action-node__header {
  border-radius: 8px;
}

.cycle-action-node--alarm .cycle-action-node__title {
  color: var(--error-dark-color);
}

.cycle-action-node--action:hover {
  border-color: #b0c4de;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.cycle-action-node--outdated,
.cycle-action-node--outdated:hover {
  border-color: var(--error-color);
}

.cycle-action-node__header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  background: linear-gradient(to right, #f0f5ff 0%, #e8eef8 100%);
  border-radius: 8px 8px 0 0;
  cursor: grab;
  user-select: none;
}

.cycle-action-node__header:active {
  cursor: grabbing;
}

.cycle-action-node--loop .cycle-action-node__header {
  background: var(--taskboard-purpleLight-bg, var(--purple-light-color));
}

.cycle-action-node--delay .cycle-action-node__header {
  background: var(--taskboard-green-bg, var(--positive-color));
}

.cycle-action-node--fixed .cycle-action-node__header {
  background: none;
  padding: 0;
  margin-bottom: 4px;
}

.cycle-action-node--stop,
.cycle-action-node--stop:hover {
  background: var(--ban-color);
  border-color: var(--error-color);
}

.cycle-action-node--stop .cycle-action-node__header {
  color: var(--error-dark-color);
}

.cycle-action-node--stop .cycle-action-node__title {
  color: var(--error-dark-color);
}

.cycle-action-node--pause,
.cycle-action-node--pause:hover {
  background: #fef3c7;
  border-color: #f59e0b;
}

.cycle-action-node--pause .cycle-action-node__header,
.cycle-action-node--pause .cycle-action-node__title {
  color: #b45309;
}

.cycle-action-node__title {
  font-weight: 600;
  font-size: 13px;
  color: #1d2433;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cycle-action-node__menu {
  position: relative;
  cursor: pointer;
  font-size: 16px;
  font-weight: 700;
  color: #999;
  padding: 0 4px;
  user-select: none;
  flex-shrink: 0;
}

.cycle-action-node__dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  z-index: 10;
  min-width: 140px;
  white-space: nowrap;
  background: var(--white, #fff);
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  overflow: hidden;
}

.cycle-action-node__dropdown-item {
  padding: 8px 12px;
  font-size: 13px;
  font-weight: 400;
  cursor: pointer;
  color: var(--text-color, #181818);
  transition: background 0.15s;
}

.cycle-action-node__dropdown-item:hover {
  background: var(--primary-hover-light-color, #f0f4ff);
}

.cycle-action-node__dropdown-item--danger {
  color: var(--error-color, #ff4d4f);
}

.cycle-action-node__dropdown-item--danger:hover {
  background: #fff0f0;
}

.cycle-action-node__description {
  font-size: 12px;
  line-height: 1.4;
  color: #6b7280;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.cycle-action-node--action .cycle-action-node__description {
  padding: 4px 12px 10px;
}

.cycle-action-node--fixed .cycle-action-node__description {
  margin-bottom: 0;
}

.cycle-action-node__delay {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px 12px;
}

.cycle-action-node__delay-label {
  font-size: 11px;
  font-weight: 700;
  line-height: 1.3;
  color: #6b7280;
  text-transform: uppercase;
}

.cycle-action-node__delay-input {
  --background: #eef4ff;
  width: 120px;
}

.cycle-action-node__separator {
  height: 1px;
  background: #e5e7eb;
  margin: 0 12px;
}

.cycle-action-node__vars {
  padding: 8px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cycle-action-node__vars-title {
  font-size: 11px;
  font-weight: 700;
  line-height: 1.3;
  color: #6b7280;
  text-transform: uppercase;
}

.cycle-action-node__var {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 6px 10px;
  border-radius: 6px;
  background: #f8f9fc;
}

.cycle-action-node__var-info {
  flex: 1;
  min-width: 0;
}

.cycle-action-node__var-name {
  font-weight: 600;
  font-size: 12px;
  line-height: 1.3;
  color: #1d2433;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.cycle-action-node__result-expression {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  line-height: 1.35;
  color: #1d2433;
}

.cycle-action-node__result-name,
.cycle-action-node__result-value {
  min-width: 0;
  font-weight: 600;
  word-break: break-word;
}

.cycle-action-node__result-operator {
  flex-shrink: 0;
  font-weight: 700;
  color: #4d7cfe;
}

.cycle-action-node__var-desc {
  font-size: 11px;
  line-height: 1.3;
  color: #6b7280;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.cycle-action-node__var-value {
  flex-shrink: 0;
  margin-top: 2px;
}

.cycle-action-node__result-input {
  --background: #eef4ff;
  width: 80px;
}

.cycle-action-node__var-input {
  --background: #eef4ff;
  width: 80px;
}

.cycle-action-node__var-readonly {
  font-weight: 600;
  font-size: 12px;
  color: #6b7280;
}

.cycle-action-node__add {
  position: absolute;
  top: 50%;
  right: -34px;
  transform: translateY(-50%);
  z-index: 50;
  pointer-events: all;
}

.cycle-action-node__add-btn {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid var(--primary-color, #4d7cfe);
  background: var(--white, #fff);
  color: var(--primary-color, #4d7cfe);
  font-size: 18px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.cycle-action-node__add-btn:hover,
.cycle-action-node__add-btn_active {
  background: var(--primary-color, #4d7cfe);
  color: var(--white, #fff);
}

.cycle-action-node__add-menu {
  position: absolute;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 4px;
  background: var(--white, #fff);
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.14);
  z-index: 60;
  white-space: nowrap;
}

.cycle-action-node__add-item {
  padding: 6px 12px;
  border: none;
  background: transparent;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  text-align: left;
  cursor: pointer;
  transition: all 0.12s;
}

.cycle-action-node__add-item:hover {
  background: #eff6ff;
  color: var(--primary-color, #4d7cfe);
}
</style>
