<template>
  <section
    class="mm-custom-controls"
    data-manual-control-zone="true"
    :class="{
      'mm-custom-controls--editable': editable,
      'mm-custom-controls--empty': editable && controls.length === 0
    }"
  >
    <draggable
      v-if="editable"
      class="mm-custom-controls__grid mm-grid mm-grid--2"
      data-manual-control-zone="true"
      item-key="id"
      :group="controlDragGroup"
      :model-value="controls"
      :style="editableGridStyles"
      @change="handleDragChange"
      @update:model-value="updateControls"
    >
      <template #item="{ element: control }">
        <div
          class="mm-custom-controls__item"
          data-manual-control-zone="true"
          :class="{
            'mm-custom-controls__item--active': selectedControlId === control.id
          }"
          @click.stop="selectControl(control.id)"
        >
          <div
            v-if="control.type === 'heading'"
            class="mm-cell mm-cell--subheader mm-custom-controls__heading-cell"
            data-manual-control-zone="true"
            :class="getCellClasses(control, 'single')"
            :style="getCellStyles(control, 'single')"
          >
            <span class="mm-custom-controls__heading">
              {{ control.label }}
            </span>
          </div>

          <template v-else-if="isValueControl(control)">
            <div
              class="mm-cell mm-cell--editable mm-custom-controls__value-cell"
              data-manual-control-zone="true"
              :class="getCellClasses(control, 'value')"
              :style="getCellStyles(control, 'value')"
            >
              <button
                v-if="control.type === 'numberInput'"
                class="mm-pressure-link"
                data-manual-control-zone="true"
                type="button"
                :disabled="isPending(control.id)"
                @click.stop="editControlValue(control)"
              >
                {{ getValueControlText(control) }}
              </button>
              <span v-else class="mm-pressure-value mm-pressure-value--watch">
                {{ getValueControlText(control) }}
              </span>
            </div>
          </template>

          <div
            v-else-if="control.type === 'booleanIndicator'"
            class="mm-cell mm-custom-controls__boolean-cell"
            data-manual-control-zone="true"
            :class="getCellClasses(control, 'single')"
            :style="getCellStyles(control, 'single')"
          >
            <span
              class="mm-boolean-indicator"
              :class="{
                'mm-boolean-indicator--on': getBooleanIndicatorValue(control),
                'mm-boolean-indicator--off': getBooleanIndicatorValue(control) === false
              }"
            >
              <span class="mm-boolean-indicator__dot" />
              <span
                v-if="getBooleanIndicatorText(control)"
                class="mm-boolean-indicator__text"
              >
                {{ getBooleanIndicatorText(control) }}
              </span>
            </span>
          </div>

          <div
            v-else-if="control.type === 'toggle'"
            class="mm-cell mm-cell--switch mm-custom-controls__switch-cell"
            data-manual-control-zone="true"
            :class="getCellClasses(control, 'single')"
            :style="getCellStyles(control, 'single')"
          >
            <OnOffSwitch
              :model-value="getToggleControlValue(control)"
              @update:model-value="value => switchControl(control, value)"
            />
          </div>

          <div
            v-else-if="control.type === 'button'"
            class="mm-cell mm-cell--editable mm-custom-controls__button-cell"
            data-manual-control-zone="true"
            :class="getCellClasses(control, 'single')"
            :style="getCellStyles(control, 'single')"
          >
            <YButton
              class="mm-custom-controls__button"
              data-manual-control-zone="true"
              size="small"
              type="secondary"
              :aria-busy="isPending(control.id)"
              :class="{
                'mm-custom-controls__button--pending': isPending(control.id)
              }"
              :style="getButtonStyles(control)"
              @click.stop="pressControl(control)"
            >
              {{ getButtonText(control) }}
            </YButton>
          </div>
        </div>
      </template>

      <template #footer>
        <div
          class="mm-custom-controls__empty"
          data-manual-control-zone="true"
          :style="dropZoneStyles"
        >
          Перетащите элемент сюда
        </div>
      </template>
    </draggable>

    <div
      v-else
      class="mm-custom-controls__grid mm-grid mm-grid--2"
      data-manual-control-zone="true"
    >
      <template v-for="control in controls" :key="control.id">
        <div
          v-if="control.type === 'heading'"
          class="mm-cell mm-cell--subheader mm-custom-controls__heading-cell"
          data-manual-control-zone="true"
          :class="getCellClasses(control, 'single')"
          :style="getCellStyles(control, 'single')"
        >
          <span class="mm-custom-controls__heading">
            {{ control.label }}
          </span>
        </div>

        <template v-else-if="isValueControl(control)">
          <div
            class="mm-cell mm-cell--editable mm-custom-controls__value-cell"
            data-manual-control-zone="true"
            :class="getCellClasses(control, 'value')"
            :style="getCellStyles(control, 'value')"
          >
            <button
              v-if="control.type === 'numberInput'"
              class="mm-pressure-link"
              data-manual-control-zone="true"
              type="button"
              :disabled="isPending(control.id)"
              @click.stop="editControlValue(control)"
            >
              {{ getValueControlText(control) }}
            </button>
            <span
              v-else-if="staleReading(control)"
              class="mm-pressure-value mm-pressure-value--watch mm-pressure-value--stale"
              :title="`Последнее показание получено в ${staleReading(control)?.received}`"
            >
              {{ getValueControlText(control) }}
              <small>Нет обновления</small>
            </span>
            <span v-else class="mm-pressure-value mm-pressure-value--watch">
              {{ getValueControlText(control) }}
            </span>
          </div>
        </template>

        <div
          v-else-if="control.type === 'booleanIndicator'"
          class="mm-cell mm-custom-controls__boolean-cell"
          data-manual-control-zone="true"
          :class="getCellClasses(control, 'single')"
          :style="getCellStyles(control, 'single')"
        >
          <span
            class="mm-boolean-indicator"
            :class="{
              'mm-boolean-indicator--on': getBooleanIndicatorValue(control),
              'mm-boolean-indicator--off': getBooleanIndicatorValue(control) === false
            }"
          >
            <span class="mm-boolean-indicator__dot" />
            <span
              v-if="getBooleanIndicatorText(control)"
              class="mm-boolean-indicator__text"
            >
              {{ getBooleanIndicatorText(control) }}
            </span>
          </span>
        </div>

        <div
          v-else-if="control.type === 'toggle'"
          class="mm-cell mm-cell--switch mm-custom-controls__switch-cell"
          data-manual-control-zone="true"
          :class="getCellClasses(control, 'single')"
          :style="getCellStyles(control, 'single')"
        >
          <OnOffSwitch
            :disable-on="isPending(control.id)"
            :model-value="getToggleControlValue(control)"
            @update:model-value="value => switchControl(control, value)"
          />
        </div>

        <div
          v-else-if="control.type === 'button'"
          class="mm-cell mm-cell--editable mm-custom-controls__button-cell"
          data-manual-control-zone="true"
          :class="getCellClasses(control, 'single')"
          :style="getCellStyles(control, 'single')"
        >
          <YButton
            class="mm-custom-controls__button"
            data-manual-control-zone="true"
            size="small"
            type="secondary"
            :aria-busy="isPending(control.id)"
            :class="{
              'mm-custom-controls__button--pending': isPending(control.id)
            }"
            :style="getButtonStyles(control)"
            @click.stop="pressControl(control)"
          >
            {{ getButtonText(control) }}
          </YButton>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, type CSSProperties } from 'vue';
