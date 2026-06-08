<template>
  <div
    class="mm-dashboard"
    data-testid="ManualModeBlockDashboard"
    :class="{ 'mm-dashboard--editable': editable }"
  >
    <div v-if="editable" class="mm-dashboard__tool">
      <YDropdown
        :key="dropdownKey"
        class="mm-dashboard__dropdown"
        :default-option="dropdownOptions[0]"
        :options="dropdownOptions"
        @change="onDropdownChange"
      />
      <YButton
        v-if="isDefaultLayoutChanged"
        class="mm-dashboard__reset"
        size="small"
        @click="restoreDefaultLayout"
      >
        Расставить По Умолчанию
      </YButton>
    </div>

    <div v-if="localLayout.length === 0" class="mm-dashboard__empty">
      {{
        editable
          ? 'Нет активных блоков. Добавьте их через выпадающий список.'
          : 'Ручной режим не настроен.'
      }}
    </div>

    <div
      v-show="localLayout.length > 0"
      class="mm-dashboard__grid-wrap"
      :style="gridStyle"
    >
      <div
        ref="gridRoot"
        class="mm-dashboard__grid grid-stack"
        :style="gridStyle"
      >
        <div
          v-for="item in localLayout"
          :key="item.i"
          class="grid-stack-item"
          :data-widget-id="item.i"
          :gs-h="item.h"
          :gs-id="item.i"
          :gs-w="item.w"
          :gs-x="item.x"
          :gs-y="item.y"
        >
          <div class="grid-stack-item-content">
            <div
              :ref="el => setWidgetRef(item.i, el)"
              class="mm-widget"
              :data-widget-id="item.i"
              @click="emit('select-widget', item.i)"
            >
              <div
                :class="[
                  'mm-widget__header',
                  {
                    'mm-widget__header--alarm':
                      (item.i === 'alarm' && isAlarmTriggered) ||
                      (item.i === 'timer' && isTimerTriggered)
                  }
                ]"
              >
                <div class="mm-widget__title">
                  {{ getWidgetTitle(item.i) }}
                </div>
                <button
                  v-if="item.i === 'alarm'"
                  class="mm-widget__action mm-alarm-sound-btn"
                  type="button"
                  @click.stop="
                    emit('update:alarmSoundEnabled', !state.alarmSoundEnabled)
                  "
                >
                  <span class="mm-alarm-sound-icon">{{
                    state.alarmSoundEnabled ? '🔊' : '🔇'
                  }}</span>
                </button>
                <button
                  v-else-if="item.i === 'timer'"
                  class="mm-widget__action mm-alarm-sound-btn"
                  type="button"
                  @click.stop="
                    emit('update:timerSoundEnabled', !state.timerSoundEnabled)
                  "
                >
                  <span class="mm-alarm-sound-icon">{{
                    state.timerSoundEnabled ? '🔊' : '🔇'
                  }}</span>
                </button>
                <div v-if="editable" class="mm-widget__drag">
                  <YIcon height="18" name="move" width="18" />
                </div>
                <button
                  v-if="editable"
                  class="mm-widget__remove"
                  type="button"
                  @click.stop="removeWidget(item.i)"
                >
                  <YIcon height="24" name="delete-small" width="24" />
                </button>
              </div>

              <div class="mm-widget__body">
                <template v-if="item.i === 'support'">
                  <div class="mm-grid mm-grid--2">
                    <div class="mm-cell mm-cell--switch span2">
                      <OnOffSwitch
                        :model-value="state.isSupportEnabled"
                        @update:model-value="
                          value => emit('update:isSupportEnabled', value)
                        "
                      />
                    </div>

                    <div class="mm-cell mm-cell--subheader">
                      <YTooltip
                        hint="Значение давления, при котором система подкачки выключается"
                        position="top-center"
                        type="white"
                      >
                        <span class="mm-subheader-label"
                          >Максимальное давление, усилие</span
                        >
                      </YTooltip>
                    </div>
                    <div class="mm-cell mm-cell--subheader">
                      <YTooltip
                        hint="Значение давления, при котором система подкачки включается"
                        position="top-center"
                        type="white"
                      >
                        <span class="mm-subheader-label"
                          >Минимальное давление, усилие</span
                        >
                      </YTooltip>
                    </div>
                    <div
                      class="mm-cell mm-cell--editable mm-cell--support-divider"
                    >
                      <button
                        class="mm-pressure-link link"
                        type="button"
                        @click="startSupportEdit('max')"
                      >
                        {{ state.maxPressureSupport }} т
                      </button>
                    </div>
                    <div class="mm-cell mm-cell--editable">
                      <button
                        class="mm-pressure-link link"
                        type="button"
                        @click="startSupportEdit('min')"
                      >
                        {{ state.minPressureSupport }} т
                      </button>
                    </div>
                  </div>
                </template>

                <template v-else-if="item.i === 'air'">
                  <MmAirBlock :state="airBlockState" />
                </template>

                <template v-else-if="item.i === 'settings'">
                  <MmSettingsBlock
                    :state="settingsBlockState"
                    @edit="startSettingsEdit"
                  />
                </template>

                <template v-else-if="item.i === 'control'">
                  <MmControlBlock
                    :state="controlBlockState"
                    @stop="emit('stop')"
                  />
                </template>

                <template v-else-if="item.i === 'hydraulic'">
                  <div class="mm-grid mm-grid--4">
                    <div class="mm-cell mm-cell--switch span4">
                      <OnOffSwitch
                        :model-value="state.isHydraulic"
                        @update:model-value="
                          value => emit('update:isHydraulic', value)
                        "
                      />
                    </div>
                  </div>
                </template>

                <template v-else-if="item.i === 'bath'">
                  <div class="mm-grid mm-grid--4">
                    <div class="mm-cell span2 mm-cell--divided">
                      <YButton
                        size="small"
                        type="secondary"
                        @click="emit('down')"
                      >
                        <YIcon height="14" name="arrow-down" width="14" />
                        Вниз
                      </YButton>
                    </div>
                    <div class="mm-cell span2">
                      <YButton
                        size="small"
                        type="secondary"
                        @click="emit('up')"
                      >
                        <YIcon height="14" name="arrow-up" width="14" />
                        Вверх
                      </YButton>
                    </div>
                  </div>
                </template>

                <template v-else-if="item.i === 'rod'">
                  <div class="mm-grid mm-grid--4">
                    <div class="mm-cell span2 mm-cell--divided">
                      <YButton
                        size="small"
                        type="secondary"
                        @click="emit('down')"
                      >
                        <YIcon height="14" name="arrow-down" width="14" />
                        Вниз
                      </YButton>
                    </div>
                    <div class="mm-cell span2">
                      <YButton
                        size="small"
                        type="secondary"
                        @click="emit('up')"
                      >
                        <YIcon height="14" name="arrow-up" width="14" />
                        Вверх
                      </YButton>
                    </div>
                  </div>
                </template>

                <template v-else-if="item.i === 'alarm'">
                  <div class="mm-grid mm-grid--4">
                    <div
                      class="mm-cell span2 mm-cell--time-picker mm-cell--divided"
                    >
                      <ManualModeClockTimePicker
                        class="mm-time-picker"
                        hide-clear-button
                        :disabled="!state.alarmEnabled"
                        :model-value="alarmTimeDate || new Date()"
                        @update:model-value="
                          value => emit('update:alarmTime', value)
                        "
                      />
                    </div>
                    <div class="mm-cell span2 mm-cell--alarm-toggle">
                      <OnOffSwitch
                        :model-value="state.alarmEnabled"
                        @update:model-value="
                          value => emit('update:alarmEnabled', value)
                        "
                      />
                    </div>
                  </div>
                </template>

                <template v-else-if="item.i === 'timer'">
                  <div class="mm-grid mm-grid--4">
                    <div
                      class="mm-cell span2 mm-cell--time-picker mm-cell--divided"
                    >
                      <ManualModeClockTimePicker
                        v-if="isTimerPickerOpen"
                        class="mm-time-picker"
                        hide-clear-button
                        :disabled="!state.timerEnabled"
                        :model-value="
                          timerTimeDate ||
                          new Date(new Date().setHours(0, 0, 0, 0))
                        "
                        @update:model-value="handleTimerTimeChange"
                      />
                      <button
                        v-else
                        class="mm-timer-display"
                        type="button"
                        :disabled="isTimerTriggered"
                        @click="isTimerPickerOpen = true"
                      >
                        {{ formattedTimerCountdown }}
                      </button>
                    </div>
                    <div class="mm-cell span2 mm-cell--alarm-toggle">
                      <OnOffSwitch
                        :model-value="state.timerEnabled"
                        @update:model-value="
                          value => emit('update:timerEnabled', value)
                        "
                      />
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <YDialog
    v-if="supportEditModal.show"
    class="operations-modal"
    width="420px"
    :open="supportEditModal.open"
    @close="cancelSupportEdit"
  >
    <div class="operations-modal__content">
      <h3 class="operations-modal__title">Редактирование параметра</h3>

      <div class="operations-modal__field">
        <div class="operations-modal__label">
          {{
            supportEditModal.target === 'max'
              ? 'Максимальное давление, усилие'
              : 'Минимальное давление, усилие'
          }}
        </div>
        <YInputNumber
          v-model="supportEditModal.value"
          class="minor table-input operations-modal__value-input"
          size="small"
          :min="0"
        />
      </div>

      <div class="operations-modal__buttons">
        <YButton type="outline" @click="cancelSupportEdit">Отменить</YButton>
        <YButton @click="confirmSupportEdit">Сохранить</YButton>
      </div>
    </div>
  </YDialog>

  <YDialog
    v-if="settingsEditModal.show"
    class="operations-modal"
    width="420px"
    :open="settingsEditModal.open"
    @close="cancelSettingsEdit"
  >
    <div class="operations-modal__content">
      <h3 class="operations-modal__title">Редактирование параметра</h3>

      <div class="operations-modal__field">
        <div class="operations-modal__label">
          {{
            settingsEditModal.target === 'pressure'
              ? 'Значение максимального давления'
              : 'Значение максимального усилия в тоннах'
          }}
        </div>
        <YInputNumber
          v-model="settingsEditModal.value"
          class="minor table-input operations-modal__value-input"
          size="small"
          :min="0"
        />
      </div>

      <div class="operations-modal__buttons">
        <YButton type="outline" @click="cancelSettingsEdit">Отменить</YButton>
        <YButton @click="confirmSettingsEdit">Сохранить</YButton>
      </div>
    </div>
  </YDialog>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch
} from 'vue';
import {
  GridStack,
  type GridItemHTMLElement,
  type GridStackNode,
  type GridStackWidget
} from 'gridstack';
import 'gridstack/dist/gridstack.min.css';
import {
  Button as YButton,
  Dialog as YDialog,
  Icon as YIcon,
  InputNumber as YInputNumber,
  Tooltip as YTooltip
} from '@pksep/yui';
import alarmClockSound from '@/assets/audio/alarm-clock.ogg';
import timerSound from '@/assets/audio/timer.ogg';
import OnOffSwitch from '@/UI/OnOffSwitch/OnOffSwitch.vue';
import MmAirBlock from './blocks/MmAirBlock.vue';
import MmControlBlock from './blocks/MmControlBlock.vue';
import MmSettingsBlock from './blocks/MmSettingsBlock.vue';
import ManualModeClockTimePicker from './ManualModeClockTimePicker.vue';
import {
  MANUAL_MODE_GRID,
  MANUAL_MODE_WIDGET_COLUMNS as DEFAULT_WIDGET_COLUMNS,
  MANUAL_MODE_WIDGET_ORDER as DEFAULT_WIDGET_ORDER,
  MANUAL_MODE_WIDGETS,
  getManualModeWidgetMeta,
  type ManualModeLayoutItem as LayoutItem,
  type ManualModeWidgetId as WidgetId
} from '../manual-mode-layout';

