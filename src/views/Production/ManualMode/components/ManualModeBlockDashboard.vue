<template>
  <div
    class="mm-dashboard"
    data-testid="ManualModeBlockDashboard"
    :class="{
      'mm-dashboard--editable': editable,
      'mm-dashboard--canvas': showCanvasBackground
    }"
  >
    <div
      v-if="editable || showConfigurationSelector"
      class="mm-dashboard__tool"
    >
      <div v-if="editable" class="mm-dashboard__tool-group">
        <YDropdown
          :key="dropdownKey"
          class="mm-dashboard__dropdown"
          :default-option="addBlockOption.value"
          :options="dropdownOptions"
          @change="onDropdownChange"
        />
        <YButton
          class="mm-dashboard__create"
          size="small"
          @click="createCustomBlock"
        >
          <template #left-icon>
            <YIcon height="16" name="plus16" width="16" />
          </template>
          Создать блок
        </YButton>
        <YButton
          v-if="saveVisible"
          class="mm-dashboard__save"
          size="small"
          :disabled="saveDisabled"
          @click="emit('save')"
        >
          Сохранить изменения
        </YButton>
      </div>

      <div
        v-if="showConfigurationSelector || configurationCreationVisible"
        class="mm-dashboard__tool-group mm-dashboard__tool-group--configuration"
      >
        <YBaseFilter
          v-if="showConfigurationSelector"
          class="mm-dashboard__configuration-filter"
          data-testid="ManualMode-ConfigurationFilter"
          default-option="Конфигурация не выбрана"
          title="Конфигурация:"
          :model-value="selectedConfigurationId"
          :options="configurationOptions"
          @update:model-value="handleConfigurationChange"
        />
        <YButton
          v-if="editable && configurationCreationVisible"
          class="mm-dashboard__create-configuration"
          size="small"
          @click="emit('create-configuration')"
        >
          <template #left-icon>
            <YIcon height="16" name="plus16" width="16" />
          </template>
          Создать конфигурацию
        </YButton>
      </div>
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
      :style="gridWrapStyle"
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
              :class="{
                'mm-widget--selected': editable && selectedWidgetId === item.i
              }"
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
                  v-if="
                    item.i === 'alarm' && shouldRenderSystemFallback(item.i)
                  "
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
                  v-else-if="
                    item.i === 'timer' && shouldRenderSystemFallback(item.i)
                  "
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
                <button
                  v-if="editable"
                  class="mm-widget__copy"
                  title="Копировать блок"
                  type="button"
                  @click.stop="duplicateWidget(item.i)"
                >
                  <YIcon height="20" name="copy" width="20" />
                </button>
                <button
                  v-if="editable"
                  class="mm-widget__hide"
                  title="Скрыть блок"
                  type="button"
                  @click.stop="hideWidget(item.i)"
                >
                  <YIcon height="20" name="eye-off" width="20" />
                </button>
                <button
                  v-if="editable && !isProtectedSystemWidget(item.i)"
                  class="mm-widget__remove"
                  title="Удалить блок"
                  type="button"
                  @click.stop="requestDeleteWidget(item.i)"
                >
                  <YIcon height="24" name="delete-small" width="24" />
                </button>
                <div v-if="editable" class="mm-widget__drag">
                  <YIcon height="18" name="move" width="18" />
                </div>
              </div>

              <div
                class="mm-widget__body"
                :class="{
                  'mm-widget__body--with-controls': shouldRenderControlRenderer(
                    item.i
                  )
                }"
              >
                <template
                  v-if="
                    item.i === 'support' && shouldRenderSystemFallback(item.i)
                  "
                >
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

                <template
                  v-else-if="
                    item.i === 'air' && shouldRenderSystemFallback(item.i)
                  "
                >
                  <MmAirBlock :state="airBlockState" />
                </template>

                <template
                  v-else-if="
                    item.i === 'settings' && shouldRenderSystemFallback(item.i)
                  "
                >
                  <MmSettingsBlock
                    :state="settingsBlockState"
                    @edit="startSettingsEdit"
                  />
                </template>

                <template
                  v-else-if="
                    item.i === 'control' && shouldRenderSystemFallback(item.i)
                  "
                >
                  <MmControlBlock
                    :state="controlBlockState"
                    @stop="
                      cancelActivation();
                      emit('stop');
                    "
                  />
                </template>

                <template
                  v-else-if="
                    item.i === 'hydraulic' && shouldRenderSystemFallback(item.i)
                  "
                >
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

                <template
                  v-else-if="
                    item.i === 'bath' && shouldRenderSystemFallback(item.i)
                  "
                >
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

                <template
                  v-else-if="
                    item.i === 'rod' && shouldRenderSystemFallback(item.i)
                  "
                >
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

                <template
                  v-else-if="
                    item.i === 'alarm' && shouldRenderSystemFallback(item.i)
                  "
                >
                  <div class="mm-grid mm-grid--4">
                    <div
                      class="mm-cell span2 mm-cell--time-picker mm-cell--divided"
                    >
                      <button
                        class="mm-timer-display"
                        type="button"
                        :disabled="isAlarmTriggered"
                        @click="openAlarmTimePicker"
                      >
                        {{ formattedAlarmTime }}
                      </button>
                      <ManualModeClockTimePicker
                        :ref="setAlarmTimePickerRef"
                        class="mm-time-picker mm-time-picker--programmatic"
                        hide-clear-button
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

                <template
                  v-else-if="
                    item.i === 'timer' && shouldRenderSystemFallback(item.i)
                  "
                >
                  <div class="mm-grid mm-grid--4">
                    <div
                      class="mm-cell span2 mm-cell--time-picker mm-cell--divided"
                    >
                      <button
                        class="mm-timer-display"
                        type="button"
                        :disabled="isTimerTriggered"
                        @click="openTimerTimePicker"
                      >
                        {{ formattedTimerCountdown }}
                      </button>
                      <ManualModeClockTimePicker
                        :ref="setTimerTimePickerRef"
                        class="mm-time-picker mm-time-picker--programmatic"
                        hide-clear-button
                        :model-value="
                          timerTimeDate ||
                          new Date(new Date().setHours(0, 0, 0, 0))
                        "
                        @update:model-value="handleTimerTimeChange"
                      />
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

                <ManualModeControlRenderer
                  v-if="shouldRenderControlRenderer(item.i)"
                  :control-style-map="controlStyleMap"
                  :controls="getBlockControls(item.i)"
                  :editable="editable"
                  :number-values="getRuntimeNumberValues(item.i)"
                  :pending-control-ids="getPendingRuntimeControlIds(item.i)"
                  :selected-control-id="
                    selectedWidgetId === item.i ? selectedControlId : null
                  "
                  :system-button-labels="getRuntimeSystemButtonLabels(item.i)"
                  :system-number-values="getRuntimeSystemNumberValues(item.i)"
                  :system-toggle-values="getRuntimeSystemToggleValues(item.i)"
                  :system-value-units="getRuntimeSystemValueUnits(item.i)"
                  :system-watch-values="getRuntimeSystemWatchValues(item.i)"
                  :toggle-values="getRuntimeToggleValues(item.i)"
                  :variable-units="variableUnits"
                  :watch-values="getRuntimeWatchValues(item.i)"
                  @delete-control="
                    controlId =>
                      emit('delete-control', {
                        widgetId: item.i,
                        controlId
                      })
                  "
                  @edit-value="
                    payload => startControlValueEdit(item.i, payload.control)
                  "
                  @press="control => handleRuntimeButton(item.i, control)"
                  @select-control="
                    controlId => handleControlSelect(item.i, controlId)
                  "
                  @switch="payload => handleRuntimeToggle(item.i, payload)"
                  @update:controls="
                    controls => updateBlockControls(item.i, controls)
                  "
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <ModalConfirm
    v-if="setpointPrompt"
    :open="true"
    data-testid="ManualMode-Setpoints"
    confirm-label="Применить и включить"
    cancel-label="Отмена"
    @unmount-close="resolveSetpoints(false)"
    @unmount-confirm="resolveSetpoints(true)"
  >
    <template #title>{{ setpointPrompt.title }}</template>
    <div
      v-for="field in setpointPrompt.fields"
      :key="field.variableId"
      class="mm-dashboard__setpoint"
    >
      <span>{{ field.label }}</span>
      <strong>{{ field.actual }} → {{ field.value }}</strong>
    </div>
  </ModalConfirm>

  <ModalConfirm
    v-if="pendingDeleteWidgetId"
    cancel-label="Отмена"
    confirm-label="Удалить"
    :open="Boolean(pendingDeleteWidgetId)"
    @unmount-close="closeDeleteConfirm"
    @unmount-confirm="confirmDeleteWidget"
  >
    <template #title>Удалить блок</template>
    Вы уверены, что хотите полностью удалить блок «{{
      pendingDeleteWidgetTitle
    }}»?
  </ModalConfirm>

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
          @keydown.enter="handleNumberInputEnter($event, confirmSupportEdit)"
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
          @keydown.enter="handleNumberInputEnter($event, confirmSettingsEdit)"
        />
      </div>

      <div class="operations-modal__buttons">
        <YButton type="outline" @click="cancelSettingsEdit">Отменить</YButton>
        <YButton @click="confirmSettingsEdit">Сохранить</YButton>
      </div>
    </div>
  </YDialog>

  <YDialog
    v-if="controlValueEditModal.show"
    class="operations-modal"
    width="420px"
    :open="controlValueEditModal.open"
    @close="cancelControlValueEdit"
  >
    <div class="operations-modal__content">
      <h3 class="operations-modal__title">Редактирование параметра</h3>

      <div class="operations-modal__field">
        <div class="operations-modal__label">
          {{ controlValueEditModal.label }}
        </div>
        <YInputNumber
          v-model="controlValueEditModal.value"
          class="minor table-input operations-modal__value-input"
          size="small"
          :max="controlValueEditModal.max"
          :min="controlValueEditModal.min"
          @keydown.enter="
            handleNumberInputEnter($event, confirmControlValueEdit)
          "
        />
      </div>

      <div class="operations-modal__buttons">
        <YButton type="outline" @click="cancelControlValueEdit"
          >Отменить</YButton
        >
        <YButton @click="confirmControlValueEdit">Сохранить</YButton>
      </div>
    </div>
  </YDialog>

  <YDialog
    v-if="timeEditModal.show"
    class="operations-modal"
    width="420px"
    :open="timeEditModal.open"
    @close="cancelTimeEdit"
  >
    <div class="operations-modal__content">
      <h3 class="operations-modal__title">Редактирование времени</h3>

      <div class="operations-modal__field">
        <div class="operations-modal__label">
          {{ timeEditModal.target === 'alarm' ? 'Будильник' : 'Таймер' }}
        </div>
        <ManualModeClockTimePicker
          class="mm-time-picker"
          hide-clear-button
          :disabled="timeEditDisabled"
          :model-value="timeEditModal.value"
          @update:model-value="value => (timeEditModal.value = value)"
        />
      </div>

      <div class="operations-modal__buttons">
        <YButton type="outline" @click="cancelTimeEdit">Отменить</YButton>
        <YButton :disabled="timeEditDisabled" @click="confirmTimeEdit">
          Сохранить
        </YButton>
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
  type ComponentPublicInstance,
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
  BaseFilter as YBaseFilter,
  Button as YButton,
  Dialog as YDialog,
  Icon as YIcon,
  InputNumber as YInputNumber,
  Tooltip as YTooltip,
  type OptionsObject
} from '@pksep/yui';
import alarmClockSound from '@/assets/audio/alarm-clock.ogg';
import timerSound from '@/assets/audio/timer.ogg';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import OnOffSwitch from '@/UI/OnOffSwitch/OnOffSwitch.vue';
import MmAirBlock from './blocks/MmAirBlock.vue';
import MmControlBlock from './blocks/MmControlBlock.vue';
import MmSettingsBlock from './blocks/MmSettingsBlock.vue';
import ManualModeClockTimePicker from './ManualModeClockTimePicker.vue';
import ManualModeControlRenderer from './ManualModeControlRenderer.vue';
import useManualModeBlocksApi from '@/api/manual-mode-blocks';
import useVariablesApi from '@/api/variables';
import { useBackendConnectionStore } from '@/stores/backend-connection';
import {
  confirmManualSetpoints,
  manualSetpoints,
  type SetpointDifference
} from '../manual-setpoints';
import type {
  ManualModeButtonControl,
  ManualModeControl,
  ManualModeControlValuePayload,
  ManualModeNumberInputControl,
  ManualModeToggleControl,
  ManualModeWatchValueControl
} from '@/api/manual-mode-blocks';
import {
  MANUAL_MODE_GRID,
  MANUAL_MODE_WIDGETS,
  createManualModeCustomLayoutId,
  getManualModeLayoutItemMeta,
  normalizeManualModeLayoutItemBounds,
  type ManualModeLayoutItem as LayoutItem
} from '../manual-mode-layout';
import { showMessage } from '@/utils';