import draggable from 'vuedraggable';
import { Button as YButton } from '@pksep/yui';
import OnOffSwitch from '@/UI/OnOffSwitch/OnOffSwitch.vue';
import type {
  ManualModeBooleanIndicatorControl,
  ManualModeButtonControl,
  ManualModeControl,
  ManualModeNumberInputControl,
  ManualModeToggleControl,
  ManualModeWatchValueControl
} from '@/api/manual-mode-blocks';

const CONTROL_DRAG_GROUP_NAME = 'manual-mode-controls';

type ValueControl = ManualModeNumberInputControl | ManualModeWatchValueControl;
type CellKind = 'value' | 'single';

interface ControlCellLayout {
  valueRow?: number;
  singleRow?: number;
  colStart: 1 | 2;
  span: 1 | 2;
}

const props = withDefaults(
  defineProps<{
    controls: ManualModeControl[];
    editable?: boolean;
    selectedControlId?: string | null;
    numberValues?: Record<number, number>;
    systemNumberValues?: Record<string, number>;
    systemWatchValues?: Record<string, number | string | null | undefined>;
    systemButtonLabels?: Record<string, string>;
    systemValueUnits?: Record<string, string>;
    variableUnits?: Record<number, string>;
    systemToggleValues?: Record<string, boolean>;
    watchValues?: Record<number, number | null>;
    lastWatchValues?: Record<number, { value: number; received: string }>;
    toggleValues?: Record<string, boolean>;
    controlStyleMap?: Record<number, string>;
    pendingControlIds?: string[];
  }>(),
  {
    editable: false,
    selectedControlId: null,
    numberValues: () => ({}),
    systemNumberValues: () => ({}),
    systemWatchValues: () => ({}),
    systemButtonLabels: () => ({}),
    systemValueUnits: () => ({}),
    variableUnits: () => ({}),
    systemToggleValues: () => ({}),
    watchValues: () => ({}),
    lastWatchValues: () => ({}),
    toggleValues: () => ({}),
    controlStyleMap: () => ({}),
    pendingControlIds: () => []
  }
);