type SupportEditTarget = 'max' | 'min';

type SettingsEditTarget = 'pressure' | 'force';

const props = withDefaults(
  defineProps<{
    state: {
      networkPressure?: number | null;
      pistonPressure?: number | null;
      rodPressure?: number | null;
      calculatedPressure?: number | null;
      setPressure?: number | null;
      maxPressureSupport: number;
      minPressureSupport: number;
      isSupportEnabled: boolean;
      maxPressure: number;
      maxForce: number;
      toleranceValue: number;
      upperLimitPressure: number;
      upperLimitForce: number;
      lowerLimitPressure: number;
      lowerLimitForce: number;
      isOnline: boolean;
      hydraulicPressure?: number | null;
      pressureChangeSpeed?: number | null;
      isHydraulic: boolean;
      alarmTime: Date | string | number;
      alarmEnabled: boolean;
      alarmSoundEnabled: boolean;
      timerTime: Date | string | number;
      timerEnabled: boolean;
      timerSoundEnabled: boolean;
    };
    layout: LayoutItem[];
    editable?: boolean;
    blockTitles?: Record<string, string>;
    selectedWidgetId?: string | null;
  }>(),
  {
    editable: true,
    blockTitles: () => ({}),
    selectedWidgetId: null
  }
);

const emit = defineEmits<{
  (e: 'update:layout', value: LayoutItem[]): void;
  (e: 'layout-user-change', value: LayoutItem[]): void;
  (e: 'select-widget', value: string): void;
  (e: 'stop'): void;
  (e: 'up'): void;
  (e: 'down'): void;
  (e: 'update:isSupportEnabled', value: boolean): void;
  (e: 'update:maxPressureSupport', value: number): void;
  (e: 'update:minPressureSupport', value: number): void;
  (e: 'update:maxPressure', value: number): void;
  (e: 'update:maxForce', value: number): void;
  (e: 'update:toleranceValue', value: number): void;
  (e: 'update:upperLimitPressure', value: number): void;
  (e: 'update:upperLimitForce', value: number): void;
  (e: 'update:lowerLimitPressure', value: number): void;
  (e: 'update:lowerLimitForce', value: number): void;
  (e: 'update:isHydraulic', value: boolean): void;
  (e: 'update:alarmTime', value: Date | string | number): void;
  (e: 'update:alarmEnabled', value: boolean): void;
  (e: 'update:alarmSoundEnabled', value: boolean): void;
  (e: 'update:timerTime', value: Date | string | number): void;
  (e: 'update:timerEnabled', value: boolean): void;
  (e: 'update:timerSoundEnabled', value: boolean): void;
}>();