type SupportEditTarget = 'max' | 'min';

type SettingsEditTarget = 'pressure' | 'force';

type TimeEditTarget = 'alarm' | 'timer';

type ValueEditControl =
  | ManualModeNumberInputControl
  | ManualModeWatchValueControl;

type ManualModeClockTimePickerExpose = {
  openClockPicker: () => void;
};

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
    showCanvasBackground?: boolean;
    workspaceColumns?: number;
    saveVisible?: boolean;
    saveDisabled?: boolean;
    showConfigurationSelector?: boolean;
    configurationCreationVisible?: boolean;
    configurationOptions?: OptionsObject[];
    selectedConfigurationId?: string;
    blockTitles?: Record<string, string>;
    blockControls?: Record<string, ManualModeControl[]>;
    controlStyleMap?: Record<number, string>;
    variableUnits?: Record<number, string>;
    blockIds?: Record<string, number>;
    hiddenWidgetOptions?: OptionsObject[];
    excludedWidgetIds?: string[];
    selectedWidgetId?: string | null;
    selectedControlId?: string | null;
  }>(),
  {
    editable: true,
    showCanvasBackground: false,
    workspaceColumns: MANUAL_MODE_GRID.colNum,
    saveVisible: false,
    saveDisabled: false,
    showConfigurationSelector: false,
    configurationCreationVisible: false,
    configurationOptions: () => [],
    selectedConfigurationId: '',
    blockTitles: () => ({}),
    blockControls: () => ({}),
    controlStyleMap: () => ({}),
    variableUnits: () => ({}),
    blockIds: () => ({}),
    hiddenWidgetOptions: () => [],
    excludedWidgetIds: () => [],
    selectedWidgetId: null,
    selectedControlId: null
  }
);

