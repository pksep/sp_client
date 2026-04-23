<template>
  <div class="mm-dashboard" data-testid="ManualModeBlockDashboard">
    <div class="mm-dashboard__tool">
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
      Нет активных блоков. Добавьте их через выпадающий список.
    </div>

    <div
      v-if="localLayout.length > 0"
      class="mm-dashboard__grid-wrap"
      :style="gridStyle"
    >
      <GridLayout
        v-model:layout="localLayout"
        class="mm-dashboard__grid"
        :col-num="colNum"
        :is-bounded="true"
        :is-draggable="true"
        :is-resizable="false"
        :margin="[GRID_GAP_X, GRID_GAP_Y]"
        :prevent-collision="true"
        :restore-on-drag="true"
        :row-height="ROW_HEIGHT"
        :style="gridStyle"
        :use-css-transforms="true"
        :vertical-compact="true"
        @layout-updated="handleLayoutUpdated"
      >
        <GridItem
          v-for="item in localLayout"
          :key="item.i"
          drag-allow-from=".mm-widget__header"
          drag-ignore-from=".mm-widget__remove,.mm-widget__action"
          :h="item.h"
          :i="item.i"
          :min-h="getWidgetMeta(item.i)?.minH ?? 2"
          :min-w="getWidgetMeta(item.i)?.cols ?? 17"
          :w="item.w"
          :x="item.x"
          :y="item.y"
        >
          <div
            :ref="el => setWidgetRef(item.i, el)"
            class="mm-widget"
            :data-widget-id="item.i"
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
                {{ getWidgetMeta(item.i)?.label }}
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
              <div class="mm-widget__drag">
                <YIcon height="18" name="move" width="18" />
              </div>
              <button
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

                  <div class="mm-cell mm-cell--subheader mm-cell--divided">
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
                  <div class="mm-cell mm-cell--editable mm-cell--divided">
                    <button
                      class="mm-pressure-link link"
                      type="button"
                      @click="startSupportEdit('max')"
                    >
                      {{ state.maxPressureSupport }} бар
                    </button>
                  </div>
                  <div class="mm-cell mm-cell--editable">
                    <button
                      class="mm-pressure-link link"
                      type="button"
                      @click="startSupportEdit('min')"
                    >
                      {{ state.minPressureSupport }} бар
                    </button>
                  </div>
                </div>
              </template>

              <template v-else-if="item.i === 'air'">
                <div class="mm-grid mm-grid--2">
                  <div class="mm-cell mm-cell--big span2">
                    <div class="mm-big-title">Значение давления в сети</div>
                    <div class="mm-big-value">
                      {{ state.networkPressure ?? '—' }}
                    </div>
                  </div>
                  <div class="mm-cell mm-cell--subheader span2">
                    Давление воздуха в рег.клапане
                  </div>
                  <div class="mm-cell mm-cell--table-header mm-cell--divided">
                    факт. давление в поршн.полости
                  </div>
                  <div class="mm-cell mm-cell--table-header">
                    факт. давление в штоковой полости
                  </div>
                  <div class="mm-cell mm-cell--table-value mm-cell--divided">
                    {{ state.pistonPressure ?? '—' }} бар
                  </div>
                  <div class="mm-cell mm-cell--table-value">
                    {{ state.rodPressure ?? '—' }} бар
                  </div>
                  <div class="mm-cell mm-cell--table-header mm-cell--divided">
                    расчетное значение
                  </div>
                  <div class="mm-cell mm-cell--table-header">
                    установленное значение
                  </div>
                  <div class="mm-cell mm-cell--table-value mm-cell--divided">
                    {{ state.calculatedPressure ?? '—' }} бар
                  </div>
                  <div class="mm-cell mm-cell--table-value">
                    {{ state.setPressure ?? '—' }} бар
                  </div>
                  <div class="mm-cell mm-cell--link span2">
                    <YButton size="small" type="ghost">
                      Меню быстрой настройки работы возд.кл.
                    </YButton>
                  </div>
                </div>
              </template>

              <template v-else-if="item.i === 'settings'">
                <div class="mm-grid mm-grid--2">
                  <div class="mm-cell mm-cell--subheader mm-cell--divided">
                    Значение максимального давления
                  </div>
                  <div class="mm-cell mm-cell--subheader">
                    Значение максимального усилия в тоннах
                  </div>
                  <div class="mm-cell mm-cell--editable mm-cell--divided">
                    <button
                      class="mm-pressure-link link"
                      type="button"
                      @click="startSettingsEdit('pressure')"
                    >
                      {{ state.maxPressure }} бар
                    </button>
                  </div>
                  <div class="mm-cell mm-cell--editable">
                    <button
                      class="mm-pressure-link link"
                      type="button"
                      @click="startSettingsEdit('force')"
                    >
                      {{ state.maxForce }} т
                    </button>
                  </div>

                  <div class="mm-cell mm-cell--subheader mm-cell--divided">
                    Выставление погрешности в процентах
                  </div>
                  <div class="mm-cell mm-cell--subheader">
                    Значение погрешности
                  </div>
                  <div class="mm-cell mm-cell--editable mm-cell--divided">
                    <button
                      class="mm-pressure-link link"
                      type="button"
                      @click="startSettingsEdit('tolerance')"
                    >
                      {{ state.toleranceValue }} %
                    </button>
                  </div>
                  <div class="mm-cell mm-cell--editable">
                    <button
                      class="mm-pressure-link link"
                      type="button"
                      @click="startSettingsEdit('toleranceValue')"
                    >
                      {{ state.toleranceValue }} %
                    </button>
                  </div>

                  <div class="mm-cell mm-cell--subheader mm-cell--divided">
                    Верхний предел макс. давления
                  </div>
                  <div class="mm-cell mm-cell--subheader">
                    Верхний предел макс. усилия
                  </div>
                  <div class="mm-cell mm-cell--editable mm-cell--divided">
                    <button
                      class="mm-pressure-link link"
                      type="button"
                      @click="startSettingsEdit('upperPressure')"
                    >
                      {{ state.upperLimitPressure }} бар
                    </button>
                  </div>
                  <div class="mm-cell mm-cell--editable">
                    <button
                      class="mm-pressure-link link"
                      type="button"
                      @click="startSettingsEdit('upperForce')"
                    >
                      {{ state.upperLimitForce }} т
                    </button>
                  </div>

                  <div class="mm-cell mm-cell--subheader mm-cell--divided">
                    Нижний предел макс. давления
                  </div>
                  <div class="mm-cell mm-cell--subheader">
                    Нижний предел макс. усилия
                  </div>
                  <div class="mm-cell mm-cell--editable mm-cell--divided">
                    <button
                      class="mm-pressure-link link"
                      type="button"
                      @click="startSettingsEdit('lowerPressure')"
                    >
                      {{ state.lowerLimitPressure }} бар
                    </button>
                  </div>
                  <div class="mm-cell mm-cell--editable">
                    <button
                      class="mm-pressure-link link"
                      type="button"
                      @click="startSettingsEdit('lowerForce')"
                    >
                      {{ state.lowerLimitForce }} т
                    </button>
                  </div>
                </div>
              </template>

              <template v-else-if="item.i === 'control'">
                <div class="mm-grid mm-grid--2">
                  <div class="mm-cell mm-cell--subheader span2">
                    Реальное время
                  </div>
                  <div class="mm-cell mm-cell--realtime span2">
                    {{ formattedCurrentTime }}
                  </div>

                  <div class="mm-cell mm-cell--indicator mm-cell--divided">
                    <span
                      class="mm-lamp"
                      :class="state.isOnline ? 'mm-lamp--on' : ''"
                    ></span>
                    <span
                      :class="[
                        'mm-network-status',
                        { 'mm-network-status--online': state.isOnline }
                      ]"
                    >
                      {{ state.isOnline ? 'В сети' : 'Не в сети' }}
                    </span>
                  </div>
                  <div class="mm-cell">
                    <YButton
                      size="small"
                      type="secondary"
                      @click="emit('toggleOnline')"
                    >
                      {{
                        state.isOnline ? 'Отключить сеть' : 'Подключить сеть'
                      }}
                    </YButton>
                  </div>

                  <div class="mm-cell mm-cell--manometer span2">
                    {{ state.hydraulicPressure ?? '—' }} бар
                  </div>

                  <div class="mm-cell mm-cell--speed span2">
                    <span class="mm-speed__value">{{
                      state.pressureChangeSpeed ?? '—'
                    }}</span>
                    <span class="mm-speed__unit">бар/сек.</span>
                  </div>

                  <div
                    class="mm-cell mm-cell--alarm-action span2"
                    @click="emit('stop')"
                  >
                    <strong>АВАРИЯ</strong>
                  </div>
                </div>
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
                    <YButton size="small" type="secondary" @click="emit('up')">
                      <YIcon height="14" name="arrow-up" width="14" />
                      Вверх
                    </YButton>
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
                    <YButton size="small" type="secondary" @click="emit('up')">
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
                    <YButton size="small" type="secondary" @click="emit('up')">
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
                    <YTimePicker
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
                    <YTimePicker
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
        </GridItem>
      </GridLayout>
    </div>
  </div>

  <ModalRight
    v-if="supportEditModal.show"
    class="operations-modal"
    :open="supportEditModal.open"
    @unmount-close="cancelSupportEdit"
  >
    <template #title>Редактирование параметра</template>

    <template #default>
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

      <div class="operations-modal__field">
        <div class="operations-modal__label">Описание</div>
        <p class="operations-modal__hint">
          {{
            supportEditModal.target === 'max'
              ? 'Значение давления, при котором система подкачки выключается'
              : 'Значение давления, при котором система подкачки включается'
          }}
        </p>
      </div>
    </template>

    <template #bottom>
      <div class="operations-modal__buttons">
        <YButton type="outline" @click="cancelSupportEdit">Отменить</YButton>
        <YButton @click="confirmSupportEdit">Сохранить</YButton>
      </div>
    </template>
  </ModalRight>

  <ModalRight
    v-if="settingsEditModal.show"
    class="operations-modal"
    :open="settingsEditModal.open"
    @unmount-close="cancelSettingsEdit"
  >
    <template #title>Редактирование параметра</template>

    <template #default>
      <div class="operations-modal__field">
        <div class="operations-modal__label">
          {{
            settingsEditModal.target === 'pressure'
              ? 'Значение максимального давления'
              : settingsEditModal.target === 'force'
                ? 'Значение максимального усилия в тоннах'
                : settingsEditModal.target === 'tolerance'
                  ? 'Погрешность'
                  : settingsEditModal.target === 'toleranceValue'
                    ? 'Значение погрешности, %'
                    : settingsEditModal.target === 'upperPressure'
                      ? 'Верхний предел макс. давления'
                      : settingsEditModal.target === 'upperForce'
                        ? 'Верхний предел макс. усилия'
                        : settingsEditModal.target === 'lowerPressure'
                          ? 'Нижний предел макс. давления'
                          : 'Нижний предел макс. усилия'
          }}
        </div>
        <YInputNumber
          v-model="settingsEditModal.value"
          class="minor table-input operations-modal__value-input"
          size="small"
          :min="0"
        />
      </div>
    </template>

    <template #bottom>
      <div class="operations-modal__buttons">
        <YButton type="outline" @click="cancelSettingsEdit">Отменить</YButton>
        <YButton @click="confirmSettingsEdit">Сохранить</YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue';