const runtimeLayout = ref<LayoutItem[]>([]);

const localLayout = computed({
  get: () => (props.editable ? props.layout : runtimeLayout.value),
  set: value => {
    if (props.editable) emit('update:layout', value);
    else runtimeLayout.value = value.map(item => ({ ...item }));
  }
});

const airBlockState = computed(() => ({
  networkPressure: props.state.networkPressure ?? null,
  pistonPressure: props.state.pistonPressure ?? null,
  rodPressure: props.state.rodPressure ?? null,
  calculatedPressure: props.state.calculatedPressure ?? null,
  setPressure: props.state.setPressure ?? null
}));

const controlBlockState = computed(() => ({
  isOnline: props.state.isOnline,
  hydraulicPressure: props.state.hydraulicPressure ?? null,
  pressureChangeSpeed: props.state.pressureChangeSpeed ?? null
}));

const settingsBlockState = computed(() => ({
  maxPressure: props.state.maxPressure,
  maxForce: props.state.maxForce
}));

const GRID_GAP_X = MANUAL_MODE_GRID.gapX;
const GRID_GAP_Y = MANUAL_MODE_GRID.gapY;
const ROW_HEIGHT = MANUAL_MODE_GRID.rowHeight;
const widgets = MANUAL_MODE_WIDGETS;
const colNum = MANUAL_MODE_GRID.colNum;
const gridWidthPx =
  MANUAL_MODE_GRID.colNum * (MANUAL_MODE_GRID.baseColWidth + GRID_GAP_X) -
  GRID_GAP_X;
const gridStyle = {
  width: `${gridWidthPx}px`
};

const gridRoot = ref<HTMLElement | null>(null);
const widgetElements = new Map<string, HTMLElement>();
let grid: GridStack | null = null;
let isSyncingGrid = false;
let pendingProgrammaticLayout: string | null = null;
let lastUserLayoutSerialized: string | null = null;

const getMeasuredWidgetHeight = (
  element: HTMLElement,
  borderBoxHeight?: number
) =>
  Math.max(
    borderBoxHeight ?? 0,
    element.getBoundingClientRect().height,
    element.offsetHeight,
    element.scrollHeight
  );

const widgetResizeObserver = new ResizeObserver(entries => {
  for (const entry of entries) {
    const element = entry.target as HTMLElement;
    const id = element.dataset.widgetId;
    if (!id) continue;

    const borderBoxHeight = Array.isArray(entry.borderBoxSize)
      ? entry.borderBoxSize[0]?.blockSize
      : entry.borderBoxSize?.blockSize;

    syncItemHeight(id, getMeasuredWidgetHeight(element, borderBoxHeight));
  }
});

const dropdownKey = ref(0);

const availableWidgets = computed(() => {
  const usedIds = new Set(localLayout.value.map(item => item.i));
  return widgets.filter(widget => !usedIds.has(widget.id));
});

const dropdownOptions = computed(() => [
  'Добавить блок',
  ...availableWidgets.value.map(widget => widget.label)
]);

const getWidgetMeta = getManualModeWidgetMeta;
const getWidgetTitle = (id: string) =>
  props.blockTitles?.[id]?.trim() || getWidgetMeta(id)?.label;

const cloneLayout = (items: LayoutItem[]) =>
  items.map(item => ({
    x: item.x,
    y: item.y,
    w: item.w,
    h: item.h,
    i: item.i
  }));

const serializeLayout = (items: LayoutItem[]) =>
  JSON.stringify(
    normalizeLayout(cloneLayout(items)).map(item => ({
      i: item.i,
      x: item.x,
      y: item.y,
      w: item.w,
      h: item.h
    }))
  );

