<template>
  <div
    ref="actionList"
    class="auto-action-list"
    data-testid="AutoModeActionList"
    :class="{
      'auto-action-list--auto-mode': followCurrentAction,
      'auto-action-list--selectable': showActionDetails,
      'auto-action-list--following': followedAction
    }"
  >
    <div
      v-for="(action, index) in actions"
      :key="action.id"
      class="auto-action-item"
      :class="getActionItemClass(action, index)"
      :data-testid="`AutoModeActionList-Item-${index}`"
      @click="openAction(action)"
    >
      <div class="auto-action-item__summary">
        <div class="auto-action-item__left">
          <div
            v-if="isStopSelectionMode"
            class="auto-action-item__stop-control"
            @click.stop
          >
            <YCheckbox
              v-if="action.cycleActionId"
              size="small"
              :data-testid="`AutoModeActionList-Item-${index}-StopCheckbox`"
              :disabled="isStopSelectionDisabled"
              :model-value="isStopActionChecked(action)"
              @click.stop
              @update:model-value="
                value => handleStopActionChange(action.cycleActionId, value)
              "
            />
          </div>
          <CycleStatusBadge
            :data-testid="`AutoModeActionList-Item-${index}-Status`"
            :show-label="false"
            :status="actionStatuses[action.id] || 'idle'"
          />
          <div class="auto-action-item__info">
            <component
              :is="showActionDetails ? 'button' : 'span'"
              class="auto-action-item__title"
              :aria-haspopup="showActionDetails ? 'dialog' : undefined"
              :type="showActionDetails ? 'button' : undefined"
              @keydown.enter.prevent
              @keyup.enter.stop="openAction(action)"
            >
              <span class="auto-action-item__number">
                {{ formatActionNumber(index) }}.
              </span>
              <span v-if="action.alternative">По времени · </span
              >{{ action.title }}
            </component>
            <span class="auto-action-item__description">{{
              action.description
            }}</span>
            <span
              v-if="action.isOperationOutdated"
              class="auto-action-item__outdated-message"
            >
              Действие изменено или удалено
            </span>
          </div>
        </div>
        <div class="auto-action-item__time">
          <span>Время {{ formatStepTime(actionTimers[action.id] ?? 0) }}</span>
          <span v-if="previousActionTimers[action.id] != null">
            Ранее {{ formatStepTime(previousActionTimers[action.id]) }}
          </span>
        </div>
      </div>

      <div
        v-if="
          actionVariableGroups[action.id]?.some(group => group.items.length)
        "
        class="auto-action-item__variables"
      >
        <div
          v-for="group in actionVariableGroups[action.id]"
          v-show="group.items.length"
          :key="`${action.id}-${group.key}`"
          class="auto-action-item__variable-group"
        >
          <div class="auto-action-item__variable-group-title">
            <unicon
              class="auto-action-item__variable-group-icon"
              fill="currentColor"
              height="14"
              width="14"
              :name="groupIcons[group.key]"
            />
            <span>{{ group.title }}</span>
          </div>
          <div class="auto-action-item__variable-list">
            <div
              v-for="variable in group.items"
              :key="variable.executionIndex"
              class="auto-action-item__variable"
              :class="getResultItemClass(action.id, variable)"
            >
              <div class="auto-action-item__variable-left">
                <CycleStatusBadge
                  class="auto-action-item__variable-status"
                  :show-label="false"
                  :status="getResultStatus(action.id, variable)"
                />
                <YTooltip
                  class="auto-action-item__variable-main"
                  data-testid="AutoModeActionList-VariableDescription"
                  position="top-center"
                  :hint="variable.description"
                  :is-can-show="Boolean(variable.description)"
                >
                  <span
                    v-if="variable.stepType === 'wait'"
                    class="auto-action-item__variable-name"
                  >
                    Ожидание {{ formatStepTime(variable.value) }}
                  </span>
                  <span
                    v-else-if="group.key === 'result'"
                    class="auto-action-item__variable-name auto-action-item__result-expression"
                  >
                    <span>{{ getResultLeftName(variable) }}</span>
                    <span class="auto-action-item__result-operator">
                      {{ getResultOperator(variable) }}
                    </span>
                    <span>{{ getResultRightValue(variable) }}</span>
                  </span>
                  <span v-else class="auto-action-item__variable-name">
                    {{ getVariableNameWithUnit(variable) }}
                  </span>
                  <span class="auto-action-item__variable-description">
                    {{ variable.description }}
                  </span>
                </YTooltip>
              </div>
              <div class="auto-action-item__variable-meta">
                <div class="auto-action-item__variable-row">
                  <span
                    >Прошло
                    {{
                      formatStepTime(
                        resultTimers[resultKey(action.id, variable)] ?? 0
                      )
                    }}</span
                  >
                  <span>{{ remainingLabel(action.id, variable) }}</span>
                </div>
                <div
                  v-if="variable.stepType !== 'wait'"
                  class="auto-action-item__variable-row"
                >
                  <span
                    >Текущее
                    {{
                      displayValue(
                        variable,
                        resultActualValues[resultKey(action.id, variable)]
                      )
                    }}</span
                  >
                  <span>Задано {{ targetLabel(action.id, variable) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <CycleActionModal
      v-if="viewedSnapshot"
      :key="viewedActionKey ?? undefined"
      data-testid-prefix="AutoModeAction"
      read-only
      :fixed="viewedAction?.operationId == null"
      :snapshot="viewedSnapshot"
      @close="viewedActionKey = null"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useTemplateRef, watchPostEffect } from 'vue';
import { Tooltip as YTooltip } from '@pksep/yui';
import CycleActionModal from '@/views/Settings/components/CycleActionModal.vue';
import type { ICycleAction, CycleStatus } from '@/stores/interfaces/cycle';
import type {
  IOperation,
  IOperationVariable,
  OperationCompareOperator
} from '@/stores/interfaces/operation';
import { useOperationVariableStore } from '@/stores/operation-variable';
import type { VariableUnit } from '@/stores/interfaces/variable';
import {
  getResultExecutionKey,
  executionRows,
  type ExecutionRow,
  formatStepTime
} from '../utils/resultExecution';
import { getCycleActionOperation } from '@/api/cycles';
import { formatProcessValue } from '@/utils/format-process-value';
import { getFlagStateLabel } from '@/utils/operation-flag';
import CycleStatusBadge from './CycleStatusBadge.vue';

const props = defineProps<{
  actions: ICycleAction[];
  currentActionIndex: number;
  cycleStatus: CycleStatus;
  followCurrentAction?: boolean;
  showActionDetails?: boolean;
  actionStatuses: Record<number, CycleStatus>;
  actionTimers: Record<number, number>;
  previousActionTimers: Record<number, number>;
  currentResultIndex?: number;
  resultStatuses: Record<string, CycleStatus>;
  resultTimers: Record<string, number>;
  resultActualValues: Record<string, number>;
  resultTargetValues: Record<string, number>;
  isStopSelectionDisabled?: boolean;
  isStopSelectionMode?: boolean;
  selectedStopCycleActionId?: string;
}>();

const emit = defineEmits<{
  (e: 'selectStopAction', cycleActionId: string | undefined): void;
}>();

const opVarStore = useOperationVariableStore();

const actionList = useTemplateRef<HTMLDivElement>('actionList');

const viewedActionKey = ref<string | number | null>(null);

const openAction = (action: ICycleAction): void => {
  if (props.showActionDetails) {
    viewedActionKey.value = action.cycleActionId ?? action.id;
  }
};

const viewedAction = computed((): ICycleAction | undefined =>
  props.actions.find(
    action => (action.cycleActionId ?? action.id) === viewedActionKey.value
  )
);

const followedAction = computed(() =>
  props.followCurrentAction && props.cycleStatus !== 'idle'
    ? props.actions[props.currentActionIndex]
    : undefined
);

watchPostEffect(onCleanup => {
  const list = actionList.value;
  if (!list || !props.followCurrentAction) return;

  if (!followedAction.value) {
    list.scrollTop = 0;
    return;
  }

  const item = list.children[props.currentActionIndex];
  if (!item) return;

  const stepIndex = props.currentResultIndex;
  const centerAction = (): void => {
    const bounds = item.getBoundingClientRect();
    const step =
      stepIndex != null && bounds.height > list.clientHeight
        ? item.querySelector('.auto-action-item__variable--current')
        : null;
    const row = step?.getBoundingClientRect() ?? bounds;
    const spaceAbove = Math.max(0, (list.clientHeight - row.height) / 2);
    list.scrollTop += row.top - list.getBoundingClientRect().top - spaceAbove;
  };

  centerAction();
  const observer = new ResizeObserver(centerAction);
  observer.observe(list);
  observer.observe(item);
  onCleanup(() => observer.disconnect());
});

type VariableGroup = {
  key: 'result' | 'characteristics';
  title: string;
  items: ExecutionRow[];
};

const groupIcons: Record<VariableGroup['key'], string> = {
  result: 'check',
  characteristics: 'sliders-v'
};

const resolveOperation = (action: ICycleAction): IOperation | null =>
  getCycleActionOperation(action) ??
  (action.operationId != null
    ? opVarStore.getOperationById(action.operationId)
    : null);

const viewedSnapshot = computed((): IOperation | null => {
  const action = viewedAction.value;
  if (!action) return null;

  return (
    resolveOperation(action) ?? {
      id: action.operationId ?? 0,
      name: action.title,
      description: action.description,
      resultVariables: [],
      characteristicVariables: []
    }
  );
});

const actionVariableGroups = computed<Record<number, VariableGroup[]>>(() => {
  return props.actions.reduce<Record<number, VariableGroup[]>>(
    (acc, action) => {
      const rows = executionRows(resolveOperation(action));

      acc[action.id] = [
        {
          key: 'result',
          title: 'Результаты',
          items: rows.filter(row => row.group === 'result')
        },
        {
          key: 'characteristics',
          title: 'Характеристики',
          items: rows.filter(row => row.group === 'characteristics')
        }
      ];

      return acc;
    },
    {}
  );
});

const selectedStopActionIndex = computed(() => {
  if (!props.selectedStopCycleActionId) return -1;

  return props.actions.findIndex(
    action => action.cycleActionId === props.selectedStopCycleActionId
  );
});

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

const variablesById = computed(
  () => new Map(opVarStore.allVariables.map(item => [item.id, item]))
);
const variablesByAddress = computed(
  () =>
    new Map(opVarStore.allVariables.map(item => [item.registerAddress, item]))
);

const getVariableUnitLabel = (variable: IOperationVariable): string => {
  const source =
    variable.variableId != null
      ? variablesById.value.get(variable.variableId)
      : variablesByAddress.value.get(variable.registerAddress);

  return source ? variableUnitLabels[source.unit] : '';
};

const getVariableNameWithUnit = (variable: IOperationVariable): string => {
  const unit = getVariableUnitLabel(variable);
  const name =
    variable.registerAddress === -1 && variable.variableId != null
      ? variablesById.value.get(variable.variableId)?.name ?? variable.name
      : variable.name;

  return unit ? name + ' (' + unit + ')' : name;
};

const getVariableNameWithUnitById = (
  variableId?: number | null,
  savedName?: string
): string => {
  if (!variableId) return 'Переменная не выбрана';

  const variable = variablesById.value.get(variableId);
  if (!variable) return savedName || 'Переменная №' + variableId;

  const unitLabel = variableUnitLabels[variable.unit];
  return unitLabel ? `${variable.name} (${unitLabel})` : variable.name;
};

const getResultLeftName = (variable: IOperationVariable): string => {
  return getVariableNameWithUnit(variable);
};

const getResultOperator = (variable: IOperationVariable): string => {
  if ((variable.compareValueSource ?? 'write') === 'write') return '->';

  return compareOperatorLabels[variable.compareOperator ?? 'eq'] ?? '=';
};

const getResultRightValue = (variable: IOperationVariable): string => {
  if (variable.compareValueSource === 'wait-flag') {
    return getFlagStateLabel(variable.compareRightValue ?? variable.value);
  }

  if ((variable.compareValueSource ?? 'write') === 'compare-variable') {
    return getVariableNameWithUnitById(
      variable.compareRightVariableId,
      variable.compareRightVariableName
    );
  }

  if ((variable.compareValueSource ?? 'write') === 'compare-number') {
    return formatProcessValue(variable.compareRightValue ?? variable.value);
  }

  return formatProcessValue(variable.value);
};

const formatActionNumber = (index: number): string =>
  String(index + 1).padStart(2, '0');

const resultKey = (actionId: number, row: ExecutionRow): string =>
  getResultExecutionKey(actionId, row.registerAddress, row.executionIndex);

const getResultStatus = (actionId: number, row: ExecutionRow): CycleStatus =>
  props.resultStatuses[resultKey(actionId, row)] ?? 'idle';

const remainingLabel = (actionId: number, row: ExecutionRow): string => {
  const status = getResultStatus(actionId, row);
  if (status === 'completed') return 'Осталось ' + formatStepTime(0);
  if (status === 'error') return 'Прервано';
  if (row.waitMs == null)
    return row.stepType === 'compare' ? 'До срабатывания' : 'До подтверждения';

  const elapsed = props.resultTimers[resultKey(actionId, row)] ?? 0;

  return 'Осталось ' + formatStepTime(row.waitMs / 1000 - elapsed);
};

const displayValue = (row: ExecutionRow, value?: number | null): string => {
  if (value == null || !Number.isFinite(value)) return '-';
  if (row.compareValueSource === 'wait-flag') return getFlagStateLabel(value);

  const unit = getVariableUnitLabel(row);

  const text = formatProcessValue(value);

  return unit ? text + ' ' + unit : text;
};

const targetLabel = (actionId: number, row: ExecutionRow): string => {
  const target = props.resultTargetValues[resultKey(actionId, row)];
  if (row.compareValueSource === 'compare-variable')
    return displayValue(row, target);

  return displayValue(row, target ?? row.compareRightValue ?? row.value);
};

const getActionItemClass = (
  action: ICycleAction,
  index: number
): Record<string, boolean> => {
  const isIdle = props.cycleStatus === 'idle';
  const isCompleted = props.cycleStatus === 'completed';

  return {
    'auto-action-item--active':
      props.followCurrentAction &&
      props.cycleStatus === 'running' &&
      index === props.currentActionIndex &&
      props.actionStatuses[action.id] !== 'completed',
    'auto-action-item--current':
      (!isIdle && index === props.currentActionIndex) ||
      (isCompleted && index === props.currentActionIndex),
    'auto-action-item--previous':
      (!isIdle && index < props.currentActionIndex) ||
      (isCompleted && index < props.currentActionIndex),
    'auto-action-item--next':
      (isIdle && index === 0) ||
      (!isCompleted && index === props.currentActionIndex + 1),
    'auto-action-item--outdated': action.isOperationOutdated
  };
};

const handleStopActionChange = (
  cycleActionId: string | undefined,
  checked: boolean
): void => {
  if (props.isStopSelectionDisabled) return;
  if (!cycleActionId) return;

  emit(
    'selectStopAction',
    checked || cycleActionId !== props.selectedStopCycleActionId
      ? cycleActionId
      : undefined
  );
};

const isStopActionChecked = (action: ICycleAction): boolean => {
  if (!action.cycleActionId || selectedStopActionIndex.value === -1) {
    return false;
  }

  const actionIndex = props.actions.findIndex(
    item => item.cycleActionId === action.cycleActionId
  );

  return actionIndex !== -1 && actionIndex <= selectedStopActionIndex.value;
};

const getResultItemClass = (
  actionId: number,
  variable: ExecutionRow
): Record<string, boolean> => {
  const status = getResultStatus(actionId, variable);

  return {
    'auto-action-item__variable--current':
      status === 'running' || status === 'paused' || status === 'error',
    'auto-action-item__variable--completed': status === 'completed'
  };
};
</script>

<style scoped>
.auto-action-list {
  --auto-mode-title-color: #1f2937;
  --auto-mode-description-color: #6b7280;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.auto-action-list::-webkit-scrollbar {
  display: none;
}

.auto-action-list--following::after {
  content: '';
  flex: 0 0 50%;
}

@media (max-width: 1050px) {
  .auto-action-list--following {
    height: 50dvh;
    flex: none;
  }
}

.auto-action-item {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 10px 0;
  border-bottom: 1px solid #f3f4f6;
  gap: 8px;
  transform-origin: center;
}

.auto-action-item:last-child {
  border-bottom: none;
}

.auto-action-list--selectable .auto-action-item {
  cursor: pointer;
}

button.auto-action-item__title {
  padding: 0;
  border: 0;
  background: transparent;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
}

.auto-action-list--auto-mode .auto-action-item,
.auto-action-item--current {
  padding-inline: 12px;
}

.auto-action-item--current {
  margin: 0;
  border-radius: 10px;
  background: linear-gradient(180deg, #f8fbff 0%, #eef6ff 100%);
}

.auto-action-item--outdated {
  border: 1px solid var(--error-color);
  border-radius: 10px;
}

.auto-action-item--active {
  border-radius: 0;
  outline: 3px solid #2563eb;
  outline-offset: -3px;
}

.auto-action-item__outdated-message {
  color: var(--error-color);
  font-size: 12px;
  line-height: 1.2;
}

.auto-action-item--active .auto-action-item__summary {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #f5f9ff;
  padding-block: 4px;
}

.auto-action-item__summary {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
}

.auto-action-item__left {
  display: flex;
  align-items: flex-start;
  gap: 5px;
  min-width: 0;
}

.auto-action-item__stop-control {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  min-width: 22px;
  padding-top: 1px;
}

.auto-action-item__number {
  color: inherit;
  font-size: inherit;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.auto-action-item__info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.auto-action-item__title {
  font-size: 16px;
  font-weight: 500;
  color: var(--auto-mode-title-color);
  line-height: 1.3;
  transition: font-size 0.22s ease;
}

.auto-action-item__description {
  font-size: 15px;
  font-weight: 400;
  color: var(--auto-mode-description-color);
  line-height: 1.2;
  transition: font-size 0.22s ease;
}

.auto-action-item__time {
  display: grid;
  justify-items: end;
  gap: 3px;
  font-size: 15px;
  font-weight: 400;
  color: var(--auto-mode-description-color);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  padding-top: 2px;
  transition: font-size 0.22s ease;
}

.auto-action-item__variables {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: calc(100% - 28px);
  margin-left: 28px;
  padding-left: 12px;
  max-width: 100%;
}

.auto-action-item__variable-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.auto-action-item__variable-group-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 20px;
  font-size: 14px;
  font-weight: 500;
  color: var(--auto-mode-title-color);
}

.auto-action-item__variable-group-icon {
  display: block;
  line-height: 0;
  flex-shrink: 0;
}

.auto-action-item__variable-list {
  display: flex;
  flex-direction: column;
}

.auto-action-item__variable {
  display: grid;
  grid-template-columns: minmax(100px, 1fr) minmax(0, auto);
  align-items: flex-start;
  gap: 10px;
  padding: 6px 0;
}

.auto-action-list:not(.auto-action-list--auto-mode)
  .auto-action-item__variable--current {
  transform: translateX(2px);
}

.auto-action-item__variable-left {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-width: 0;
}

.auto-action-item__variable-main {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

:global(
    .tooltip-yui-kit__hint[data-testid='AutoModeActionList-VariableDescription']
  ) {
  box-sizing: border-box;
  max-width: min(20rem, calc(100vw - 16px));
  overflow-wrap: anywhere;
  white-space: pre-line;
}

.auto-action-item__variable-status {
  flex-shrink: 0;
}

.auto-action-item__variable-name {
  overflow: hidden;
  color: var(--auto-mode-title-color);
  font-size: 16px;
  font-weight: 500;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: font-size 0.22s ease;
}

.auto-action-item__result-expression {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  overflow: visible;
  white-space: normal;
}

.auto-action-item__result-operator {
  flex-shrink: 0;
  font-weight: 600;
}

.auto-action-item__variable-description {
  overflow: hidden;
  color: var(--auto-mode-description-color);
  font-size: 15px;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: font-size 0.22s ease;
}

.auto-action-item__variable-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: flex-end;
  gap: 2px;
  min-width: 0;
  color: var(--auto-mode-description-color);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}

.auto-action-item__variable-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 3px 12px;
  flex-wrap: wrap;
  line-height: 1.35;
}

.auto-action-item__variable-row > span {
  white-space: nowrap;
}

.auto-action-item__variable--current {
  background: #e9f3ff;
  border-radius: 6px;
}

.auto-action-item__variable--current .auto-action-item__variable-meta {
  color: #164685;
}

.auto-action-list:not(.auto-action-list--auto-mode)
  .auto-action-item--current
  .auto-action-item__variable-group-icon {
  transform: scale(1.1);
  transition: transform 0.22s ease;
}

.auto-action-list {
  container-type: inline-size;
  scroll-behavior: auto;
}

@container (max-width: 510px) {
  .auto-action-item__variable {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
  }

  .auto-action-item__variable-meta {
    align-items: flex-start;
    padding-left: 26px;
  }

  .auto-action-item__variable-row {
    justify-content: flex-start;
  }
}
</style>