const emit = defineEmits<{
  (e: 'update:controls', value: ManualModeControl[]): void;
  (e: 'select-control', value: string): void;
  (e: 'delete-control', value: string): void;
  (
    e: 'edit-value',
    value: {
      control: ValueControl;
    }
  ): void;
  (e: 'press', value: ManualModeButtonControl): void;
  (
    e: 'switch',
    value: { control: ManualModeToggleControl; enabled: boolean }
  ): void;
}>();

const controlDragGroup = {
  name: CONTROL_DRAG_GROUP_NAME,
  pull: true,
  put: true
};

const cloneControl = (control: ManualModeControl): ManualModeControl => ({
  ...control,
  ...('variableIds' in control
    ? { variableIds: [...(control.variableIds ?? [])] }
    : {})
});

const isValueControl = (control: ManualModeControl): control is ValueControl =>
  control.type === 'numberInput' || control.type === 'watchValue';

const controlCellLayouts = computed(() => {
  const layouts = new Map<string, ControlCellLayout>();
  let row = 1;
  let singleCol: 1 | 2 = 1;
  let index = 0;

  const getExplicitSpan = (control: ManualModeControl): 1 | 2 | undefined =>
    control.span === 1 || control.span === 2 ? control.span : undefined;

  const flushSingleRow = () => {
    if (singleCol === 2) {
      row += 1;
      singleCol = 1;
    }
  };

  const placeValueRow = (items: ValueControl[], span: 1 | 2) => {
    flushSingleRow();

    items.forEach((item, itemIndex) => {
      layouts.set(item.id, {
        valueRow: row,
        colStart: span === 2 ? 1 : ((itemIndex + 1) as 1 | 2),
        span
      });
    });

    row += 1;
  };

  const placeSingle = (control: ManualModeControl, span: 1 | 2) => {
    if (span === 2) {
      flushSingleRow();
      layouts.set(control.id, {
        singleRow: row,
        colStart: 1,
        span: 2
      });
      row += 1;
      return;
    }

    layouts.set(control.id, {
      singleRow: row,
      colStart: singleCol,
      span: 1
    });

    if (singleCol === 1) {
      singleCol = 2;
    } else {
      row += 1;
      singleCol = 1;
    }
  };

  const takeContiguous = (
    startIndex: number,
    predicate: (control: ManualModeControl) => boolean
  ) => {
    const group: ManualModeControl[] = [];
    let cursor = startIndex;

    while (
      cursor < props.controls.length &&
      predicate(props.controls[cursor])
    ) {
      group.push(props.controls[cursor]);
      cursor += 1;
    }

    return group;
  };

  while (index < props.controls.length) {
    const control = props.controls[index];

    if (isValueControl(control)) {
      flushSingleRow();
      const valueControls = takeContiguous(
        index,
        isValueControl
      ) as ValueControl[];

      let offset = 0;

      while (offset < valueControls.length) {
        const item = valueControls[offset];
        const explicitSpan = getExplicitSpan(item);

        if (explicitSpan === 2) {
          placeValueRow([item], 2);
          offset += 1;
          continue;
        }

        const next = valueControls[offset + 1];
        const nextExplicitSpan = next ? getExplicitSpan(next) : undefined;

        if (next && nextExplicitSpan !== 2) {
          placeValueRow([item, next], 1);
          offset += 2;
          continue;
        }

        placeValueRow([item], explicitSpan === 1 ? 1 : 2);
        offset += 1;
      }

      index += valueControls.length;
      continue;
    }

    if (control.type === 'button') {
      const buttonControls = takeContiguous(
        index,
        item => item.type === 'button'
      );

      let offset = 0;

      while (offset < buttonControls.length) {
        const item = buttonControls[offset];
        const explicitSpan = getExplicitSpan(item);

        if (explicitSpan === 2) {
          placeSingle(item, 2);
          offset += 1;
          continue;
        }

        const next = buttonControls[offset + 1];
        const nextExplicitSpan = next ? getExplicitSpan(next) : undefined;

        if (next && nextExplicitSpan !== 2) {
          placeSingle(item, 1);
          placeSingle(next, 1);
          offset += 2;
          continue;
        }

        placeSingle(item, explicitSpan === 1 ? 1 : 2);
        offset += 1;
      }

      index += buttonControls.length;
      continue;
    }

    placeSingle(control, getExplicitSpan(control) ?? 2);
    index += 1;
  }

  return layouts;
});