const createDefaultLayout = (
  ids: string[],
  { preserveHeights = false }: { preserveHeights?: boolean } = {}
) => {
  const activeIds = new Set(ids);
  const currentItems = new Map(props.layout.map(item => [item.i, item]));
  const defaultLayout: LayoutItem[] = [];

  let x = 0;

  DEFAULT_WIDGET_COLUMNS.forEach(column => {
    let y = 0;

    column.forEach(id => {
      if (!activeIds.has(id)) return;

      const meta = getWidgetMeta(id);
      if (!meta) return;

      const currentItem = currentItems.get(id);
      const height = preserveHeights
        ? Math.max(currentItem?.h ?? 0, meta.minH)
        : meta.minH;

      defaultLayout.push({
        i: id,
        x,
        y,
        w: meta.cols,
        h: height
      });

      y += height;
    });

    const columnWidth = column.reduce(
      (maxWidth, id) => Math.max(maxWidth, getWidgetMeta(id)?.cols ?? 0),
      0
    );

    x += columnWidth;
  });

  ids.forEach(id => {
    if (DEFAULT_WIDGET_ORDER.includes(id as WidgetId)) return;

    const meta = getWidgetMeta(id);
    if (!meta) return;

    defaultLayout.push({
      i: id,
      x: 0,
      y: 0,
      w: meta.cols,
      h: preserveHeights
        ? Math.max(currentItems.get(id)?.h ?? 0, meta.minH)
        : meta.minH
    });
  });

  return normalizeLayout(defaultLayout);
};

const defaultLayoutIds = computed(() => widgets.map(widget => widget.id));
const defaultLayout = computed(() =>
  createDefaultLayout(defaultLayoutIds.value, { preserveHeights: true })
);

const isDefaultLayoutChanged = computed(() => {
  return (
    serializeLayout(localLayout.value) !== serializeLayout(defaultLayout.value)
  );
});

const emitUserLayout = (nextLayout: LayoutItem[]) => {
  const clonedLayout = cloneLayout(nextLayout);
  lastUserLayoutSerialized = serializeLayout(clonedLayout);
  emit('update:layout', clonedLayout);
  emit('layout-user-change', clonedLayout);
};

const emitLayoutIfChanged = (nextLayout: LayoutItem[]) => {
  const prevSerialized = serializeLayout(props.layout);
  const nextSerialized = serializeLayout(nextLayout);

  if (prevSerialized !== nextSerialized) {
    pendingProgrammaticLayout = nextSerialized;
    emit('update:layout', cloneLayout(nextLayout));
  }
};

const findFreePosition = (
  placedItems: LayoutItem[],
  cols: number,
  h: number
): { x: number; y: number } => {
  let y = 0;
  const maxOccupiedRow = placedItems.reduce(
    (max, item) => Math.max(max, item.y + item.h),
    0
  );

  while (y <= maxOccupiedRow + h) {
    for (let x = 0; x <= colNum - cols; x++) {
      const hasCollision = placedItems.some(
        item =>
          !(
            item.x + item.w <= x ||
            x + cols <= item.x ||
            item.y + item.h <= y ||
            y + h <= item.y
          )
      );

      if (!hasCollision) return { x, y };
    }

    y++;
  }

  return { x: 0, y: maxOccupiedRow + 1 };
};

const hasCollision = (a: LayoutItem, b: LayoutItem) =>
  !(
    a.x + a.w <= b.x ||
    b.x + b.w <= a.x ||
    a.y + a.h <= b.y ||
    b.y + b.h <= a.y
  );

const normalizeLayout = (items: LayoutItem[]) => {
  const shouldRebuild = items.some(item => {
    const meta = getWidgetMeta(item.i);
    return (
      !meta ||
      item.w <= 0 ||
      item.h <= 0 ||
      item.x < 0 ||
      item.y < 0 ||
      item.w !== meta.cols
    );
  });

  const normalizedSeed = items
    .map(item => {
      const meta = getWidgetMeta(item.i);
      if (!meta) return null;

      return {
        ...item,
        w: meta.cols,
        h: Math.max(item.h || 0, meta.minH),
        x:
          item.x + meta.cols > colNum ? Math.max(0, colNum - meta.cols) : item.x
      } as LayoutItem;
    })
    .filter((item): item is LayoutItem => Boolean(item));

  const placedItems: LayoutItem[] = [];

  normalizedSeed
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .forEach(item => {
      const normalizedItem: LayoutItem = { ...item };

      if (
        shouldRebuild ||
        placedItems.some(other => hasCollision(normalizedItem, other))
      ) {
        const pos = findFreePosition(
          placedItems,
          normalizedItem.w,
          normalizedItem.h
        );
        normalizedItem.x = pos.x;
        normalizedItem.y = pos.y;
      } else if (normalizedItem.x + normalizedItem.w > colNum) {
        normalizedItem.x = Math.max(0, colNum - normalizedItem.w);
      }

      placedItems.push(normalizedItem);
    });

  return placedItems;
};