const emit = defineEmits<{
  (e: 'update:layout', value: LayoutItem[]): void;
  (e: 'layout-user-change', value: LayoutItem[]): void;
  (e: 'select-widget', value: string): void;
  (e: 'create-custom-block', value: string): void;
  (e: 'restore-hidden-widget', value: string): void;
  (e: 'hide-widget', value: string): void;
  (e: 'duplicate-widget', value: string): void;
  (e: 'delete-widget', value: string): void;
  (
    e: 'update-block-controls',
    value: { widgetId: string; controls: ManualModeControl[] }
  ): void;
  (e: 'select-control', value: { widgetId: string; controlId: string }): void;
  (e: 'delete-control', value: { widgetId: string; controlId: string }): void;
  (e: 'save'): void;
  (e: 'create-configuration'): void;
  (e: 'update:selectedConfigurationId', value: string): void;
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

const handleConfigurationChange = (value: string | null): void => {
  emit('update:selectedConfigurationId', value ?? '');
};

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
const RESIZE_HANDLES = 'e,se,s,sw,w';
const widgets = MANUAL_MODE_WIDGETS;
const normalizeWorkspaceColumns = (value?: number) => {
  const columns = Number(value);

  return Number.isFinite(columns)
    ? Math.max(MANUAL_MODE_GRID.colNum, Math.round(columns))
    : MANUAL_MODE_GRID.colNum;
};
const workspaceColumns = computed(() =>
  normalizeWorkspaceColumns(props.workspaceColumns)
);
const gridWidthPx = computed(
  () =>
    workspaceColumns.value * (MANUAL_MODE_GRID.baseColWidth + GRID_GAP_X) -
    GRID_GAP_X
);
const gridWrapStyle = computed<Record<string, string>>(() => ({
  width: '100%',
  minWidth: `${gridWidthPx.value}px`,
  '--mm-canvas-step-x': `${MANUAL_MODE_GRID.baseColWidth + GRID_GAP_X}px`,
  '--mm-canvas-step-y': `${ROW_HEIGHT + GRID_GAP_Y}px`
}));
const gridStyle = computed(() => ({
  width: `${gridWidthPx.value}px`
}));

const gridRoot = ref<HTMLElement | null>(null);
const widgetElements = new Map<string, HTMLElement>();
let grid: GridStack | null = null;
let isSyncingGrid = false;
let pendingProgrammaticLayout: string | null = null;
let lastUserLayoutSerialized: string | null = null;

const getIntrinsicElementScrollHeight = (element: HTMLElement) => {
  const { alignContent, flex, height, minHeight } = element.style;

  element.style.alignContent = 'start';
  element.style.flex = '0 0 auto';
  element.style.height = 'auto';
  element.style.minHeight = '0';

  const measuredHeight = element.scrollHeight;

  element.style.alignContent = alignContent;
  element.style.flex = flex;
  element.style.height = height;
  element.style.minHeight = minHeight;

  return measuredHeight;
};

const getMeasuredWidgetHeight = (
  element: HTMLElement,
  borderBoxHeight?: number
) => {
  const header = element.querySelector<HTMLElement>('.mm-widget__header');
  const body = element.querySelector<HTMLElement>('.mm-widget__body');
  const contentHeight =
    (header?.scrollHeight ?? 0) +
    (body ? getIntrinsicElementScrollHeight(body) : 0);

  if (contentHeight > 0) return contentHeight + 2;

  return Math.max(
    borderBoxHeight ?? 0,
    element.getBoundingClientRect().height,
    element.offsetHeight,
    element.scrollHeight
  );
};

const widgetResizeObserver = new ResizeObserver(entries => {
  for (const entry of entries) {
    const element = entry.target as HTMLElement;
    const id = element.dataset.widgetId;
    if (!id) continue;

    const borderBoxHeight = Array.isArray(entry.borderBoxSize)
      ? entry.borderBoxSize[0]?.blockSize
      : entry.borderBoxSize?.blockSize;

    syncItemHeight(id, element, borderBoxHeight);
  }
});

const dropdownKey = ref(0);
const addBlockOption: OptionsObject = { key: '', value: 'Добавить блок' };
const PROTECTED_SYSTEM_WIDGET_IDS = new Set(['alarm', 'timer']);

const isProtectedSystemWidget = (id: string) =>
  PROTECTED_SYSTEM_WIDGET_IDS.has(id);

const hiddenWidgetOptionIds = computed(
  () => new Set(props.hiddenWidgetOptions.map(option => option.key))
);
const excludedWidgetIds = computed(() => new Set(props.excludedWidgetIds));

const availableWidgets = computed(() => {
  const usedIds = new Set(localLayout.value.map(item => item.i));
  return widgets.filter(
    widget =>
      !usedIds.has(widget.id) &&
      !hiddenWidgetOptionIds.value.has(widget.id) &&
      !excludedWidgetIds.value.has(widget.id)
  );
});

const dropdownOptions = computed<OptionsObject[]>(() => [
  addBlockOption,
  ...availableWidgets.value.map(widget => ({
    key: widget.id,
    value: widget.label
  })),
  ...props.hiddenWidgetOptions
]);

const getWidgetMeta = getManualModeLayoutItemMeta;
const getWidgetTitle = (id: string) =>
  props.blockTitles?.[id]?.trim() || getWidgetMeta(id).label;
const LEGACY_TIME_WIDGET_IDS = new Set(['alarm', 'timer']);
const isLegacyTimeWidget = (id: string) => LEGACY_TIME_WIDGET_IDS.has(id);
const isLegacyTimeSystemControl = (
  widgetId: string,
  control: ManualModeControl
) =>
  isLegacyTimeWidget(widgetId) &&
  Boolean(control.systemBinding?.startsWith(`${widgetId}.`));
const hasExplicitBlockControls = (id: string) =>
  !isLegacyTimeWidget(id) &&
  Object.prototype.hasOwnProperty.call(props.blockControls, id);
const getBlockControls = (id: string) =>
  (props.blockControls[id] ?? []).filter(
    control => !isLegacyTimeSystemControl(id, control)
  );
const shouldRenderSystemFallback = (id: string) =>
  !hasExplicitBlockControls(id);
const shouldRenderControlRenderer = (id: string) =>
  props.editable || getBlockControls(id).length > 0;
const pendingDeleteWidgetId = ref<string | null>(null);
const pendingDeleteWidgetTitle = computed(() =>
  pendingDeleteWidgetId.value ? getWidgetTitle(pendingDeleteWidgetId.value) : ''
);
const manualModeBlocksApi = useManualModeBlocksApi();
const variablesApi = useVariablesApi();
const runtimeNumberValues = reactive<Record<string, Record<number, number>>>(
  {}
);
const runtimeWatchValues = reactive<
  Record<string, Record<number, number | null>>
>({});
const runtimeToggleValues = reactive<Record<string, Record<string, boolean>>>(
  {}
);
const pendingRuntimeControls = ref<string[]>([]);
let runtimeStateRefreshInterval: number | null = null;
let runtimeStateRefreshInProgress = false;
let runtimeStateGeneration = 0;
const RUNTIME_STATE_REFRESH_INTERVAL_MS = 100;

const getRuntimeControlKey = (widgetId: string, controlId: string) =>
  `${widgetId}:${controlId}`;

const setRuntimeControlPending = (
  widgetId: string,
  controlId: string,
  pending: boolean
) => {
  const key = getRuntimeControlKey(widgetId, controlId);

  if (pending) {
    pendingRuntimeControls.value = [...pendingRuntimeControls.value, key];
    return;
  }

  const pendingIndex = pendingRuntimeControls.value.indexOf(key);
  if (pendingIndex === -1) return;

  pendingRuntimeControls.value = pendingRuntimeControls.value.filter(
    (_item, index) => index !== pendingIndex
  );
};

const getPendingRuntimeControlIds = (widgetId: string) =>
  pendingRuntimeControls.value
    .filter(key => key.startsWith(`${widgetId}:`))
    .map(key => key.slice(widgetId.length + 1));

const getRuntimeNumberValues = (widgetId: string) =>
  runtimeNumberValues[widgetId] ?? {};

const getRuntimeWatchValues = (widgetId: string) =>
  runtimeWatchValues[widgetId] ?? {};

const getRuntimeToggleValues = (widgetId: string) =>
  runtimeToggleValues[widgetId] ?? {};

const getRuntimeSystemNumberValues = (
  widgetId: string
): Record<string, number> => {
  if (widgetId === 'support') {
    return {
      'support.maxPressure': props.state.maxPressureSupport,
      'support.minPressure': props.state.minPressureSupport
    };
  }

  if (widgetId === 'settings') {
    return {
      'settings.maxPressure': props.state.maxPressure,
      'settings.maxForce': props.state.maxForce
    };
  }

  return {};
};

const getRuntimeSystemWatchValues = (
  widgetId: string
): Record<string, number | string | null> => {
  if (widgetId === 'air') {
    return {
      'air.networkPressure': props.state.networkPressure ?? null,
      'air.pistonPressure': props.state.pistonPressure ?? null,
      'air.rodPressure': props.state.rodPressure ?? null,
      'air.calculatedPressure': props.state.calculatedPressure ?? null,
      'air.setPressure': props.state.setPressure ?? null
    };
  }

  if (widgetId === 'control') {
    return {
      'control.currentTime': currentTime.value.toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }),
      'control.onlineStatus': props.state.isOnline ? 'В сети' : 'Не в сети',
      'control.hydraulicPressure': props.state.hydraulicPressure ?? null,
      'control.pressureChangeSpeed': props.state.pressureChangeSpeed ?? null
    };
  }

  return {};
};