const occupiedGridRows = computed(() => {
  let maxRow = 0;

  controlCellLayouts.value.forEach(layout => {
    maxRow = Math.max(maxRow, layout.valueRow ?? 0, layout.singleRow ?? 0);
  });

  return maxRow;
});

const editableGridStyles = computed<CSSProperties>(() => {
  const rowCount = occupiedGridRows.value;

  return {
    gridTemplateRows:
      rowCount > 0
        ? `repeat(${rowCount}, auto) minmax(42px, 1fr)`
        : 'minmax(42px, 1fr)'
  };
});

const dropZoneStyles = computed<CSSProperties>(() => ({
  gridRow: String(occupiedGridRows.value + 1)
}));

const updateControls = (controls: ManualModeControl[]) => {
  emit('update:controls', controls.map(cloneControl));
};

const handleDragChange = (event: {
  added?: { element?: ManualModeControl };
  moved?: { element?: ManualModeControl };
}) => {
  const controlId = event.added?.element?.id ?? event.moved?.element?.id;
  if (controlId) emit('select-control', controlId);
};

const selectControl = (controlId: string) => {
  emit('select-control', controlId);
};

const editControlValue = (control: ValueControl) => {
  selectControl(control.id);
  if (props.editable && control.type !== 'numberInput') return;

  emit('edit-value', { control });
};

const pressControl = (control: ManualModeButtonControl) => {
  if (props.editable) {
    selectControl(control.id);
    return;
  }

  emit('press', control);
};

const switchControl = (control: ManualModeToggleControl, enabled: boolean) => {
  if (props.editable) {
    selectControl(control.id);
    return;
  }

  emit('switch', { control, enabled });
};

const formatControlValue = (value: number | string | null | undefined) => {
  if (typeof value === 'string') return value;

  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return '—';
  }

  return Number(value).toLocaleString('ru-RU', {
    maximumFractionDigits: 3
  });
};

const getNumberControlValue = (control: ManualModeNumberInputControl) =>
  control.systemBinding &&
  props.systemNumberValues[control.systemBinding] !== undefined
    ? props.systemNumberValues[control.systemBinding]
    : control.variableId !== undefined &&
        props.numberValues[control.variableId] !== undefined
      ? props.numberValues[control.variableId]
      : control.defaultValue;