const getFiniteNumber = (value: unknown, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const getGridNodeId = (node: GridStackNode) => {
  const id =
    node.id ?? node.el?.getAttribute('gs-id') ?? node.el?.dataset.widgetId;

  return id === undefined || id === null ? null : String(id);
};

const getGridItemElement = (id: string): GridItemHTMLElement | null => {
  if (!gridRoot.value) return null;

  const elements = Array.from(
    gridRoot.value.querySelectorAll<HTMLElement>('.grid-stack-item')
  );

  return (
    (elements.find(
      element =>
        element.getAttribute('gs-id') === id || element.dataset.widgetId === id
    ) as GridItemHTMLElement | undefined) ?? null
  );
};

const toGridStackWidget = (item: LayoutItem): GridStackWidget => {
  const meta = getWidgetMeta(item.i);
  const width = meta?.cols ?? item.w;

  return {
    id: item.i,
    x: item.x,
    y: item.y,
    w: width,
    h: item.h,
    minW: width,
    maxW: width,
    minH: meta?.minH ?? 1,
    noMove: !props.editable,
    noResize: true
  };
};

const gridNodeToLayoutItem = (node: GridStackNode): LayoutItem | null => {
  const id = getGridNodeId(node);
  if (!id) return null;

  const meta = getWidgetMeta(id);
  if (!meta) return null;

  return {
    i: id,
    x: getFiniteNumber(node.x, 0),
    y: getFiniteNumber(node.y, 0),
    w: getFiniteNumber(node.w, meta.cols),
    h: Math.max(getFiniteNumber(node.h, meta.minH), meta.minH)
  };
};

const readLayoutFromGrid = () => {
  if (!grid) return normalizeLayout(cloneLayout(localLayout.value));

  const gridItems = grid.engine.nodes
    .map(gridNodeToLayoutItem)
    .filter((item): item is LayoutItem => Boolean(item));
  const byId = new Map(gridItems.map(item => [item.i, item]));
  const orderedItems: LayoutItem[] = [];
  const usedIds = new Set<string>();

  localLayout.value.forEach(item => {
    const gridItem = byId.get(item.i);
    if (!gridItem) return;

    orderedItems.push(gridItem);
    usedIds.add(item.i);
  });

  gridItems.forEach(item => {
    if (usedIds.has(item.i)) return;
    orderedItems.push(item);
  });

  return normalizeLayout(orderedItems);
};

const syncGridOptions = () => {
  if (!grid) return;

  grid.updateOptions({
    disableDrag: !props.editable,
    disableResize: true,
    float: true
  });
  grid.enableMove(props.editable);
  grid.enableResize(false);
};

const syncGridFromLayout = () => {
  if (!grid || !gridRoot.value) return;

  const nextLayout = normalizeLayout(cloneLayout(localLayout.value));
  const nextIds = new Set(nextLayout.map(item => item.i));

  syncGridOptions();
  isSyncingGrid = true;
  grid.batchUpdate();

  try {
    grid.engine.nodes.slice().forEach(node => {
      const id = getGridNodeId(node);
      if (!id || nextIds.has(id) || !node.el) return;

      grid?.removeWidget(node.el, false, false);
    });

    nextLayout.forEach(item => {
      const element = getGridItemElement(item.i);
      if (!element) return;

      const options = toGridStackWidget(item);

      if (element.gridstackNode?.grid === grid) grid.update(element, options);
      else grid.makeWidget(element, options);

      grid?.movable(element, props.editable);
      grid?.resizable(element, false);
    });
  } finally {
    grid.batchUpdate(false);
    isSyncingGrid = false;
  }
};

const emitGridUserLayout = () => {
  if (!props.editable || !grid || isSyncingGrid || grid.isIgnoreChangeCB()) {
    return;
  }

  const nextLayout = readLayoutFromGrid();
  const serializedLayout = serializeLayout(nextLayout);

  if (
    serializedLayout === serializeLayout(props.layout) ||
    serializedLayout === lastUserLayoutSerialized
  ) {
    return;
  }

  emitUserLayout(nextLayout);
};

const initGrid = async () => {
  await nextTick();

  if (!gridRoot.value || grid) return;

  grid = GridStack.init(
    {
      auto: false,
      cellHeight: ROW_HEIGHT,
      column: colNum,
      disableDrag: !props.editable,
      disableResize: true,
      draggable: {
        cancel:
          '.mm-widget__remove,.mm-widget__action,button,input,textarea,select',
        handle: '.mm-widget__header'
      },
      float: true,
      handle: '.mm-widget__header',
      margin: `${GRID_GAP_Y}px ${GRID_GAP_X}px`
    },
    gridRoot.value
  );

  grid.on('change', emitGridUserLayout);
  grid.on('dragstop', emitGridUserLayout);
  syncGridFromLayout();
};

const syncItemHeight = (id: string, measuredHeight: number) => {
  if (!props.editable) return;

  const meta = getWidgetMeta(id);
  if (!meta) return;

  const nextH = Math.max(
    meta.minH,
    Math.ceil((measuredHeight + GRID_GAP_Y * 2 + 2) / ROW_HEIGHT)
  );
  const target = props.layout.find(item => item.i === id);

  if (!target || target.h === nextH) return;

  const element = getGridItemElement(id);

  if (!grid || !element) {
    emitLayoutIfChanged(
      normalizeLayout(
        props.layout.map(item => (item.i === id ? { ...item, h: nextH } : item))
      )
    );
    return;
  }

  isSyncingGrid = true;

  try {
    grid.update(element, { h: nextH });
  } finally {
    isSyncingGrid = false;
  }

  emitLayoutIfChanged(readLayoutFromGrid());
};

const setWidgetRef = (id: string, el: Element | null) => {
  const prev = widgetElements.get(id);

  if (prev && prev !== el) widgetResizeObserver.unobserve(prev);

  if (el && props.editable) {
    const element = el as HTMLElement;
    widgetElements.set(id, element);
    widgetResizeObserver.observe(element);
    syncItemHeight(id, getMeasuredWidgetHeight(element));
  } else if (prev) {
    widgetResizeObserver.unobserve(prev);
    widgetElements.delete(id);
  }
};

const onDropdownChange = (selectedLabel: string) => {
  if (!props.editable) return;
  if (selectedLabel === 'Добавить блок') return;

  const widget = widgets.find(item => item.label === selectedLabel);
  if (!widget) return;

  const nextLayout = cloneLayout(props.layout);
  const position = findFreePosition(nextLayout, widget.cols, widget.minH);

  emitUserLayout([
    ...nextLayout,
    {
      x: position.x,
      y: position.y,
      w: widget.cols,
      h: widget.minH,
      i: widget.id
    }
  ]);
  dropdownKey.value++;
};

const restoreDefaultLayout = () => {
  if (!props.editable) return;
  emitUserLayout(defaultLayout.value);
};

const removeWidget = (id: string) => {
  if (!props.editable) return;
  emitUserLayout(localLayout.value.filter(item => item.i !== id));
};

onMounted(initGrid);

watch(
  [() => props.layout, () => props.editable],
  async ([layout, editable]) => {
    if (!editable) runtimeLayout.value = cloneLayout(layout);

    await nextTick();
    syncGridFromLayout();
  },
  { deep: true, immediate: true }
);

watch(
  () => props.layout,
  layout => {
    if (!props.editable) return;

    const serializedLayout = serializeLayout(layout);

    if (serializedLayout === lastUserLayoutSerialized) {
      lastUserLayoutSerialized = null;
    }

    if (pendingProgrammaticLayout) {
      if (serializedLayout === pendingProgrammaticLayout) {
        pendingProgrammaticLayout = null;
      }
      return;
    }

    const normalizedLayout = normalizeLayout(cloneLayout(layout));

    if (serializedLayout !== serializeLayout(normalizedLayout)) {
      emitLayoutIfChanged(normalizedLayout);
    }
  },
  { deep: true, immediate: true }
);

const supportEditModal = reactive({
  show: false,
  open: false,
  target: null as SupportEditTarget | null,
  value: 0
});

const startSupportEdit = (target: SupportEditTarget) => {
  supportEditModal.target = target;
  supportEditModal.value =
    target === 'max'
      ? props.state.maxPressureSupport
      : props.state.minPressureSupport;
  supportEditModal.show = true;
  setTimeout(() => {
    supportEditModal.open = true;
  }, 10);
};

const cancelSupportEdit = () => {
  supportEditModal.open = false;
  setTimeout(() => {
    supportEditModal.show = false;
    supportEditModal.target = null;
  }, 300);
};

const confirmSupportEdit = () => {
  if (supportEditModal.target === 'max')
    emit('update:maxPressureSupport', supportEditModal.value);
  else emit('update:minPressureSupport', supportEditModal.value);

  cancelSupportEdit();
};

const settingsEditModal = reactive({
  show: false,
  open: false,
  target: null as SettingsEditTarget | null,
  value: 0
});

const startSettingsEdit = (target: SettingsEditTarget) => {
  settingsEditModal.target = target;

  settingsEditModal.value =
    target === 'pressure' ? props.state.maxPressure : props.state.maxForce;

  settingsEditModal.show = true;
  setTimeout(() => {
    settingsEditModal.open = true;
  }, 10);
};

const cancelSettingsEdit = () => {
  settingsEditModal.open = false;
  setTimeout(() => {
    settingsEditModal.show = false;
    settingsEditModal.target = null;
  }, 300);
};

const confirmSettingsEdit = () => {
  if (settingsEditModal.target === 'pressure')
    emit('update:maxPressure', settingsEditModal.value);
  else if (settingsEditModal.target === 'force')
    emit('update:maxForce', settingsEditModal.value);

  cancelSettingsEdit();
};

const currentTime = ref(new Date());
const currentTimeInterval = window.setInterval(() => {
  currentTime.value = new Date();
}, 1000);

const normalizeTime = (value: Date | string | number): Date | null => {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const normalizedDate = new Date(value);
  return Number.isNaN(normalizedDate.getTime()) ? null : normalizedDate;
};

const alarmTimeDate = computed(() => normalizeTime(props.state.alarmTime));
const timerTimeDate = computed(() => normalizeTime(props.state.timerTime));

const currentMinuteKey = computed(
  () =>
    `${currentTime.value.getFullYear()}-${currentTime.value.getMonth()}-${currentTime.value.getDate()}-${currentTime.value.getHours()}-${currentTime.value.getMinutes()}`
);

const lastAlarmTriggeredKey = ref<string | null>(null);

const isAlarmTriggered = computed(() => {
  if (!props.state.alarmEnabled || !alarmTimeDate.value) return false;

  return (
    currentTime.value.getHours() === alarmTimeDate.value.getHours() &&
    currentTime.value.getMinutes() === alarmTimeDate.value.getMinutes() &&
    lastAlarmTriggeredKey.value !== currentMinuteKey.value
  );
});

watch(
  [() => props.state.alarmEnabled, currentMinuteKey],
  ([enabled, minuteKey]) => {
    if (!enabled) {
      lastAlarmTriggeredKey.value = null;
      return;
    }

    if (lastAlarmTriggeredKey.value !== minuteKey) return;
  }
);

watch(isAlarmTriggered, triggered => {
  if (triggered) lastAlarmTriggeredKey.value = currentMinuteKey.value;
});

const timerDurationMs = computed(() => {
  if (!timerTimeDate.value) return 0;

  const timerDate = timerTimeDate.value;

  return (
    ((timerDate.getHours() * 60 + timerDate.getMinutes()) * 60 +
      timerDate.getSeconds()) *
      1000 +
    timerDate.getMilliseconds()
  );
});

const isTimerPickerOpen = ref(false);
const timerStartedAt = ref<number | null>(
  props.state.timerEnabled ? currentTime.value.getTime() : null
);

watch(
  () => props.state.timerEnabled,
  enabled => {
    if (enabled) {
      timerStartedAt.value = currentTime.value.getTime();
      return;
    }

    timerStartedAt.value = null;
    emit('update:timerTime', new Date(new Date().setHours(0, 0, 0, 0)));
    isTimerPickerOpen.value = false;
  }
);

watch(timerDurationMs, () => {
  if (props.state.timerEnabled)
    timerStartedAt.value = currentTime.value.getTime();
});

const handleTimerTimeChange = (value: Date | string | number) => {
  emit('update:timerTime', value);
  timerStartedAt.value = currentTime.value.getTime();
  isTimerPickerOpen.value = false;
};

const timerRemainingMs = computed(() => {
  if (!props.state.timerEnabled || timerStartedAt.value === null)
    return timerDurationMs.value;

  return Math.max(
    timerDurationMs.value -
      (currentTime.value.getTime() - timerStartedAt.value),
    0
  );
});

const formatDuration = (durationMs: number) => {
  const totalSeconds = Math.ceil(durationMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map(value => String(value).padStart(2, '0'))
    .join(':');
};

const formattedTimerCountdown = computed(() =>
  formatDuration(timerRemainingMs.value)
);

const isTimerTriggered = computed(() => {
  if (!props.state.timerEnabled || timerStartedAt.value === null) return false;

  return timerDurationMs.value > 0 && timerRemainingMs.value === 0;
});

const alarmAudio = new Audio(alarmClockSound);
alarmAudio.loop = true;

const timerAudio = new Audio(timerSound);
timerAudio.loop = true;

const stopAudio = (audio: HTMLAudioElement) => {
  audio.pause();
  audio.currentTime = 0;
};

const playAudio = async (audio: HTMLAudioElement, label: string) => {
  audio.currentTime = 0;

  try {
    await audio.play();
  } catch (error) {
    console.error(`${label} playback failed`, error);
  }
};

watch(
  [isAlarmTriggered, () => props.state.alarmSoundEnabled],
  async ([triggered, soundEnabled]) => {
    if (!triggered || !soundEnabled) {
      stopAudio(alarmAudio);
      return;
    }

    await playAudio(alarmAudio, 'Alarm audio');
  }
);

watch(
  [isTimerTriggered, () => props.state.timerSoundEnabled],
  async ([triggered, soundEnabled]) => {
    if (!triggered || !soundEnabled) {
      stopAudio(timerAudio);
      return;
    }

    await playAudio(timerAudio, 'Timer audio');
  }
);

onBeforeUnmount(() => {
  widgetResizeObserver.disconnect();
  window.clearInterval(currentTimeInterval);
  stopAudio(alarmAudio);
  stopAudio(timerAudio);
});
</script>

<style scoped>
.mm-dashboard {
  --mm-toolbar-control-height: 40px;
  --mm-grid-offset-x: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mm-dashboard__tool {
  display: flex;
  gap: 12px;
  align-items: stretch;
  flex-wrap: wrap;
}

.mm-dashboard__reset {
  flex: 0 0 auto;
}

.mm-dashboard__reset :deep(button.button-yui-kit),
.mm-dashboard__reset :deep(button.button-yui-kit.medium) {
  height: var(--mm-toolbar-control-height) !important;
  min-height: var(--mm-toolbar-control-height) !important;
  padding: 0 12px !important;
}

.mm-dashboard__dropdown {
  --width: 280px;
  width: 280px;
}

.mm-dashboard__dropdown :deep(.select-list-yui-kit__current) {
  height: var(--mm-toolbar-control-height);
  min-height: var(--mm-toolbar-control-height);
}

.mm-dashboard__dropdown :deep(.select-list-yui-kit__list) {
  max-height: 280px;
  overflow-y: auto;
}

.mm-dashboard__empty {
  padding: 24px;
  text-align: center;
  color: #94a3b8;
  font-size: 13px;
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
}

.mm-dashboard__grid-wrap {
  min-height: 120px;
}

.mm-dashboard__grid {
  min-height: 120px;
  margin-left: calc(var(--mm-grid-offset-x) * -1);
}

.mm-dashboard__grid :deep(.grid-stack-item) {
  overflow: hidden;
}

.mm-dashboard__grid :deep(.grid-stack-item-content) {
  overflow: visible;
}

.mm-dashboard__grid :deep(.grid-stack-placeholder > .placeholder-content) {
  background-color: rgba(37, 99, 235, 0.08);
  border: 1px dashed #2563eb;
}

.mm-dashboard__grid :deep(.ui-draggable-dragging),
.mm-dashboard__grid :deep(.ui-draggable-dragging *),
.mm-dashboard__grid :deep(.ui-draggable-dragging .mm-widget),
.mm-dashboard__grid :deep(.ui-draggable-dragging .mm-widget *) {
  -webkit-user-select: none;
  user-select: none;
}

.mm-widget {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  border: 1px solid #cfd8e3;
  background: linear-gradient(180deg, #ffffff, #f8fafc);
}

.mm-widget__header {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 34px;
  padding: 6px 10px;
  background: #ecf0f5;
  border-bottom: 1px solid #dbe4f0;
}

.mm-widget__header--alarm {
  animation: mm-alarm-blink 1s steps(1, end) infinite;
}

.mm-widget__drag,
.mm-widget__action,
.mm-widget__remove {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  color: #64748b;
  background: transparent;
  border: none;
}

.mm-widget__remove {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition:
    opacity 0.15s ease,
    visibility 0.15s ease;
}

.mm-widget:hover .mm-widget__remove,
.mm-widget:focus-within .mm-widget__remove {
  opacity: 1;
  visibility: visible;
}

.mm-widget:hover .mm-widget__remove,
.mm-widget:focus-within .mm-widget__remove {
  pointer-events: auto;
}

.mm-dashboard--editable .mm-widget__header {
  cursor: grab;
}

.mm-dashboard--editable .mm-widget,
.mm-dashboard--editable .mm-widget *,
.mm-dashboard--editable :deep(.grid-stack-item),
.mm-dashboard--editable :deep(.grid-stack-item *) {
  -webkit-user-select: none;
  user-select: none;
}

.mm-dashboard--editable .mm-widget__header:active {
  cursor: grabbing;
}

.mm-widget__drag {
  cursor: grab;
}

.mm-widget__drag:active {
  cursor: grabbing;
}

.mm-widget__action {
  cursor: pointer;
}

.mm-widget__action:hover {
  color: #2563eb;
}

.mm-widget__remove {
  cursor: pointer;
  margin-left: -4px;
}

.mm-widget__remove:hover {
  color: #dc2626;
}

.mm-widget__header--alarm .mm-widget__drag,
.mm-widget__header--alarm .mm-widget__action,
.mm-widget__header--alarm .mm-widget__remove,
.mm-widget__header--alarm .mm-widget__title {
  color: inherit;
}

.mm-widget__title {
  flex: 1;
  min-width: 0;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.2;
}

.mm-widget__body {
  background: #fff;
}

.mm-dashboard:not(.mm-dashboard--editable) .mm-widget__body,
.mm-dashboard:not(.mm-dashboard--editable) .mm-widget__body .mm-cell,
.mm-dashboard:not(.mm-dashboard--editable) .mm-widget__body .mm-subheader-label,
.mm-dashboard:not(.mm-dashboard--editable) .mm-widget__body .mm-big-title,
.mm-dashboard:not(.mm-dashboard--editable) .mm-widget__body .mm-big-value,
.mm-dashboard:not(.mm-dashboard--editable) .mm-widget__body .mm-network-status,
.mm-dashboard:not(.mm-dashboard--editable)
  .mm-widget__body
  .mm-manometer__value,
.mm-dashboard:not(.mm-dashboard--editable) .mm-widget__body .mm-speed__value,
.mm-dashboard:not(.mm-dashboard--editable) .mm-widget__body .mm-speed__unit,
.mm-dashboard:not(.mm-dashboard--editable) .mm-widget__body .mm-pressure-link,
.mm-dashboard:not(.mm-dashboard--editable) .mm-widget__body .mm-timer-display {
  -webkit-user-select: text;
  user-select: text;
}

.mm-grid {
  display: grid;
}

.mm-grid--2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.mm-grid--4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.span2 {
  grid-column: span 2;
}

.span4 {
  grid-column: 1 / -1;
}

.mm-cell {
  padding: 6px 8px;
  font-size: 12px;
  color: #1e293b;
  border-right: 1px solid #dbe4f0;
  border-bottom: 1px solid #dbe4f0;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  line-height: 1.35;
  gap: 6px;
  background: #fff;
  min-width: 0;
}

.mm-cell--divided {
  border-right: 1px solid #dbe4f0;
}

.mm-grid--2 > .mm-cell:nth-child(2n),
.mm-grid--4 > .mm-cell:nth-child(4n) {
  border-right: none;
}

.span2,
.span4,
.mm-cell--header,
.mm-cell--subheader,
.mm-cell--section-header,
.mm-cell--block-header,
.mm-cell--switch,
.mm-cell--manometer,
.mm-cell--speed,
.mm-cell--alarm-action {
  border-right: none;
}

.mm-cell--header,
.mm-cell--subheader,
.mm-cell--section-header,
.mm-cell--block-header {
  background: #ecf0f5;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.2;
  justify-content: center;
  text-align: center;
  padding: 6px 10px;
}

.mm-cell--switch {
  padding: 0;
  align-items: stretch;
}

.mm-cell--editable {
  padding: 0;
}

.mm-pressure-link {
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  width: 100%;
  height: 100%;
  min-height: 100%;
  padding: 12px 4px;
  border: none;
  box-sizing: border-box;
  background: transparent;
  font-family: inherit;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.2;
  color: var(--link-color, var(--primary-color, #2563eb)) !important;
  cursor: pointer;
  text-align: center;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.mm-cell--big {
  flex-direction: column;
  gap: 6px;
  min-height: 98px;
}

.mm-big-title {
  font-size: 12px;
  font-weight: 600;
  color: #475569;
}

.mm-big-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--primary-color, #2563eb);
}

.mm-cell--table-header {
  background: #f8fafc;
  font-weight: 600;
  color: #475569;
}

.mm-cell--table-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--primary-color, #2563eb);
}

.mm-cell--link {
  padding: 10px;
}

.mm-cell--realtime {
  font-size: 24px;
  font-weight: 700;
  color: var(--primary-color, #2563eb);
  padding: 12px 8px;
}

.mm-cell--indicator {
  display: inline-flex;
  gap: 10px;
  justify-content: center;
  align-items: center;
  flex-wrap: nowrap;
}

.mm-network-status {
  flex: 0 0 auto;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.1;
  text-align: left;
  white-space: nowrap;
}

.mm-network-status--online {
  color: #16a34a;
}

.mm-lamp {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #d1d5db;
  flex-shrink: 0;
}

.mm-lamp--on {
  background: #22c55e;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.2);
}

.mm-cell--manometer {
  min-height: 70px;
  padding: 8px 10px;
}

.mm-cell--pressure-divider {
  border-right: 1px solid #dbe4f0;
  box-shadow: inset -1px 0 0 #dbe4f0;
}

.mm-cell--support-divider {
  border-right: 1px solid #dbe4f0;
  box-shadow: inset -1px 0 0 #dbe4f0;
}

.mm-manometer {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.mm-manometer__value {
  font-size: 24px;
  font-weight: 700;
  color: var(--primary-color, #2563eb);
}

.mm-cell--speed {
  min-height: 50px;
  flex-direction: column;
  gap: 4px;
}

.mm-speed__value {
  font-size: 24px;
  font-weight: 700;
  line-height: 1;
  color: var(--primary-color, #2563eb);
}

.mm-speed__unit {
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--primary-color, #2563eb);
}

.mm-cell--alarm-action {
  background: #ef4444;
  color: #fff;
  font-size: 15px;
  min-height: 60px;
  cursor: pointer;
  transition: background 0.2s;
}

.mm-cell--alarm-action:hover {
  background: #dc2626;
}

.mm-cell--alarm-action:active {
  background: #b91c1c;
}

.mm-alarm-sound-btn {
  padding: 0;
}

.mm-alarm-sound-icon {
  font-size: 18px;
  line-height: 1;
}

.mm-timer-display {
  width: 100%;
  border: none;
  background: transparent;
  font: inherit;
  font-size: 20px;
  font-weight: 700;
  color: var(--primary-color, #2563eb);
  cursor: pointer;
}

.mm-timer-display:disabled {
  cursor: default;
  opacity: 0.6;
}

@keyframes mm-alarm-blink {
  0%,
  50% {
    background: #fb923c;
    color: #fff;
  }
  51%,
  100% {
    background: #ecf0f5;
    color: #1f2937;
  }
}

.mm-cell--time-picker {
  padding: 8px;
}

.mm-cell--alarm-toggle {
  gap: 10px;
}

.mm-time-picker {
  width: 100%;
}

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
  margin-top: 4px;
}

@media (max-width: 1050px) {
  .mm-dashboard__tool {
    align-items: stretch;
  }

  .mm-dashboard__reset,
  .mm-dashboard__dropdown {
    width: 100%;
    --width: 100%;
  }
}
</style>