const getRuntimeSystemButtonLabels = (
  widgetId: string
): Record<string, string> => {
  if (widgetId === 'alarm') {
    return {
      'alarm.time': alarmTimeDate.value
        ? alarmTimeDate.value.toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit'
          })
        : 'Время'
    };
  }

  if (widgetId === 'timer') {
    return {
      'timer.time': formattedTimerCountdown.value
    };
  }

  return {};
};

const getRuntimeSystemValueUnits = (
  widgetId: string
): Record<string, string> => {
  if (widgetId === 'support') {
    return {
      'support.maxPressure': 'т',
      'support.minPressure': 'т'
    };
  }

  if (widgetId === 'settings') {
    return {
      'settings.maxPressure': 'бар',
      'settings.maxForce': 'т'
    };
  }

  if (widgetId === 'air') {
    return {
      'air.pistonPressure': 'бар',
      'air.rodPressure': 'бар',
      'air.calculatedPressure': 'бар',
      'air.setPressure': 'бар'
    };
  }

  if (widgetId === 'control') {
    return {
      'control.hydraulicPressure': 'бар',
      'control.pressureChangeSpeed': 'бар/сек.'
    };
  }

  return {};
};

const getRuntimeSystemToggleValues = (
  widgetId: string
): Record<string, boolean> => {
  if (widgetId === 'support') {
    return {
      'support.enabled': props.state.isSupportEnabled
    };
  }

  if (widgetId === 'hydraulic') {
    return {
      'hydraulic.enabled': props.state.isHydraulic
    };
  }

  if (widgetId === 'alarm') {
    return {
      'alarm.enabled': props.state.alarmEnabled,
      'alarm.soundEnabled': props.state.alarmSoundEnabled
    };
  }

  if (widgetId === 'timer') {
    return {
      'timer.enabled': props.state.timerEnabled,
      'timer.soundEnabled': props.state.timerSoundEnabled
    };
  }

  return {};
};

const ensureRuntimeNumberValues = (widgetId: string) => {
  if (!runtimeNumberValues[widgetId]) runtimeNumberValues[widgetId] = {};
  return runtimeNumberValues[widgetId];
};

const ensureRuntimeToggleValues = (widgetId: string) => {
  if (!runtimeToggleValues[widgetId]) runtimeToggleValues[widgetId] = {};
  return runtimeToggleValues[widgetId];
};

const ensureRuntimeControlValues = () => {
  Object.entries(props.blockControls).forEach(([widgetId, controls]) => {
    const numberValues = ensureRuntimeNumberValues(widgetId);
    const toggleValues = ensureRuntimeToggleValues(widgetId);

    controls.forEach(control => {
      if (
        control.type === 'numberInput' &&
        !control.systemBinding &&
        control.variableId !== undefined &&
        numberValues[control.variableId] === undefined
      ) {
        numberValues[control.variableId] = control.defaultValue ?? 0;
      }

      if (
        control.type === 'toggle' &&
        !control.systemBinding &&
        toggleValues[control.id] === undefined
      ) {
        toggleValues[control.id] = control.defaultValue === true;
      }
    });
  });
};

const getRuntimeErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const updateBlockControls = (
  widgetId: string,
  controls: ManualModeControl[]
) => {
  emit('update-block-controls', { widgetId, controls });
};

const handleControlSelect = (widgetId: string, controlId: string) => {
  emit('select-widget', widgetId);
  emit('select-control', { widgetId, controlId });
};