function staleReading(control: ManualModeWatchValueControl): { value: number; received: string } | undefined {
  const id = control.variableId;
  if (props.editable || control.systemBinding || id === undefined || props.watchValues[id] != null)
    return undefined;

  return props.lastWatchValues[id];
}

const getWatchControlValue = (control: ManualModeWatchValueControl): number | string | null | undefined =>
  control.systemBinding &&
  props.systemWatchValues[control.systemBinding] !== undefined
    ? props.systemWatchValues[control.systemBinding]
    : control.variableId !== undefined &&
        props.watchValues[control.variableId] !== undefined
      ? props.watchValues[control.variableId]
      : props.editable ? control.defaultValue : staleReading(control)?.value ?? null;

const getBooleanIndicatorValue = (
  control: ManualModeBooleanIndicatorControl
): boolean | null => {
  const value = control.variableId === undefined ? null : props.watchValues[control.variableId];

  if (typeof value === 'number' && Number.isFinite(value)) return value !== 0;

  return props.editable ? control.defaultValue === true : null;
};

const getBooleanIndicatorText = (control: ManualModeBooleanIndicatorControl) =>
  control.text?.trim() || '';

const getValueUnit = (control: ValueControl) =>
  control.systemBinding
    ? props.systemValueUnits[control.systemBinding] ?? ''
    : control.showUnit === true && control.variableId !== undefined
      ? props.variableUnits[control.variableId] ?? ''
      : '';

const getValueControlText = (control: ValueControl) => {
  const valueText =
    control.type === 'numberInput'
      ? formatControlValue(getNumberControlValue(control))
      : formatControlValue(getWatchControlValue(control));
  const unit = getValueUnit(control);

  return unit && valueText !== '—' ? `${valueText} ${unit}` : valueText;
};

const getButtonText = (control: ManualModeButtonControl) =>
  control.systemBinding
    ? props.systemButtonLabels[control.systemBinding] ?? control.label
    : control.label;

const getButtonStyle = (control: ManualModeButtonControl): CSSProperties => ({
  ...(control.color ? { backgroundColor: control.color } : {}),
  ...(control.textColor ? { color: control.textColor } : {})
});

const parseControlStyleCss = (css: string): CSSProperties =>
  css
    .split(';')
    .map(declaration => declaration.trim())
    .filter(Boolean)
    .reduce<CSSProperties>((style, declaration) => {
      const separatorIndex = declaration.indexOf(':');
      if (separatorIndex <= 0) return style;

      const property = declaration.slice(0, separatorIndex).trim();
      const value = declaration.slice(separatorIndex + 1).trim();
      if (!property || !value) return style;

      return {
        ...style,
        [property]: value
      };
    }, {});

const getControlPresetStyle = (control: ManualModeControl): CSSProperties => {
  const css = control.styleId ? props.controlStyleMap[control.styleId] : '';
  if (!css) return {};

  const style = parseControlStyleCss(css);
  const color = (style as Record<string, string>).color;

  if (isValueControl(control) && color) {
    return {
      ...style,
      '--primary-color': color,
      '--link-color': color
    } as CSSProperties;
  }

  return style;
};

const getButtonStyles = (control: ManualModeButtonControl) => [
  getButtonStyle(control),
  getControlPresetStyle(control)
];

const getToggleControlValue = (control: ManualModeToggleControl) =>
  control.systemBinding &&
  props.systemToggleValues[control.systemBinding] !== undefined
    ? props.systemToggleValues[control.systemBinding]
    : props.toggleValues[control.id] !== undefined
      ? props.toggleValues[control.id]
      : control.defaultValue === true;

const isPending = (controlId: string) =>
  props.pendingControlIds.includes(controlId);

const getCellLayout = (control: ManualModeControl) =>
  controlCellLayouts.value.get(control.id) ?? {
    singleRow: 1,
    colStart: 1,
    span: 2
  };

const getCellStyle = (
  control: ManualModeControl,
  kind: CellKind
): CSSProperties => {
  const layout = getCellLayout(control);
  const gridRow = kind === 'value' ? layout.valueRow : layout.singleRow;

  return {
    gridColumn: `${layout.colStart} / span ${layout.span}`,
    gridRow: String(gridRow ?? 'auto')
  };
};