import { GridLayout, GridItem } from 'grid-layout-plus';
import {
  Button as YButton,
  Icon as YIcon,
  InputNumber as YInputNumber,
  TimePicker as YTimePicker,
  Tooltip as YTooltip
} from '@pksep/yui';
import alarmClockSound from '@/assets/audio/alarm-clock.ogg';
import timerSound from '@/assets/audio/timer.ogg';
import ModalRight from '@/UI/ModalRight.vue';
import OnOffSwitch from '@/UI/OnOffSwitch/OnOffSwitch.vue';

interface LayoutItem {
  x: number;
  y: number;
  w: number;
  h: number;
  i: string;
}

type SupportEditTarget = 'max' | 'min';

type SettingsEditTarget =
  | 'pressure'
  | 'force'
  | 'tolerance'
  | 'toleranceValue'
  | 'upperPressure'
  | 'upperForce'
  | 'lowerPressure'
  | 'lowerForce';

type WidgetId =
  | 'support'
  | 'air'
  | 'settings'
  | 'control'
  | 'hydraulic'
  | 'bath'
  | 'rod'
  | 'alarm'
  | 'timer';

const props = defineProps<{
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
}>();

const emit = defineEmits<{
  (e: 'update:layout', value: LayoutItem[]): void;
  (e: 'stop'): void;
  (e: 'up'): void;
  (e: 'down'): void;
  (e: 'toggleOnline'): void;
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

const localLayout = computed({
  get: () => props.layout,
  set: value => emit('update:layout', value)
});

const GRID_GAP_X = 8;
const GRID_GAP_Y = 2;
const BASE_COL_WIDTH = 10;
const ROW_HEIGHT = 10;
const NARROW_WIDGET_COLS = 17;
const WIDE_WIDGET_COLS = 28;
const FIXED_COL_NUM = 62;

const widgets: Array<{
  id: WidgetId;
  label: string;
  width: number;
  cols: number;
  minH: number;
}> = [
  {
    id: 'support',
    label: 'Режим Поддержания Давления',
    width: 300,
    cols: NARROW_WIDGET_COLS,
    minH: 6
  },
  {
    id: 'air',
    label: 'Давление Воздуха',
    width: 500,
    cols: WIDE_WIDGET_COLS,
    minH: 8
  },
  {
    id: 'settings',
    label: 'Выставление Максимального Давления',
    width: 300,
    cols: NARROW_WIDGET_COLS,
    minH: 11
  },
  {
    id: 'control',
    label: 'Пульт Управления',
    width: 500,
    cols: WIDE_WIDGET_COLS,
    minH: 11
  },
  {
    id: 'hydraulic',
    label: 'Гидравлическая Станция',
    width: 300,
    cols: NARROW_WIDGET_COLS,
    minH: 4
  },
  {
    id: 'bath',
    label: 'Управление Ванной',
    width: 300,
    cols: NARROW_WIDGET_COLS,
    minH: 3
  },
  {
    id: 'rod',
    label: 'Управление Штоком',
    width: 300,
    cols: NARROW_WIDGET_COLS,
    minH: 3
  },
  {
    id: 'alarm',
    label: 'Будильник',
    width: 300,
    cols: NARROW_WIDGET_COLS,
    minH: 4
  },
  {
    id: 'timer',
    label: 'Таймер',
    width: 300,
    cols: NARROW_WIDGET_COLS,
    minH: 4
  }
];

const DEFAULT_WIDGET_COLUMNS: WidgetId[][] = [
  ['support', 'settings'],
  ['air', 'control'],
  ['hydraulic', 'bath', 'rod', 'alarm', 'timer']
];

const DEFAULT_WIDGET_ORDER = DEFAULT_WIDGET_COLUMNS.flat();

const colNum = FIXED_COL_NUM;
const gridWidthPx = FIXED_COL_NUM * (BASE_COL_WIDTH + GRID_GAP_X) - GRID_GAP_X;
const gridStyle = {
  width: `${gridWidthPx}px`
};

const widgetElements = new Map<string, HTMLElement>();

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

const getWidgetMeta = (id: string) => widgets.find(widget => widget.id === id);

const cloneLayout = (items: LayoutItem[]) => items.map(item => ({ ...item }));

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

const pendingProgrammaticLayout = ref<string | null>(null);

const emitProgrammaticLayout = (nextLayout: LayoutItem[]) => {
  const clonedLayout = cloneLayout(nextLayout);
  pendingProgrammaticLayout.value = serializeLayout(clonedLayout);
  emit('update:layout', clonedLayout);
};

const emitLayoutIfChanged = (nextLayout: LayoutItem[]) => {
  const prevSerialized = JSON.stringify(props.layout);
  const nextSerialized = JSON.stringify(nextLayout);

  if (prevSerialized !== nextSerialized) emit('update:layout', nextLayout);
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

const hasAnyCollision = (items: LayoutItem[]) =>
  items.some((item, index) =>
    items.slice(index + 1).some(other => hasCollision(item, other))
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

  const mustRebuild = shouldRebuild || hasAnyCollision(normalizedSeed);

  const placedItems: LayoutItem[] = [];

  normalizedSeed
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .forEach(item => {
      const normalizedItem: LayoutItem = { ...item };

      if (mustRebuild) {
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

const syncItemHeight = (id: string, measuredHeight: number) => {
  const meta = getWidgetMeta(id);
  if (!meta) return;

  const nextH = Math.max(
    meta.minH,
    Math.ceil((measuredHeight + GRID_GAP_Y + 2) / (ROW_HEIGHT + GRID_GAP_Y))
  );
  const target = props.layout.find(item => item.i === id);

  if (!target || target.h === nextH) return;

  emitLayoutIfChanged(
    normalizeLayout(
      props.layout.map(item => (item.i === id ? { ...item, h: nextH } : item))
    )
  );
};

const setWidgetRef = (id: string, el: Element | null) => {
  const prev = widgetElements.get(id);

  if (prev && prev !== el) widgetResizeObserver.unobserve(prev);

  if (el) {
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
  if (selectedLabel === 'Добавить блок') return;

  const widget = widgets.find(item => item.label === selectedLabel);
  if (!widget) return;

  const nextLayout = cloneLayout(props.layout);
  const position = findFreePosition(nextLayout, widget.cols, widget.minH);

  emitProgrammaticLayout([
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
  emitProgrammaticLayout(defaultLayout.value);
};

const handleLayoutUpdated = (layout: LayoutItem[]) => {
  if (pendingProgrammaticLayout.value) return;
  emitLayoutIfChanged(cloneLayout(layout));
};

const removeWidget = (id: string) => {
  emitProgrammaticLayout(localLayout.value.filter(item => item.i !== id));
};

watch(
  () => props.layout,
  layout => {
    const serializedLayout = serializeLayout(layout);

    if (pendingProgrammaticLayout.value) {
      if (serializedLayout === pendingProgrammaticLayout.value) {
        pendingProgrammaticLayout.value = null;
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

  if (target === 'pressure') settingsEditModal.value = props.state.maxPressure;
  else if (target === 'force') settingsEditModal.value = props.state.maxForce;
  else if (target === 'tolerance')
    settingsEditModal.value = props.state.toleranceValue;
  else if (target === 'toleranceValue')
    settingsEditModal.value = props.state.toleranceValue;
  else if (target === 'upperPressure')
    settingsEditModal.value = props.state.upperLimitPressure;
  else if (target === 'upperForce')
    settingsEditModal.value = props.state.upperLimitForce;
  else if (target === 'lowerPressure')
    settingsEditModal.value = props.state.lowerLimitPressure;
  else settingsEditModal.value = props.state.lowerLimitForce;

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
  else if (
    settingsEditModal.target === 'tolerance' ||
    settingsEditModal.target === 'toleranceValue'
  )
    emit('update:toleranceValue', settingsEditModal.value);
  else if (settingsEditModal.target === 'upperPressure')
    emit('update:upperLimitPressure', settingsEditModal.value);
  else if (settingsEditModal.target === 'upperForce')
    emit('update:upperLimitForce', settingsEditModal.value);
  else if (settingsEditModal.target === 'lowerPressure')
    emit('update:lowerLimitPressure', settingsEditModal.value);
  else if (settingsEditModal.target === 'lowerForce')
    emit('update:lowerLimitForce', settingsEditModal.value);

  cancelSettingsEdit();
};

const currentTime = ref(new Date());
const currentTimeInterval = window.setInterval(() => {
  currentTime.value = new Date();
}, 1000);

const formattedCurrentTime = computed(() =>
  currentTime.value.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
);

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

.mm-dashboard__grid :deep(.vgl-layout) {
  min-height: 120px;
}

.mm-dashboard__grid :deep(.vgl-item) {
  overflow: hidden;
}

.mm-dashboard__grid :deep(.vgl-item--dragging),
.mm-dashboard__grid :deep(.vgl-item--dragging *),
.mm-dashboard__grid :deep(.vgl-item--dragging .mm-widget),
.mm-dashboard__grid :deep(.vgl-item--dragging .mm-widget *) {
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

.mm-widget__drag,
.mm-widget__remove {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition:
    opacity 0.15s ease,
    visibility 0.15s ease;
}

.mm-widget:hover .mm-widget__drag,
.mm-widget:hover .mm-widget__remove,
.mm-widget:focus-within .mm-widget__drag,
.mm-widget:focus-within .mm-widget__remove {
  opacity: 1;
  visibility: visible;
}

.mm-widget:hover .mm-widget__drag,
.mm-widget:focus-within .mm-widget__drag,
.mm-widget:hover .mm-widget__remove,
.mm-widget:focus-within .mm-widget__remove {
  pointer-events: auto;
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
  padding: 12px 0;
}

.mm-pressure-link {
  padding: 0;
  border: none;
  background: transparent;
  font-size: 18px;
  font-weight: 700;
  color: var(--primary-color, #2563eb);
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
  width: 587px;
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

.operations-modal__hint {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-neutral-color, #64748b);
}

.operations-modal__value-input {
  width: 100%;
}

.operations-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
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