const buildRuntimeVariableValues = (
  widgetId: string,
  variableIds: number[] = []
): ManualModeControlValuePayload[] => {
  const numberValues = getRuntimeNumberValues(widgetId);

  return Array.from(new Set(variableIds))
    .map(variableId => ({
      variableId,
      value: Number(numberValues[variableId])
    }))
    .filter(item => Number.isFinite(item.value));
};

const getRuntimeBlockId = (widgetId: string) =>
  props.blockIds[widgetId] ?? null;

const handleMissingRuntimeBlock = () => {
  showMessage('', 'Сохраните блок перед выполнением элемента', 'w');
};

const handleRuntimeSystemButton = (
  control: ManualModeButtonControl
): boolean => {
  if (!control.systemBinding) return false;

  if (control.systemBinding === 'air.quickSettings') {
    showMessage('', 'Меню быстрой настройки пока недоступно', 'w');
    return true;
  }

  if (control.systemBinding === 'control.stop') {
    emit('stop');
    return true;
  }

  if (
    control.systemBinding === 'bath.down' ||
    control.systemBinding === 'rod.down'
  ) {
    emit('down');
    return true;
  }

  if (
    control.systemBinding === 'bath.up' ||
    control.systemBinding === 'rod.up'
  ) {
    emit('up');
    return true;
  }

  if (control.systemBinding === 'alarm.time') {
    openAlarmTimePicker();
    return true;
  }

  if (control.systemBinding === 'timer.time') {
    openTimerTimePicker();
    return true;
  }

  return false;
};

const handleRuntimeButton = async (
  widgetId: string,
  control: ManualModeButtonControl
) => {
  if (props.editable) return;

  cancelActivation();
  if (handleRuntimeSystemButton(control)) return;

  const blockId = getRuntimeBlockId(widgetId);
  if (!blockId) {
    handleMissingRuntimeBlock();
    return;
  }

  setRuntimeControlPending(widgetId, control.id, true);

  try {
    await manualModeBlocksApi.pressButton(
      blockId,
      control.id,
      buildRuntimeVariableValues(widgetId, control.variableIds)
    );
    showMessage('', `Команда "${control.label}" отправлена`, 's');
  } catch (error) {
    showMessage(
      '',
      getRuntimeErrorMessage(error, `Не удалось выполнить "${control.label}"`),
      'e'
    );
  } finally {
    setRuntimeControlPending(widgetId, control.id, false);
  }
};

const setRuntimeToggleValue = (
  widgetId: string,
  controlId: string,
  enabled: boolean
): void => {
  const toggleValues = ensureRuntimeToggleValues(widgetId);
  toggleValues[controlId] = enabled;
};

const setpointPrompt = ref<{
  title: string;
  fields: SetpointDifference[];
  resolve: (accepted: boolean) => void;
} | null>(null);
const connection = useBackendConnectionStore();
let activation: symbol | null = null;

function resolveSetpoints(accepted: boolean): void {
  const prompt = setpointPrompt.value;
  setpointPrompt.value = null;
  prompt?.resolve(accepted);
}

function cancelActivation(): void {
  activation = null;
  resolveSetpoints(false);
}

watch(
  () => connection.isBlocking,
  blocked => {
    if (blocked) cancelActivation();
  }
);

function askForSetpoints(
  widgetId: string,
  toggle: ManualModeToggleControl,
  fields: SetpointDifference[]
): Promise<boolean> {
  const controls = getBlockControls(widgetId);
  const previous =
    controls[controls.findIndex(control => control.id === toggle.id) - 1];
  const label = previous?.type === 'heading' ? previous.label : toggle.label;

  return new Promise(resolve => {
    setpointPrompt.value = {
      title: `${getWidgetTitle(widgetId)} · ${label}`,
      fields,
      resolve
    };
  });
}

const handleRuntimeToggle = async (
  widgetId: string,
  payload: { control: ManualModeToggleControl; enabled: boolean }
): Promise<void> => {
  if (props.editable) return;

  if (!payload.enabled) cancelActivation();

  if (payload.control.systemBinding === 'support.enabled') {
    emit('update:isSupportEnabled', payload.enabled);
    return;
  }

  if (payload.control.systemBinding === 'hydraulic.enabled') {
    emit('update:isHydraulic', payload.enabled);
    return;
  }

  if (payload.control.systemBinding === 'alarm.enabled') {
    emit('update:alarmEnabled', payload.enabled);
    return;
  }

  if (payload.control.systemBinding === 'alarm.soundEnabled') {
    emit('update:alarmSoundEnabled', payload.enabled);
    return;
  }

  if (payload.control.systemBinding === 'timer.enabled') {
    emit('update:timerEnabled', payload.enabled);
    return;
  }

  if (payload.control.systemBinding === 'timer.soundEnabled') {
    emit('update:timerSoundEnabled', payload.enabled);
    return;
  }

  const blockId = getRuntimeBlockId(widgetId);
  if (!blockId) {
    handleMissingRuntimeBlock();
    return;
  }

  const control = payload.control;
  const checkBeforeEnabling =
    payload.enabled &&
    control.mode === 'writeVariable' &&
    getBlockControls(widgetId).some(
      item =>
        item.type === 'numberInput' &&
        !item.systemBinding &&
        item.defaultValue != null
    );
  if (
    checkBeforeEnabling &&
    (activation || getPendingRuntimeControlIds(widgetId).length)
  )
    return;

  const attempt = checkBeforeEnabling ? Symbol() : null;
  const generation = runtimeStateGeneration;
  const current = (): boolean =>
    generation === runtimeStateGeneration &&
    (!attempt || (attempt === activation && !connection.isBlocking));

  if (attempt) activation = attempt;
  setRuntimeControlPending(widgetId, control.id, true);

  try {
    if (attempt) {
      const fields = manualSetpoints(
        getBlockControls(widgetId),
        control,
        getRuntimeNumberValues(widgetId)
      );
      const ready = await confirmManualSetpoints(
        fields,
        variablesApi,
        differences => askForSetpoints(widgetId, control, differences),
        current
      );

      if (!ready || !current()) return;
    }

    await manualModeBlocksApi.switchToggle(
      blockId,
      control.id,
      payload.enabled,
      buildRuntimeVariableValues(widgetId, control.variableIds ?? [])
    );
    if (!current()) return;

    setRuntimeToggleValue(widgetId, control.id, payload.enabled);
    showMessage('', `Тумблер "${control.label}" переключен`, 's');
  } catch (error) {
    if (!current()) return;

    showMessage(
      '',
      getRuntimeErrorMessage(
        error,
        `Не удалось переключить "${control.label}"`
      ),
      'e'
    );
  } finally {
    if (activation === attempt) activation = null;
    setRuntimeControlPending(widgetId, control.id, false);
  }
};