const getCellStyles = (control: ManualModeControl, kind: CellKind) => [
  getCellStyle(control, kind),
  getControlPresetStyle(control)
];

const getCellClasses = (control: ManualModeControl, kind: CellKind) => {
  const layout = getCellLayout(control);

  return {
    span2: layout.span === 2,
    'mm-custom-controls__cell--active': props.selectedControlId === control.id,
    'mm-custom-controls__cell--value': kind === 'value'
  };
};
</script>

<style src="./blocks/mm-blocks.css"></style>

<style scoped>
.mm-custom-controls {
  flex: 0 0 auto;
  position: relative;
  background: #fff;
}

.mm-custom-controls--editable {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.mm-custom-controls__grid {
  flex: 1 1 auto;
  min-height: 42px;
  align-content: start;
}

.mm-custom-controls--empty .mm-custom-controls__grid {
  min-height: 100%;
}

.mm-custom-controls__item {
  display: contents;
}

.mm-custom-controls__cell--active {
  background: #eff6ff;
  box-shadow: inset 0 0 0 1px #2563eb;
}

.mm-custom-controls__heading-cell {
  min-height: 34px;
  justify-content: center;
}

.mm-custom-controls__value-cell {
  min-height: 46px;
}

.mm-custom-controls__switch-cell {
  min-height: 48px;
  padding: 0;
  justify-content: center;
  gap: 10px;
}

.mm-custom-controls__button-cell {
  min-height: 46px;
  padding: 6px 8px;
  gap: 8px;
}

.mm-custom-controls__boolean-cell {
  min-height: 46px;
  padding: 6px 8px;
}

.mm-custom-controls__button {
  width: 100%;
  min-width: 96px;
}

.mm-custom-controls__button--pending {
  box-shadow: inset 0 0 0 2px rgba(37, 99, 235, 0.45);
}

:deep(button.mm-custom-controls__button.button-yui-kit) {
  width: 100%;
  justify-content: center;
  text-align: center;
}

:deep(button.mm-custom-controls__button.button-yui-kit > span) {
  width: 100%;
  display: flex;
  justify-content: center;
  text-align: center;
}

.mm-custom-controls__heading {
  width: 100%;
  min-width: 0;
  color: inherit;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.25;
  overflow-wrap: anywhere;
  text-wrap: balance;
  white-space: normal;
}

.mm-custom-controls--editable .mm-custom-controls__item,
.mm-custom-controls--editable .mm-cell {
  cursor: grab;
}

.mm-custom-controls--editable .mm-custom-controls__item:active,
.mm-custom-controls--editable .mm-cell:active {
  cursor: grabbing;
}

.mm-pressure-link:disabled {
  cursor: default;
  opacity: 0.6;
}

.mm-pressure-value {
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  width: 100%;
  min-height: 100%;
  padding: 12px 4px;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.2;
  color: var(--primary-color, #2563eb);
}

.mm-pressure-value--watch {
  color: #2563eb;
  font-variant-numeric: tabular-nums;
  text-decoration: none;
}

.mm-pressure-value--stale {
  flex-direction: column;
  padding-block: 3px;
  color: #92400e;
  background: #fffbeb;
}

.mm-pressure-value--stale small {
  font-size: 12px;
  font-weight: 600;
  text-align: center;
}

.mm-boolean-indicator {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
  gap: 8px;
  min-width: 0;
  color: #475569;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.2;
}

.mm-boolean-indicator__dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  flex: 0 0 auto;
  background: #94a3b8;
}

.mm-boolean-indicator--off .mm-boolean-indicator__dot {
  background: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.16);
}

.mm-boolean-indicator--on .mm-boolean-indicator__dot {
  background: #22c55e;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.18);
}

.mm-boolean-indicator__text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mm-custom-controls__empty {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  min-height: 42px;
  padding: 14px 10px;
  border: 1px dashed #cbd5e1;
  color: #94a3b8;
  font-size: 12px;
  text-align: center;
  background: #fff;
}

.mm-custom-controls--empty .mm-custom-controls__empty {
  min-height: 100%;
}
</style>