const refreshRuntimeBlockState = async (
  widgetId: string,
  generation: number
): Promise<void> => {
  if (props.editable) return;

  const controls = getBlockControls(widgetId);
  if (
    !controls.some(
      control =>
        control.type === 'watchValue' || control.type === 'booleanIndicator'
    )
  ) {
    return;
  }

  const blockId = getRuntimeBlockId(widgetId);
  if (!blockId) return;

  try {
    const state = await manualModeBlocksApi.fetchBlockState(blockId);
    if (generation !== runtimeStateGeneration) return;

    runtimeWatchValues[widgetId] = state.values.reduce<
      Record<number, number | null>
    >((values, item) => {
      values[item.variableId] = item.value;
      return values;
    }, {});
  } catch (error) {
    if (generation !== runtimeStateGeneration) return;

    delete runtimeWatchValues[widgetId];
    console.error('Failed to refresh manual mode block state', error);
  }
};

const refreshRuntimeState = async (): Promise<void> => {
  if (props.editable || runtimeStateRefreshInProgress) return;

  runtimeStateRefreshInProgress = true;
  const generation = runtimeStateGeneration;
  try {
    await Promise.all(
      Object.keys(props.blockControls).map(widgetId =>
        refreshRuntimeBlockState(widgetId, generation)
      )
    );
  } finally {
    if (generation === runtimeStateGeneration) runtimeStateRefreshInProgress = false;
  }
};

const stopRuntimeStateRefresh = (): void => {
  cancelActivation();
  runtimeStateGeneration++;
  runtimeStateRefreshInProgress = false;
  for (const widgetId of Object.keys(runtimeWatchValues))
    delete runtimeWatchValues[widgetId];

  if (runtimeStateRefreshInterval === null) return;

  window.clearInterval(runtimeStateRefreshInterval);
  runtimeStateRefreshInterval = null;
};

const restartRuntimeStateRefresh = () => {
  stopRuntimeStateRefresh();
  ensureRuntimeControlValues();

  if (props.editable) return;

  void refreshRuntimeState();
  runtimeStateRefreshInterval = window.setInterval(() => {
    void refreshRuntimeState();
  }, RUNTIME_STATE_REFRESH_INTERVAL_MS);
};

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
    for (let x = 0; x <= workspaceColumns.value - cols; x++) {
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
  const normalizedSeed = items
    .map(item => {
      const meta = getWidgetMeta(item.i);

      return normalizeManualModeLayoutItemBounds(
        item,
        {
          w: meta.cols,
          h: meta.minH
        },
        workspaceColumns.value
      );
    })
    .filter((item): item is LayoutItem => Boolean(item));

  const placedItems: LayoutItem[] = [];

  normalizedSeed
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .forEach(item => {
      const normalizedItem: LayoutItem = { ...item };

      if (placedItems.some(other => hasCollision(normalizedItem, other))) {
        const pos = findFreePosition(
          placedItems,
          normalizedItem.w,
          normalizedItem.h
        );
        normalizedItem.x = pos.x;
        normalizedItem.y = pos.y;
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
  const normalizedItem = normalizeManualModeLayoutItemBounds(
    item,
    {
      w: meta?.cols ?? MANUAL_MODE_GRID.narrowWidgetCols,
      h: meta?.minH ?? 1
    },
    workspaceColumns.value
  );

  return {
    id: item.i,
    x: normalizedItem.x,
    y: normalizedItem.y,
    w: normalizedItem.w,
    h: normalizedItem.h,
    minW: MANUAL_MODE_GRID.narrowWidgetCols,
    maxW: workspaceColumns.value,
    minH: meta?.minH ?? 1,
    noMove: !props.editable,
    noResize: !props.editable
  };
};

const gridNodeToLayoutItem = (node: GridStackNode): LayoutItem | null => {
  const id = getGridNodeId(node);
  if (!id) return null;

  const meta = getWidgetMeta(id);

  return normalizeManualModeLayoutItemBounds(
    {
      i: id,
      x: getFiniteNumber(node.x, 0),
      y: getFiniteNumber(node.y, 0),
      w: getFiniteNumber(node.w, meta.cols),
      h: getFiniteNumber(node.h, meta.minH)
    },
    {
      w: meta.cols,
      h: meta.minH
    },
    workspaceColumns.value
  );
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

  if (grid.getColumn() !== workspaceColumns.value) {
    grid.column(workspaceColumns.value, 'none');
  }
  grid.updateOptions({
    disableDrag: !props.editable,
    disableResize: !props.editable,
    float: true,
    resizable: {
      handles: RESIZE_HANDLES
    }
  });
  grid.enableMove(props.editable);
  grid.enableResize(props.editable);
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
      grid?.resizable(element, props.editable);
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
      column: workspaceColumns.value,
      disableDrag: !props.editable,
      disableResize: !props.editable,
      draggable: {
        cancel:
          '.ui-resizable-handle,.mm-widget__copy,.mm-widget__hide,.mm-widget__remove,.mm-widget__action,.mm-custom-controls,.mm-custom-controls *,[data-manual-control-zone],button,input,textarea,select',
        handle: '.mm-widget__header'
      },
      float: true,
      handle: '.mm-widget__header',
      margin: `${GRID_GAP_Y}px ${GRID_GAP_X}px`,
      resizable: {
        handles: RESIZE_HANDLES
      }
    },
    gridRoot.value
  );

  grid.on('change', emitGridUserLayout);
  grid.on('dragstop', emitGridUserLayout);
  grid.on('resizestop', emitGridUserLayout);
  syncGridFromLayout();
};

const syncItemHeight = (
  id: string,
  widget: HTMLElement,
  borderBoxHeight?: number
): void => {
  if (!props.editable || !grid) return;

  const element = widget.closest<GridItemHTMLElement>('.grid-stack-item');
  if (element?.gridstackNode?.grid !== grid || !widget.clientWidth) return;

  const meta = getWidgetMeta(id);
  if (!meta) return;

  const measuredHeight = getMeasuredWidgetHeight(widget, borderBoxHeight);
  const nextH = Math.max(
    meta.minH,
    Math.ceil((measuredHeight + GRID_GAP_Y * 2 + 2) / ROW_HEIGHT)
  );
  const target = props.layout.find(item => item.i === id);

  if (!target || target.h >= nextH) return;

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
    syncItemHeight(id, element);
  } else if (prev) {
    widgetResizeObserver.unobserve(prev);
    widgetElements.delete(id);
  }
};

const onDropdownChange = (selectedKey: string) => {
  if (!props.editable) return;
  if (!selectedKey) return;

  if (hiddenWidgetOptionIds.value.has(selectedKey)) {
    emit('restore-hidden-widget', selectedKey);
    dropdownKey.value++;
    return;
  }

  const widget = widgets.find(item => item.id === selectedKey);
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

const createCustomBlock = () => {
  if (!props.editable) return;

  const id = createManualModeCustomLayoutId();
  const meta = getWidgetMeta(id);
  const nextLayout = cloneLayout(props.layout);
  const position = findFreePosition(nextLayout, meta.cols, meta.minH);

  emitUserLayout([
    ...nextLayout,
    {
      x: position.x,
      y: position.y,
      w: meta.cols,
      h: meta.minH,
      i: id
    }
  ]);
  emit('create-custom-block', id);
};

const hideWidget = (id: string) => {
  if (!props.editable) return;
  emit('hide-widget', id);
};

const duplicateWidget = (id: string) => {
  if (!props.editable) return;
  emit('duplicate-widget', id);
};

const requestDeleteWidget = (id: string) => {
  if (!props.editable) return;
  if (isProtectedSystemWidget(id)) return;

  pendingDeleteWidgetId.value = id;
};

const closeDeleteConfirm = () => {
  pendingDeleteWidgetId.value = null;
};

const confirmDeleteWidget = () => {
  if (!props.editable || !pendingDeleteWidgetId.value) return;

  emit('delete-widget', pendingDeleteWidgetId.value);
  pendingDeleteWidgetId.value = null;
};

onMounted(initGrid);
onMounted((): void => {
  window.addEventListener('pagehide', cancelActivation);
  document.addEventListener('visibilitychange', cancelActivation);
});

watch(
  [() => props.layout, () => props.editable, () => workspaceColumns.value],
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

watch(
  [() => props.blockControls, () => props.blockIds, () => props.editable],
  restartRuntimeStateRefresh,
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

const handleNumberInputEnter = (
  event: KeyboardEvent,
  confirm: () => void | Promise<void>
): void => {
  if (!(event.target instanceof HTMLInputElement)) return;

  event.preventDefault();
  event.stopPropagation();
  event.target.blur();
  void confirm();
};

const controlValueEditModal = reactive({
  show: false,
  open: false,
  widgetId: null as string | null,
  controlId: null as string | null,
  controlType: null as ValueEditControl['type'] | null,
  systemBinding: null as string | null,
  label: '',
  value: 0,
  min: undefined as number | undefined,
  max: undefined as number | undefined
});

const getRuntimeNumberControlValue = (
  widgetId: string,
  control: ManualModeNumberInputControl
) => {
  if (control.systemBinding) {
    const systemValues = getRuntimeSystemNumberValues(widgetId);
    return systemValues[control.systemBinding] ?? control.defaultValue ?? 0;
  }

  const numberValues = getRuntimeNumberValues(widgetId);

  return control.variableId !== undefined &&
    numberValues[control.variableId] !== undefined
    ? numberValues[control.variableId]
    : control.defaultValue ?? 0;
};

const updateControlDefaultValue = (
  widgetId: string,
  controlId: string,
  value: number
) => {
  const controls = getBlockControls(widgetId).map(control => {
    if (
      control.id !== controlId ||
      (control.type !== 'numberInput' && control.type !== 'watchValue')
    ) {
      return control;
    }

    return {
      ...control,
      defaultValue: value
    };
  });

  updateBlockControls(widgetId, controls);
};

const startControlValueEdit = (widgetId: string, control: ValueEditControl) => {
  if (!props.editable && control.type !== 'numberInput') return;
  cancelActivation();

  controlValueEditModal.widgetId = widgetId;
  controlValueEditModal.controlId = control.id;
  controlValueEditModal.controlType = control.type;
  controlValueEditModal.systemBinding = control.systemBinding ?? null;
  controlValueEditModal.label = control.label;
  controlValueEditModal.value =
    props.editable || control.type === 'watchValue'
      ? control.defaultValue ?? 0
      : getRuntimeNumberControlValue(widgetId, control);
  controlValueEditModal.min =
    control.type === 'numberInput' ? control.min : undefined;
  controlValueEditModal.max =
    control.type === 'numberInput' ? control.max : undefined;
  controlValueEditModal.show = true;
  setTimeout(() => {
    controlValueEditModal.open = true;
  }, 10);
};

const cancelControlValueEdit = () => {
  controlValueEditModal.open = false;
  setTimeout(() => {
    controlValueEditModal.show = false;
    controlValueEditModal.widgetId = null;
    controlValueEditModal.controlId = null;
    controlValueEditModal.controlType = null;
    controlValueEditModal.systemBinding = null;
    controlValueEditModal.label = '';
  }, 300);
};

const confirmControlValueEdit = async () => {
  const widgetId = controlValueEditModal.widgetId;
  const controlId = controlValueEditModal.controlId;
  const value = Number(controlValueEditModal.value);

  if (!widgetId || !controlId) return;
  if (!Number.isFinite(value)) {
    showMessage('', 'Введите числовое значение', 'w');
    return;
  }

  if (controlValueEditModal.systemBinding === 'support.maxPressure') {
    emit('update:maxPressureSupport', value);
  } else if (controlValueEditModal.systemBinding === 'support.minPressure') {
    emit('update:minPressureSupport', value);
  } else if (controlValueEditModal.systemBinding === 'settings.maxPressure') {
    emit('update:maxPressure', value);
  } else if (controlValueEditModal.systemBinding === 'settings.maxForce') {
    emit('update:maxForce', value);
  } else if (props.editable) {
    updateControlDefaultValue(widgetId, controlId, value);
  } else if (controlValueEditModal.controlType === 'numberInput') {
    const control = getBlockControls(widgetId).find(
      item => item.id === controlId && item.type === 'numberInput'
    ) as ManualModeNumberInputControl | undefined;

    if (
      !control ||
      !Number.isInteger(control.variableId) ||
      control.variableId < 1
    ) {
      showMessage('', 'Для числового поля не выбрана переменная', 'w');
      return;
    }

    setRuntimeControlPending(widgetId, control.id, true);

    try {
      await variablesApi.writeVariableValue(control.variableId, value);
      ensureRuntimeNumberValues(widgetId)[control.variableId] = value;
      showMessage('', `Значение "${control.label}" записано`, 's');
    } catch (error) {
      showMessage(
        '',
        getRuntimeErrorMessage(error, `Не удалось записать "${control.label}"`),
        'e'
      );
      return;
    } finally {
      setRuntimeControlPending(widgetId, control.id, false);
    }
  }

  cancelControlValueEdit();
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
const formattedAlarmTime = computed(() =>
  (alarmTimeDate.value ?? new Date()).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  })
);
const alarmTimePickerRef = ref<ManualModeClockTimePickerExpose | null>(null);
const timerTimePickerRef = ref<ManualModeClockTimePickerExpose | null>(null);

const setAlarmTimePickerRef = (
  el: Element | ComponentPublicInstance | null
) => {
  alarmTimePickerRef.value = el as ManualModeClockTimePickerExpose | null;
};

const setTimerTimePickerRef = (
  el: Element | ComponentPublicInstance | null
) => {
  timerTimePickerRef.value = el as ManualModeClockTimePickerExpose | null;
};

const timeEditModal = reactive({
  show: false,
  open: false,
  target: null as TimeEditTarget | null,
  value: new Date()
});

const timeEditDisabled = computed(() =>
  timeEditModal.target === 'alarm'
    ? !props.state.alarmEnabled
    : timeEditModal.target === 'timer'
      ? false
      : true
);

const openAlarmTimePicker = () => {
  if (alarmTimePickerRef.value) {
    alarmTimePickerRef.value.openClockPicker();
    return;
  }

  void nextTick(() => {
    alarmTimePickerRef.value?.openClockPicker();
  });
};

const openTimerTimePicker = () => {
  if (timerTimePickerRef.value) {
    timerTimePickerRef.value.openClockPicker();
    return;
  }

  void nextTick(() => {
    timerTimePickerRef.value?.openClockPicker();
  });
};

const cancelTimeEdit = () => {
  timeEditModal.open = false;
  setTimeout(() => {
    timeEditModal.show = false;
    timeEditModal.target = null;
  }, 300);
};

const confirmTimeEdit = () => {
  if (timeEditModal.target === 'alarm') {
    emit('update:alarmTime', timeEditModal.value);
  } else if (timeEditModal.target === 'timer') {
    handleTimerTimeChange(timeEditModal.value);
  }

  cancelTimeEdit();
};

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
  }
);

watch(timerDurationMs, () => {
  if (props.state.timerEnabled)
    timerStartedAt.value = currentTime.value.getTime();
});

const handleTimerTimeChange = (value: Date | string | number) => {
  emit('update:timerTime', value);
  timerStartedAt.value = currentTime.value.getTime();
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
  window.removeEventListener('pagehide', cancelActivation);
  document.removeEventListener('visibilitychange', cancelActivation);
  stopRuntimeStateRefresh();
  widgetResizeObserver.disconnect();
  window.clearInterval(currentTimeInterval);
  stopAudio(alarmAudio);
  stopAudio(timerAudio);
});
</script>

<style scoped>
.mm-dashboard__setpoint {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  padding: 6px 0;
  text-align: left;
}

.mm-dashboard__setpoint strong {
  white-space: nowrap;
}

.mm-dashboard {
  --mm-toolbar-control-height: 40px;
  --mm-grid-offset-x: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mm-dashboard__tool {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: nowrap;
  width: 100%;
  min-width: max-content;
}

.mm-dashboard__tool-group {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: var(--mm-toolbar-control-height);
}

.mm-dashboard__tool-group--configuration {
  margin-left: auto;
}

.mm-dashboard__create,
.mm-dashboard__create-configuration,
.mm-dashboard__save {
  flex: 0 0 auto;
}

.mm-dashboard__create :deep(button.button-yui-kit),
.mm-dashboard__create :deep(button.button-yui-kit.medium),
.mm-dashboard__create-configuration :deep(button.button-yui-kit),
.mm-dashboard__create-configuration :deep(button.button-yui-kit.medium),
.mm-dashboard__save :deep(button.button-yui-kit),
.mm-dashboard__save :deep(button.button-yui-kit.medium) {
  height: var(--mm-toolbar-control-height) !important;
  min-height: var(--mm-toolbar-control-height) !important;
  padding: 0 12px !important;
}

.mm-dashboard__configuration-filter {
  --height: var(--mm-toolbar-control-height);
  --filter-padding: 0 10px;
  width: fit-content;
  height: var(--mm-toolbar-control-height);
  min-height: var(--mm-toolbar-control-height);
}

.mm-dashboard__configuration-filter
  :deep(.select-list-yui-kit__current.filter__header) {
  height: var(--mm-toolbar-control-height);
  min-height: var(--mm-toolbar-control-height);
  max-width: 320px;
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

.mm-dashboard--canvas .mm-dashboard__grid-wrap {
  position: relative;
  background: #f5f7fa;
}

.mm-dashboard--canvas .mm-dashboard__grid-wrap::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: radial-gradient(
    circle,
    rgba(100, 116, 139, 0.34) 1px,
    transparent 1.25px
  );
  background-size: var(--mm-canvas-step-x) var(--mm-canvas-step-y);
}

.mm-dashboard__grid {
  min-height: 120px;
  margin-left: calc(var(--mm-grid-offset-x) * -1);
}

.mm-dashboard--canvas .mm-dashboard__grid {
  position: relative;
  z-index: 1;
}

.mm-dashboard__grid :deep(.grid-stack-item) {
  overflow: hidden;
}

/* Measure wrapping at the saved width as soon as the grid places the block. */
.mm-dashboard--editable .grid-stack-animate :deep(.grid-stack-item) {
  transition-property: left, top, height;
}

.mm-dashboard__grid :deep(.grid-stack-item-content) {
  overflow: visible;
  display: flex;
  flex-direction: column;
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
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  border: 1px solid #cfd8e3;
  background: linear-gradient(180deg, #ffffff, #f8fafc);
}

.mm-dashboard--editable .mm-widget--selected {
  border-color: #2563eb;
  background: linear-gradient(180deg, #ffffff, #f8fbff);
  box-shadow:
    0 0 0 2px #bfdbfe,
    0 10px 24px rgba(37, 99, 235, 0.14);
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

.mm-dashboard--editable .mm-widget--selected .mm-widget__header {
  color: #1d4ed8;
  background: #dbeafe;
  border-bottom-color: #bfdbfe;
}

.mm-widget__header--alarm {
  animation: mm-alarm-blink 1s steps(1, end) infinite;
}

.mm-widget__drag,
.mm-widget__action,
.mm-widget__copy,
.mm-widget__hide,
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

.mm-widget__copy,
.mm-widget__hide,
.mm-widget__remove {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition:
    opacity 0.15s ease,
    visibility 0.15s ease;
}

.mm-widget:hover .mm-widget__hide,
.mm-widget:focus-within .mm-widget__hide,
.mm-widget:hover .mm-widget__copy,
.mm-widget:focus-within .mm-widget__copy,
.mm-widget:hover .mm-widget__remove,
.mm-widget:focus-within .mm-widget__remove {
  opacity: 1;
  visibility: visible;
}

.mm-widget:hover .mm-widget__hide,
.mm-widget:focus-within .mm-widget__hide,
.mm-widget:hover .mm-widget__copy,
.mm-widget:focus-within .mm-widget__copy,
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

.mm-widget__copy,
.mm-widget__hide,
.mm-widget__remove {
  cursor: pointer;
  margin-left: -4px;
  transform: translateX(8px);
}

.mm-widget__copy:hover,
.mm-widget__hide:hover {
  color: #2563eb;
}

.mm-widget__remove:hover {
  color: #dc2626;
}

.mm-widget__header--alarm .mm-widget__drag,
.mm-widget__header--alarm .mm-widget__action,
.mm-widget__header--alarm .mm-widget__copy,
.mm-widget__header--alarm .mm-widget__hide,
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
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: #fff;
}

.mm-widget__body > .mm-grid {
  flex: 1;
  min-height: 100%;
  align-content: stretch;
}

.mm-widget__body--with-controls > .mm-grid {
  flex: 0 0 auto;
  min-height: auto;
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
  position: relative;
  padding: 8px;
}

.mm-cell--alarm-toggle {
  gap: 10px;
}

.mm-time-picker {
  width: 100%;
}

.mm-time-picker--programmatic {
  position: absolute;
  top: 0;
  left: 0;
  width: 1px;
  height: 1px;
}

.mm-time-picker--programmatic :deep(.time-picker-select) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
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
</style>
