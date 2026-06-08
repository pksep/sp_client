<template>
  <BasePage class="manual-builder" data-testid="ManualModeEditorPage">
    <template #title>Конструктор ручного режима</template>

    <template #default>
      <div class="manual-builder__layout">
        <aside class="manual-builder__left">
          <YAccordion
            class="manual-builder__panel manual-builder__accordion"
            open
          >
            <template #summary>
              <div class="manual-builder__accordion-summary">
                <div class="manual-builder__panel-title">Блоки панели</div>
                <div class="manual-builder__panel-note">
                  Добавление, удаление и выбор блока
                </div>
              </div>
            </template>

            <div class="manual-builder__accordion-content">
              <YSearch
                v-model="blockSearch"
                class="manual-builder__search"
                placeholder="Поиск блока"
                @enter="value => (blockSearch = value)"
              />

              <div class="manual-builder__panel-scroll">
                <div class="manual-builder__block-list">
                  <div
                    v-for="item in filteredLayoutItems"
                    :key="item.i"
                    class="manual-builder__compact-row manual-builder__block-row"
                    role="button"
                    tabindex="0"
                    :class="{
                      'manual-builder__compact-row--active':
                        selectedWidgetId === item.i
                    }"
                    @click="selectWidget(item.i)"
                    @keydown.enter="selectWidget(item.i)"
                  >
                    <span class="manual-builder__compact-row-text">
                      <span class="manual-builder__compact-row-title">
                        {{ getDraftTitle(item.i) }}
                      </span>
                      <span class="manual-builder__compact-row-meta">
                        {{ getWidgetBaseLabel(item.i) }}
                      </span>
                    </span>
                    <button
                      class="manual-builder__icon-button"
                      title="Удалить блок"
                      type="button"
                      @click.stop="removeWidget(item.i)"
                    >
                      <YIcon height="20" name="delete-small" width="20" />
                    </button>
                  </div>

                  <div
                    v-if="filteredLayoutItems.length === 0"
                    class="manual-builder__empty"
                  >
                    Блоки не найдены
                  </div>
                </div>

                <div
                  v-if="availableWidgets.length > 0"
                  class="manual-builder__palette"
                >
                  <div class="manual-builder__section-label">
                    Доступные блоки
                  </div>
                  <button
                    v-for="widget in availableWidgets"
                    :key="widget.i"
                    class="manual-builder__compact-row manual-builder__palette-button"
                    type="button"
                    @click="addWidget(widget.i)"
                  >
                    <span class="manual-builder__compact-row-text">
                      <span class="manual-builder__compact-row-title">
                        {{ getWidgetBaseLabel(widget.i) }}
                      </span>
                    </span>
                    <YIcon height="16" name="plus16" width="16" />
                  </button>
                </div>
              </div>
            </div>
          </YAccordion>

          <YAccordion
            class="manual-builder__panel manual-builder__panel--split manual-builder__accordion"
            open
          >
            <template #summary>
              <div class="manual-builder__panel-title">Переменные</div>
            </template>

            <div
              class="manual-builder__accordion-content manual-builder__accordion-content--split"
            >
              <YSearch
                v-model="variableSearch"
                class="manual-builder__search"
                placeholder="Поиск переменной"
                @enter="value => (variableSearch = value)"
              />
              <div class="manual-builder__panel-scroll">
                <button
                  v-for="variable in filteredVariables"
                  :key="variable.id"
                  class="manual-builder__compact-row manual-builder__ref-row"
                  type="button"
                  @click="applyVariableToSelectedControl(variable.id)"
                >
                  <span class="manual-builder__compact-row-text">
                    <span class="manual-builder__compact-row-title">
                      {{ variable.name }}
                    </span>
                    <span class="manual-builder__compact-row-meta">
                      Переменная #{{ variable.id }}
                    </span>
                  </span>
                </button>
                <div
                  v-if="filteredVariables.length === 0"
                  class="manual-builder__empty"
                >
                  Переменные не найдены
                </div>
              </div>
            </div>
          </YAccordion>

          <YAccordion
            class="manual-builder__panel manual-builder__panel--split manual-builder__accordion"
            open
          >
            <template #summary>
              <div class="manual-builder__panel-title">Циклы</div>
            </template>

            <div
              class="manual-builder__accordion-content manual-builder__accordion-content--split"
            >
              <YSearch
                v-model="cycleSearch"
                class="manual-builder__search"
                placeholder="Поиск цикла"
                @enter="value => (cycleSearch = value)"
              />
              <div class="manual-builder__panel-scroll">
                <button
                  v-for="cycle in filteredCycles"
                  :key="cycle.id"
                  class="manual-builder__compact-row manual-builder__ref-row"
                  type="button"
                  @click="applyCycleToSelectedControl(cycle.id)"
                >
                  <span class="manual-builder__compact-row-text">
                    <span class="manual-builder__compact-row-title">
                      {{ cycle.name }}
                    </span>
                    <span class="manual-builder__compact-row-meta">
                      Цикл #{{ cycle.id }}
                    </span>
                  </span>
                </button>
                <div
                  v-if="filteredCycles.length === 0"
                  class="manual-builder__empty"
                >
                  Циклы не найдены
                </div>
              </div>
            </div>
          </YAccordion>
        </aside>

        <main class="manual-builder__center">
          <div class="manual-builder__toolbar">
            <div>
              <div class="manual-builder__title">Рабочая панель</div>
              <div class="manual-builder__subtitle">
                Расстановка сохраняется автоматически из положения блоков
              </div>
            </div>
            <YButton size="small" :disabled="isSaving" @click="saveLayout">
              Сохранить
            </YButton>
          </div>

          <ManualModeBlockDashboard
            v-model:alarm-enabled="state.alarmEnabled"
            v-model:alarm-sound-enabled="state.alarmSoundEnabled"
            v-model:alarm-time="state.alarmTime"
            v-model:is-hydraulic="state.isHydraulic"
            v-model:is-support-enabled="state.isSupportEnabled"
            v-model:layout="dashboardLayout"
            v-model:lower-limit-force="state.lowerLimitForce"
            v-model:lower-limit-pressure="state.lowerLimitPressure"
            v-model:max-force="maxForceModel"
            v-model:max-pressure="maxPressureModel"
            v-model:max-pressure-support="state.maxPressureSupport"
            v-model:min-pressure-support="state.minPressureSupport"
            v-model:timer-enabled="state.timerEnabled"
            v-model:timer-sound-enabled="state.timerSoundEnabled"
            v-model:timer-time="state.timerTime"
            v-model:tolerance-value="state.toleranceValue"
            v-model:upper-limit-force="state.upperLimitForce"
            v-model:upper-limit-pressure="state.upperLimitPressure"
            editable
            :block-titles="blockTitleMap"
            :selected-widget-id="selectedWidgetId"
            :state="state"
            @down="handleDown"
            @layout-user-change="handleLayoutUserChange"
            @select-widget="selectWidget"
            @stop="handleStop"
            @up="handleUp"
          />
        </main>

        <aside class="manual-builder__right">
          <template v-if="selectedDraft && selectedWidgetId">
            <section
              class="manual-builder__panel manual-builder__inspector-panel"
            >
              <div class="manual-builder__panel-head">
                <div>
                  <div class="manual-builder__panel-title">Блок</div>
                  <div class="manual-builder__panel-note">
                    {{ getWidgetBaseLabel(selectedWidgetId) }}
                  </div>
                </div>
              </div>

              <div
                class="manual-builder__panel-body manual-builder__panel-scroll"
              >
                <div class="manual-builder__field">
                  <div class="manual-builder__label">Название</div>
                  <YInput
                    v-model="selectedDraft.name"
                    class="minor"
                    placeholder="Название блока"
                  />
                </div>

                <div class="manual-builder__field">
                  <div class="manual-builder__label">Описание</div>
                  <YTextarea
                    v-model="selectedDraft.description"
                    class="manual-builder__textarea"
                    placeholder="Описание блока"
                    type="minor"
                  />
                </div>
              </div>
            </section>

            <section
              class="manual-builder__panel manual-builder__inspector-panel"
            >
              <div class="manual-builder__panel-head">
                <div>
                  <div class="manual-builder__panel-title">Элементы</div>
                  <div class="manual-builder__panel-note">
                    Порядок внутри блока
                  </div>
                </div>
              </div>

              <div class="manual-builder__panel-body">
                <div class="manual-builder__add-row">
                  <YButton
                    v-for="type in controlTypes"
                    :key="type"
                    size="small"
                    type="secondary"
                    @click="addControl(type)"
                  >
                    {{ controlTypeLabels[type] }}
                  </YButton>
                </div>

                <div class="manual-builder__panel-scroll">
                  <draggable
                    v-model="selectedControlsModel"
                    class="manual-builder__control-list"
                    handle=".manual-builder__drag"
                    item-key="id"
                  >
                    <template #item="{ element: control }">
                      <div
                        class="manual-builder__compact-row manual-builder__control-row"
                        role="button"
                        tabindex="0"
                        :class="{
                          'manual-builder__compact-row--active':
                            selectedControlId === control.id,
                          'manual-builder__control-row--active':
                            selectedControlId === control.id
                        }"
                        @click="selectControl(control.id)"
                        @keydown.enter="selectControl(control.id)"
                      >
                        <span class="manual-builder__drag">
                          <YIcon height="16" name="move" width="16" />
                        </span>
                        <span class="manual-builder__control-text">
                          <strong>{{
                            control.label || controlTypeLabels[control.type]
                          }}</strong>
                          <small>{{ getControlSubtitle(control) }}</small>
                        </span>
                        <span
                          class="manual-builder__icon-button"
                          title="Удалить элемент"
                          @click.stop="removeControl(control.id)"
                        >
                          <YIcon height="20" name="delete-small" width="20" />
                        </span>
                      </div>
                    </template>
                  </draggable>

                  <div
                    v-if="selectedControlsModel.length === 0"
                    class="manual-builder__empty"
                  >
                    Добавьте элемент блока
                  </div>
                </div>
              </div>
            </section>

            <section
              class="manual-builder__panel manual-builder__inspector-panel"
            >
              <template v-if="selectedControl">
                <div class="manual-builder__panel-head">
                  <div>
                    <div class="manual-builder__panel-title">
                      Настройки элемента
                    </div>
                    <div class="manual-builder__panel-note">
                      {{ controlTypeLabels[selectedControl.type] }}
                    </div>
                  </div>
                </div>

                <div
                  class="manual-builder__panel-body manual-builder__panel-scroll"
                >
                  <div class="manual-builder__field">
                    <div class="manual-builder__label">Название элемента</div>
                    <YInput
                      v-model="selectedControl.label"
                      class="minor"
                      placeholder="Название"
                    />
                  </div>

                  <template v-if="selectedControl.type === 'numberInput'">
                    <div class="manual-builder__field">
                      <div class="manual-builder__label">Переменная</div>
                      <YBaseFilter
                        class="manual-builder__filter"
                        default-option="Не выбрано"
                        is-search
                        :model-value="String(selectedControl.variableId || '')"
                        :options="variableOptions"
                        @update:model-value="
                          value =>
                            setControlNumberField(
                              selectedControl,
                              'variableId',
                              value
                            )
                        "
                      />
                    </div>

                    <div class="manual-builder__grid-fields">
                      <div class="manual-builder__field">
                        <div class="manual-builder__label">По умолчанию</div>
                        <YInputNumber
                          v-model="selectedControl.defaultValue"
                          class="minor"
                          size="small"
                        />
                      </div>
                      <div class="manual-builder__field">
                        <div class="manual-builder__label">Мин</div>
                        <YInputNumber
                          v-model="selectedControl.min"
                          class="minor"
                          size="small"
                        />
                      </div>
                      <div class="manual-builder__field">
                        <div class="manual-builder__label">Макс</div>
                        <YInputNumber
                          v-model="selectedControl.max"
                          class="minor"
                          size="small"
                        />
                      </div>
                    </div>
                  </template>

                  <template v-else-if="selectedControl.type === 'watchValue'">
                    <div class="manual-builder__field">
                      <div class="manual-builder__label">Переменная</div>
                      <YBaseFilter
                        class="manual-builder__filter"
                        default-option="Не выбрано"
                        is-search
                        :model-value="String(selectedControl.variableId || '')"
                        :options="variableOptions"
                        @update:model-value="
                          value =>
                            setControlNumberField(
                              selectedControl,
                              'variableId',
                              value
                            )
                        "
                      />
                    </div>
                  </template>

                  <template v-else-if="selectedControl.type === 'button'">
                    <div class="manual-builder__field">
                      <div class="manual-builder__label">Цикл</div>
                      <YBaseFilter
                        class="manual-builder__filter"
                        default-option="Не выбрано"
                        is-search
                        :model-value="String(selectedControl.cycleId || '')"
                        :options="cycleOptions"
                        @update:model-value="
                          value =>
                            setControlNumberField(
                              selectedControl,
                              'cycleId',
                              value
                            )
                        "
                      />
                    </div>

                    <div class="manual-builder__grid-fields">
                      <div class="manual-builder__field">
                        <div class="manual-builder__label">Цвет</div>
                        <YInput
                          v-model="selectedControl.color"
                          class="minor"
                          placeholder="#2563eb"
                        />
                      </div>
                      <div class="manual-builder__field">
                        <div class="manual-builder__label">Цвет текста</div>
                        <YInput
                          v-model="selectedControl.textColor"
                          class="minor"
                          placeholder="#ffffff"
                        />
                      </div>
                    </div>

                    <ControlVariablePicker
                      :controls="numberInputControls"
                      :target="selectedControl"
                      @toggle="toggleControlVariable"
                    />
                  </template>

                  <template v-else-if="selectedControl.type === 'toggle'">
                    <div class="manual-builder__field">
                      <div class="manual-builder__label">Режим</div>
                      <YBaseFilter
                        v-model="selectedControl.mode"
                        class="manual-builder__filter"
                        default-option="Два цикла"
                        :options="toggleModeOptions"
                      />
                    </div>

                    <template v-if="selectedControl.mode === 'twoCycles'">
                      <div class="manual-builder__grid-fields">
                        <div class="manual-builder__field">
                          <div class="manual-builder__label">Цикл Вкл</div>
                          <YBaseFilter
                            class="manual-builder__filter"
                            default-option="Не выбрано"
                            is-search
                            :model-value="
                              String(selectedControl.onCycleId || '')
                            "
                            :options="cycleOptions"
                            @update:model-value="
                              value =>
                                setControlNumberField(
                                  selectedControl,
                                  'onCycleId',
                                  value
                                )
                            "
                          />
                        </div>
                        <div class="manual-builder__field">
                          <div class="manual-builder__label">Цикл Выкл</div>
                          <YBaseFilter
                            class="manual-builder__filter"
                            default-option="Не выбрано"
                            is-search
                            :model-value="
                              String(selectedControl.offCycleId || '')
                            "
                            :options="cycleOptions"
                            @update:model-value="
                              value =>
                                setControlNumberField(
                                  selectedControl,
                                  'offCycleId',
                                  value
                                )
                            "
                          />
                        </div>
                      </div>
                    </template>

                    <template
                      v-else-if="selectedControl.mode === 'singleCycle'"
                    >
                      <div class="manual-builder__field">
                        <div class="manual-builder__label">Цикл</div>
                        <YBaseFilter
                          class="manual-builder__filter"
                          default-option="Не выбрано"
                          is-search
                          :model-value="String(selectedControl.cycleId || '')"
                          :options="cycleOptions"
                          @update:model-value="
                            value =>
                              setControlNumberField(
                                selectedControl,
                                'cycleId',
                                value
                              )
                          "
                        />
                      </div>
                    </template>

                    <template v-else>
                      <div class="manual-builder__field">
                        <div class="manual-builder__label">
                          Переменная записи
                        </div>
                        <YBaseFilter
                          class="manual-builder__filter"
                          default-option="Не выбрано"
                          is-search
                          :model-value="
                            String(selectedControl.variableId || '')
                          "
                          :options="variableOptions"
                          @update:model-value="
                            value =>
                              setControlNumberField(
                                selectedControl,
                                'variableId',
                                value
                              )
                          "
                        />
                      </div>
                      <div class="manual-builder__grid-fields">
                        <div class="manual-builder__field">
                          <div class="manual-builder__label">Вкл</div>
                          <YInputNumber
                            v-model="selectedControl.onValue"
                            class="minor"
                            size="small"
                          />
                        </div>
                        <div class="manual-builder__field">
                          <div class="manual-builder__label">Выкл</div>
                          <YInputNumber
                            v-model="selectedControl.offValue"
                            class="minor"
                            size="small"
                          />
                        </div>
                      </div>
                    </template>

                    <ControlVariablePicker
                      v-if="selectedControl.mode !== 'writeVariable'"
                      :controls="numberInputControls"
                      :target="selectedControl"
                      @toggle="toggleControlVariable"
                    />

                    <label class="manual-builder__check">
                      <YCheckbox
                        v-model="selectedControl.defaultValue"
                        size="small"
                      />
                      <span>Включен по умолчанию</span>
                    </label>
                  </template>
                </div>
              </template>

              <div
                v-else
                class="manual-builder__panel-body manual-builder__panel-scroll"
              >
                <div class="manual-builder__empty">Выберите элемент блока</div>
              </div>
            </section>
          </template>

          <div v-else class="manual-builder__empty">
            Выберите или добавьте блок
          </div>
        </aside>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, onMounted, reactive, ref } from 'vue';
import draggable from 'vuedraggable';
import {
  Accordion as YAccordion,
  BaseFilter as YBaseFilter,
  Button as YButton,
  Checkbox as YCheckbox,
  Icon as YIcon,
  Input as YInput,
  InputNumber as YInputNumber,
  Search as YSearch,
  Textarea as YTextarea
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ManualModeBlockDashboard from '@/views/Production/ManualMode/components/ManualModeBlockDashboard.vue';
import useCyclesApi from '@/api/cycles';
import useVariablesApi from '@/api/variables';
import { useManualModeBlocksStore } from '@/stores/manual-mode-blocks';
import {
  DEFAULT_MANUAL_MODE_LAYOUT,
  MANUAL_MODE_WIDGET_LABELS,
  getManualModeBlockWidgetId,
  normalizeSavedManualModeLayout,
  type ManualModeLayoutItem
} from '@/views/Production/ManualMode/manual-mode-layout';
import type { ICycle } from '@/stores/interfaces/cycle';
import type { IVariable } from '@/stores/interfaces/variable';
import type {
  ManualModeBlock,
  ManualModeButtonControl,
  ManualModeControl,
  ManualModeControlType,
  ManualModeNumberInputControl,
  ManualModeToggleControl,
  ManualModeToggleMode
} from '@/api/manual-mode-blocks';
import { showMessage } from '@/utils';

defineOptions({ name: 'ManualModeEditorPage' });

type LayoutItem = ManualModeLayoutItem;

interface BlockDraft {
  name: string;
  description: string;
  controls: ManualModeControl[];
}

const controlTypeLabels: Record<ManualModeControlType, string> = {
  numberInput: 'Числовое поле',
  watchValue: 'Наблюдение',
  button: 'Кнопка',
  toggle: 'Тумблер'
};

const controlTypes: ManualModeControlType[] = [
  'numberInput',
  'watchValue',
  'button',
  'toggle'
];

const toggleModeOptions: Array<{ key: ManualModeToggleMode; value: string }> = [
  { key: 'twoCycles', value: 'Два цикла' },
  { key: 'singleCycle', value: 'Один цикл' },
  { key: 'writeVariable', value: 'Запись переменной' }
];

const ControlVariablePicker = defineComponent({
  name: 'ControlVariablePicker',
  props: {
    controls: {
      type: Array as () => ManualModeNumberInputControl[],
      required: true
    },
    target: {
      type: Object as () => ManualModeButtonControl | ManualModeToggleControl,
      required: true
    }
  },
  emits: ['toggle'],
  setup(props, { emit }) {
    return () =>
      h('div', { class: 'manual-builder__field' }, [
        h('div', { class: 'manual-builder__label' }, 'Передавать поля'),
        h(
          'div',
          { class: 'manual-builder__checks' },
          props.controls.length
            ? props.controls.map(control =>
                h('label', { class: 'manual-builder__check' }, [
                  h(YCheckbox, {
                    modelValue: (props.target.variableIds ?? []).includes(
                      control.variableId
                    ),
                    size: 'small',
                    onChange: () =>
                      emit('toggle', props.target, control.variableId)
                  }),
                  h('span', control.label)
                ])
              )
            : [
                h(
                  'span',
                  { class: 'manual-builder__hint' },
                  'Добавьте числовое поле, если циклу нужны значения'
                )
              ]
        )
      ]);
  }
});

const blocksStore = useManualModeBlocksStore();
const variablesApi = useVariablesApi();
const cyclesApi = useCyclesApi();

const isSaving = ref(false);
const dashboardLayout = ref<LayoutItem[]>(
  DEFAULT_MANUAL_MODE_LAYOUT.map(item => ({ ...item }))
);
const selectedWidgetId = ref<string | null>(null);
const selectedControlId = ref<string | null>(null);
const blockSearch = ref('');
const variableSearch = ref('');
const cycleSearch = ref('');
const variables = ref<IVariable[]>([]);
const cycles = ref<ICycle[]>([]);
const blockDrafts = reactive<Record<string, BlockDraft>>({});

const state = reactive({
  networkPressure: null as number | null,
  pistonPressure: 85 as number | null,
  rodPressure: 42 as number | null,
  calculatedPressure: 64 as number | null,
  setPressure: 72 as number | null,
  maxPressureSupport: 120,
  minPressureSupport: 20,
  isSupportEnabled: false,
  maxPressure: 200,
  maxForce: 50,
  toleranceValue: 5,
  upperLimitPressure: 210,
  upperLimitForce: 52,
  lowerLimitPressure: 10,
  lowerLimitForce: 5,
  isOnline: true,
  hydraulicPressure: 126,
  pressureChangeSpeed: 2.4,
  isHydraulic: false,
  alarmTime: new Date(),
  alarmEnabled: false,
  alarmSoundEnabled: true,
  timerTime: new Date(new Date().setHours(0, 0, 0, 0)),
  timerEnabled: false,
  timerSoundEnabled: true
});

const MAX_PRESSURE_TO_FORCE_RATIO = state.maxPressure / state.maxForce;

const roundManualValue = (value: number): number =>
  Number((Number.isFinite(value) ? value : 0).toFixed(3));

const updateMaxPressure = (value: number) => {
  const pressure = Number(value) || 0;
  state.maxPressure = pressure;
  state.maxForce = roundManualValue(pressure / MAX_PRESSURE_TO_FORCE_RATIO);
};

const updateMaxForce = (value: number) => {
  const force = Number(value) || 0;
  state.maxForce = force;
  state.maxPressure = roundManualValue(force * MAX_PRESSURE_TO_FORCE_RATIO);
};

const maxPressureModel = computed({
  get: () => state.maxPressure,
  set: updateMaxPressure
});

const maxForceModel = computed({
  get: () => state.maxForce,
  set: updateMaxForce
});

const normalizeQuery = (value: string) => value.trim().toLowerCase();

const getWidgetBaseLabel = (widgetId: string) =>
  MANUAL_MODE_WIDGET_LABELS[widgetId] ?? widgetId;

const getDraftTitle = (widgetId: string) =>
  blockDrafts[widgetId]?.name?.trim() || getWidgetBaseLabel(widgetId);

const filteredLayoutItems = computed(() => {
  const query = normalizeQuery(blockSearch.value);
  if (!query) return dashboardLayout.value;

  return dashboardLayout.value.filter(item =>
    `${getDraftTitle(item.i)} ${getWidgetBaseLabel(item.i)}`
      .toLowerCase()
      .includes(query)
  );
});

const availableWidgets = computed(() => {
  const activeIds = new Set(dashboardLayout.value.map(item => item.i));
  return DEFAULT_MANUAL_MODE_LAYOUT.filter(item => !activeIds.has(item.i));
});

const filteredVariables = computed(() => {
  const query = normalizeQuery(variableSearch.value);
  return variables.value
    .filter(variable =>
      query
        ? `${variable.name} ${variable.id}`.toLowerCase().includes(query)
        : true
    )
    .slice(0, 12);
});

const filteredCycles = computed(() => {
  const query = normalizeQuery(cycleSearch.value);
  return cycles.value
    .filter(cycle =>
      query ? `${cycle.name} ${cycle.id}`.toLowerCase().includes(query) : true
    )
    .slice(0, 12);
});

const variableOptions = computed(() => [
  { key: '', value: 'Не выбрано' },
  ...variables.value.map(variable => ({
    key: String(variable.id),
    value: variable.name
  }))
]);

const cycleOptions = computed(() => [
  { key: '', value: 'Не выбрано' },
  ...cycles.value.map(cycle => ({
    key: String(cycle.id),
    value: cycle.name
  }))
]);

const blockTitleMap = computed(() =>
  dashboardLayout.value.reduce<Record<string, string>>((titles, item) => {
    titles[item.i] = getDraftTitle(item.i);
    return titles;
  }, {})
);

const selectedDraft = computed(() =>
  selectedWidgetId.value ? blockDrafts[selectedWidgetId.value] : null
);

const selectedControlsModel = computed({
  get: () => selectedDraft.value?.controls ?? [],
  set: controls => {
    if (!selectedDraft.value) return;
    selectedDraft.value.controls = controls.map(cloneControl);
  }
});

const selectedControl = computed(() =>
  selectedControlsModel.value.find(
    control => control.id === selectedControlId.value
  )
);

const numberInputControls = computed(() =>
  selectedControlsModel.value.filter(
    (control): control is ManualModeNumberInputControl =>
      control.type === 'numberInput'
  )
);

const cloneControl = (control: ManualModeControl): ManualModeControl => ({
  ...control,
  ...('variableIds' in control
    ? { variableIds: [...(control.variableIds ?? [])] }
    : {})
});

const createControlId = (type: ManualModeControlType): string =>
  `${type}-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const getFirstVariableId = () => variables.value[0]?.id ?? 0;
const getFirstCycleId = () => cycles.value[0]?.id ?? 0;

const createControl = (type: ManualModeControlType): ManualModeControl => {
  const id = createControlId(type);

  if (type === 'numberInput') {
    return {
      id,
      type,
      label: 'Числовое поле',
      variableId: getFirstVariableId(),
      defaultValue: 0
    };
  }

  if (type === 'watchValue') {
    return {
      id,
      type,
      label: 'Наблюдаемое значение',
      variableId: getFirstVariableId()
    };
  }

  if (type === 'button') {
    return {
      id,
      type,
      label: 'Запуск',
      cycleId: getFirstCycleId(),
      variableIds: []
    };
  }

  return {
    id,
    type,
    label: 'Тумблер',
    mode: 'twoCycles',
    onCycleId: getFirstCycleId(),
    offCycleId: getFirstCycleId(),
    variableIds: [],
    defaultValue: false
  };
};

const getVariableName = (variableId?: number) =>
  variables.value.find(variable => variable.id === variableId)?.name ??
  (variableId ? `Переменная ${variableId}` : 'Не выбрано');

const getCycleName = (cycleId?: number) =>
  cycles.value.find(cycle => cycle.id === cycleId)?.name ??
  (cycleId ? `Цикл ${cycleId}` : 'Не выбрано');

const getControlSubtitle = (control: ManualModeControl) => {
  if (control.type === 'numberInput' || control.type === 'watchValue') {
    return getVariableName(control.variableId);
  }

  if (control.type === 'button') return getCycleName(control.cycleId);

  if (control.mode === 'writeVariable')
    return getVariableName(control.variableId);
  if (control.mode === 'singleCycle') return getCycleName(control.cycleId);

  return `${getCycleName(control.onCycleId)} / ${getCycleName(control.offCycleId)}`;
};

const ensureDraft = (widgetId: string, block?: ManualModeBlock) => {
  blockDrafts[widgetId] = {
    name:
      block?.name ??
      blockDrafts[widgetId]?.name ??
      getWidgetBaseLabel(widgetId),
    description:
      block?.description ??
      blockDrafts[widgetId]?.description ??
      'Системный блок ручного режима',
    controls: (block?.controls ?? blockDrafts[widgetId]?.controls ?? []).map(
      cloneControl
    )
  };
};

const isSystemBlock = (block: ManualModeBlock): boolean =>
  Boolean(getManualModeBlockWidgetId(block));

const getSystemWidgetId = (block: ManualModeBlock): string | null =>
  getManualModeBlockWidgetId(block);

const syncSelectedControl = () => {
  if (
    selectedControlId.value &&
    selectedControlsModel.value.some(
      control => control.id === selectedControlId.value
    )
  ) {
    return;
  }

  selectedControlId.value = selectedControlsModel.value[0]?.id ?? null;
};

const handleLayoutUserChange = (layout: LayoutItem[]) => {
  dashboardLayout.value = layout.map(item => ({ ...item }));
  dashboardLayout.value.forEach(item => ensureDraft(item.i));

  if (
    selectedWidgetId.value &&
    dashboardLayout.value.some(item => item.i === selectedWidgetId.value)
  ) {
    syncSelectedControl();
    return;
  }

  selectedWidgetId.value = dashboardLayout.value[0]?.i ?? null;
  syncSelectedControl();
};

const selectWidget = (widgetId: string) => {
  ensureDraft(widgetId);
  selectedWidgetId.value = widgetId;
  syncSelectedControl();
};

const addWidget = (widgetId: string) => {
  if (dashboardLayout.value.some(item => item.i === widgetId)) {
    selectWidget(widgetId);
    return;
  }

  const baseItem = DEFAULT_MANUAL_MODE_LAYOUT.find(item => item.i === widgetId);
  if (!baseItem) return;

  const y = dashboardLayout.value.reduce(
    (max, item) => Math.max(max, item.y + item.h),
    0
  );

  dashboardLayout.value = [...dashboardLayout.value, { ...baseItem, y }];
  ensureDraft(widgetId);
  selectWidget(widgetId);
};

const removeWidget = (widgetId: string) => {
  dashboardLayout.value = dashboardLayout.value.filter(
    item => item.i !== widgetId
  );

  if (selectedWidgetId.value === widgetId) {
    selectedWidgetId.value = dashboardLayout.value[0]?.i ?? null;
    syncSelectedControl();
  }
};

const selectControl = (controlId: string) => {
  selectedControlId.value = controlId;
};

const addControl = (type: ManualModeControlType) => {
  if (!selectedDraft.value) return;

  const control = createControl(type);
  selectedDraft.value.controls.push(control);
  selectedControlId.value = control.id;
};

const removeControl = (controlId: string) => {
  if (!selectedDraft.value) return;

  selectedDraft.value.controls = selectedDraft.value.controls.filter(
    control => control.id !== controlId
  );
  syncSelectedControl();
};

const setControlNumberField = (
  control: ManualModeControl,
  field: 'variableId' | 'cycleId' | 'onCycleId' | 'offCycleId',
  value: string | number
) => {
  const parsed = Number(value);
  (control as unknown as Record<string, number>)[field] = Number.isFinite(
    parsed
  )
    ? parsed
    : 0;
};

const toggleControlVariable = (
  control: ManualModeButtonControl | ManualModeToggleControl,
  variableId: number
) => {
  const ids = new Set(control.variableIds ?? []);
  if (ids.has(variableId)) ids.delete(variableId);
  else ids.add(variableId);

  control.variableIds = Array.from(ids);
};

const applyVariableToSelectedControl = (variableId: number) => {
  if (!selectedControl.value) return;

  if (
    selectedControl.value.type === 'numberInput' ||
    selectedControl.value.type === 'watchValue' ||
    (selectedControl.value.type === 'toggle' &&
      selectedControl.value.mode === 'writeVariable')
  ) {
    setControlNumberField(selectedControl.value, 'variableId', variableId);
  }
};

const applyCycleToSelectedControl = (cycleId: number) => {
  if (!selectedControl.value) return;

  if (selectedControl.value.type === 'button') {
    setControlNumberField(selectedControl.value, 'cycleId', cycleId);
    return;
  }

  if (selectedControl.value.type !== 'toggle') return;

  if (selectedControl.value.mode === 'singleCycle') {
    setControlNumberField(selectedControl.value, 'cycleId', cycleId);
    return;
  }

  if (selectedControl.value.mode === 'twoCycles') {
    if (!selectedControl.value.onCycleId) {
      setControlNumberField(selectedControl.value, 'onCycleId', cycleId);
      return;
    }

    setControlNumberField(selectedControl.value, 'offCycleId', cycleId);
  }
};

const normalizeControlsForPayload = (
  controls: ManualModeControl[]
): ManualModeControl[] =>
  controls.map(control => {
    if (control.type === 'numberInput') {
      return {
        id: control.id,
        type: control.type,
        label: control.label.trim(),
        variableId: control.variableId,
        defaultValue: control.defaultValue,
        min: control.min,
        max: control.max
      };
    }

    if (control.type === 'watchValue') {
      return {
        id: control.id,
        type: control.type,
        label: control.label.trim(),
        variableId: control.variableId
      };
    }

    if (control.type === 'button') {
      return {
        id: control.id,
        type: control.type,
        label: control.label.trim(),
        color: control.color?.trim() || undefined,
        textColor: control.textColor?.trim() || undefined,
        cycleId: control.cycleId,
        variableIds: Array.from(new Set(control.variableIds ?? []))
      };
    }

    if (control.mode === 'writeVariable') {
      return {
        id: control.id,
        type: control.type,
        label: control.label.trim(),
        mode: control.mode,
        variableId: control.variableId,
        onValue: control.onValue ?? 1,
        offValue: control.offValue ?? 0,
        defaultValue: control.defaultValue === true
      };
    }

    if (control.mode === 'singleCycle') {
      return {
        id: control.id,
        type: control.type,
        label: control.label.trim(),
        mode: control.mode,
        cycleId: control.cycleId,
        variableIds: Array.from(new Set(control.variableIds ?? [])),
        defaultValue: control.defaultValue === true
      };
    }

    return {
      id: control.id,
      type: control.type,
      label: control.label.trim(),
      mode: 'twoCycles',
      onCycleId: control.onCycleId,
      offCycleId: control.offCycleId,
      variableIds: Array.from(new Set(control.variableIds ?? [])),
      defaultValue: control.defaultValue === true
    };
  });

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const validateControl = (control: ManualModeControl, blockName: string) => {
  if (!control.label.trim()) {
    showMessage('', `В блоке "${blockName}" есть элемент без названия`, 'w');
    return false;
  }

  if (
    (control.type === 'numberInput' || control.type === 'watchValue') &&
    (!Number.isInteger(control.variableId) || control.variableId < 1)
  ) {
    showMessage('', `Выберите переменную для "${control.label}"`, 'w');
    return false;
  }

  if (
    control.type === 'button' &&
    (!Number.isInteger(control.cycleId) || control.cycleId < 1)
  ) {
    showMessage('', `Выберите цикл для кнопки "${control.label}"`, 'w');
    return false;
  }

  if (control.type !== 'toggle') return true;

  if (
    control.mode === 'twoCycles' &&
    (!Number.isInteger(control.onCycleId) ||
      control.onCycleId < 1 ||
      !Number.isInteger(control.offCycleId) ||
      control.offCycleId < 1)
  ) {
    showMessage('', `Выберите циклы для тумблера "${control.label}"`, 'w');
    return false;
  }

  if (
    control.mode === 'singleCycle' &&
    (!Number.isInteger(control.cycleId) || control.cycleId < 1)
  ) {
    showMessage('', `Выберите цикл для тумблера "${control.label}"`, 'w');
    return false;
  }

  if (
    control.mode === 'writeVariable' &&
    (!Number.isInteger(control.variableId) || control.variableId < 1)
  ) {
    showMessage(
      '',
      `Выберите переменную записи для тумблера "${control.label}"`,
      'w'
    );
    return false;
  }

  return true;
};

const validateBeforeSave = () => {
  for (const item of dashboardLayout.value) {
    const draft = blockDrafts[item.i];
    const blockName = draft?.name?.trim();

    if (!blockName) {
      showMessage('', 'Название блока не может быть пустым', 'w');
      selectedWidgetId.value = item.i;
      return false;
    }

    for (const control of draft.controls) {
      if (!validateControl(control, blockName)) {
        selectedWidgetId.value = item.i;
        selectedControlId.value = control.id;
        return false;
      }
    }
  }

  return true;
};

const loadLayout = async () => {
  try {
    const [blocks, variablesList, cyclesList] = await Promise.all([
      blocksStore.fetchBlocks(),
      variablesApi.fetchVariables(),
      cyclesApi.fetchCycles()
    ]);
    const savedLayout = normalizeSavedManualModeLayout(blocks);

    variables.value = variablesList;
    cycles.value = cyclesList;
    blocks.filter(isSystemBlock).forEach(block => {
      const widgetId = getSystemWidgetId(block);
      if (widgetId) ensureDraft(widgetId, block);
    });
    DEFAULT_MANUAL_MODE_LAYOUT.forEach(item => ensureDraft(item.i));

    dashboardLayout.value = savedLayout.length
      ? savedLayout
      : DEFAULT_MANUAL_MODE_LAYOUT.map(item => ({ ...item }));
    selectedWidgetId.value = dashboardLayout.value[0]?.i ?? null;
    syncSelectedControl();
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось загрузить блоки ручного режима'),
      'e'
    );
  }
};

const saveLayout = async () => {
  if (isSaving.value) return;
  if (!validateBeforeSave()) return;

  isSaving.value = true;

  try {
    const blocks = blocksStore.allBlocks;
    const activeWidgetIds = new Set(dashboardLayout.value.map(item => item.i));
    const existingByWidget = new Map<string, ManualModeBlock>();
    const duplicateSystemBlockIds = new Set<number>();

    blocks.filter(isSystemBlock).forEach(block => {
      const widgetId = getSystemWidgetId(block);
      if (widgetId && !existingByWidget.has(widgetId)) {
        existingByWidget.set(widgetId, block);
      } else if (widgetId) {
        duplicateSystemBlockIds.add(block.id);
      }
    });

    for (const item of dashboardLayout.value) {
      const existing = existingByWidget.get(item.i);
      const draft = blockDrafts[item.i];
      const payload = {
        name: draft.name.trim(),
        description: draft.description.trim() || null,
        layout: { ...item },
        controls: normalizeControlsForPayload(draft.controls)
      };

      if (existing) {
        await blocksStore.updateBlock(existing.id, payload);
      } else {
        await blocksStore.createBlock(payload);
      }
    }

    for (const block of blocks.filter(isSystemBlock)) {
      const widgetId = getSystemWidgetId(block);
      if (
        widgetId &&
        (!activeWidgetIds.has(widgetId) ||
          duplicateSystemBlockIds.has(block.id))
      ) {
        await blocksStore.deleteBlock(block.id);
      }
    }

    showMessage('', 'Панель ручного режима сохранена', 's');
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось сохранить панель ручного режима'),
      'e'
    );
  } finally {
    isSaving.value = false;
  }
};

const handleStop = () => {};
const handleUp = () => {};
const handleDown = () => {};

onMounted(loadLayout);
</script>

<style scoped>
.manual-builder :deep(.base-page__content) {
  min-width: 0;
}

.manual-builder__layout {
  display: grid;
  grid-template-columns: 280px minmax(720px, 1fr) 420px;
  gap: 12px;
  align-items: start;
}

.manual-builder__left,
.manual-builder__center,
.manual-builder__right {
  min-width: 0;
}

.manual-builder__left,
.manual-builder__right,
.manual-builder__center {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.manual-builder__center {
  overflow-x: auto;
}

.manual-builder__left,
.manual-builder__right {
  height: calc(100vh - 126px);
  max-height: calc(100vh - 126px);
}

.manual-builder__left {
  overflow: hidden;
}

.manual-builder__right {
  overflow: hidden;
}

.manual-builder__panel,
.manual-builder__toolbar {
  border: 1px solid #dbe4f0;
  border-radius: 6px;
  background: #fff;
}

.manual-builder__panel {
  padding: 12px;
}

.manual-builder__panel--split {
  overflow: hidden;
}

.manual-builder__accordion {
  --background: #fff;
  padding: 0;
  background: #fff;
}

.manual-builder__left > .manual-builder__accordion {
  flex: 0 0 auto;
  min-height: 0;
  overflow: hidden;
}

.manual-builder__left > .manual-builder__accordion[open] {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.manual-builder__accordion-summary {
  min-width: 0;
}

.manual-builder__accordion-content {
  display: flex;
  flex-direction: column;
  flex: 1 1 0;
  min-height: 0;
  padding: 0 12px 12px;
  background: #fff;
  overflow: hidden;
}

.manual-builder__accordion-content--split {
  max-height: none;
}

.manual-builder__accordion :deep(summary.accordion-yui-kit__summary) {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px;
  background: #fff;
  list-style: none;
  cursor: pointer;
}

.manual-builder__accordion :deep(summary.accordion-yui-kit__summary::marker) {
  content: '';
}

.manual-builder__accordion
  :deep(summary.accordion-yui-kit__summary::-webkit-details-marker) {
  display: none;
}

.manual-builder__accordion :deep(.chevron-up),
.manual-builder__accordion[open] :deep(.chevron-down) {
  display: none;
}

.manual-builder__accordion[open] :deep(.chevron-up) {
  display: block;
}

.manual-builder__toolbar,
.manual-builder__panel-head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.manual-builder__toolbar {
  padding: 14px;
}

.manual-builder__title,
.manual-builder__panel-title {
  font-size: 15px;
  font-weight: 700;
  color: #1f2937;
}

.manual-builder__subtitle,
.manual-builder__panel-note,
.manual-builder__hint {
  margin-top: 4px;
  font-size: 12px;
  color: #64748b;
}

.manual-builder__inspector-panel {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.manual-builder__panel-body {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.manual-builder__panel-body > .manual-builder__field:first-child,
.manual-builder__panel-body > .manual-builder__empty:first-child {
  margin-top: 0;
}

.manual-builder__search {
  margin-top: 10px;
  flex: 0 0 auto;
}

.manual-builder__panel-scroll {
  flex: 1 1 0;
  min-height: 0;
  margin-top: 10px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
}

.manual-builder__block-list,
.manual-builder__palette,
.manual-builder__control-list,
.manual-builder__checks {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.manual-builder__checks {
  margin-top: 10px;
}

.manual-builder__compact-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 42px;
  padding: 7px 9px;
  border: 1px solid #dbe4f0;
  border-radius: 6px;
  background: #fff;
  color: #1f2937;
  font: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
  -webkit-user-select: none;
  user-select: none;
}

.manual-builder__control-row {
  justify-content: flex-start;
}

.manual-builder__compact-row--active,
.manual-builder__control-row--active {
  border-color: #2563eb;
  background: #eff6ff;
}

.manual-builder__control-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.manual-builder__control-text strong {
  font-size: 13px;
  font-weight: 700;
  line-height: 1.25;
}

.manual-builder__control-text small {
  font-size: 11px;
  color: #64748b;
}

.manual-builder__palette {
  padding-top: 10px;
  border-top: 1px solid #e5edf6;
}

.manual-builder__section-label {
  font-size: 12px;
  font-weight: 700;
  color: #334155;
}

.manual-builder__compact-row-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.manual-builder__compact-row-title {
  overflow: hidden;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.25;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.manual-builder__compact-row-meta {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.manual-builder__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 12px;
}

.manual-builder__label {
  font-size: 12px;
  font-weight: 700;
  color: #334155;
}

.manual-builder__textarea {
  min-height: 74px;
}

.manual-builder__add-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.manual-builder__drag,
.manual-builder__icon-button {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border: none;
  background: transparent;
  color: #64748b;
}

.manual-builder__drag {
  cursor: grab;
  -webkit-user-select: none;
  user-select: none;
}

.manual-builder__drag:active {
  cursor: grabbing;
}

.manual-builder__icon-button {
  cursor: pointer;
}

.manual-builder__icon-button:hover {
  color: #dc2626;
}

.manual-builder__grid-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.manual-builder__grid-fields > .manual-builder__field:only-child {
  grid-column: 1 / -1;
}

.manual-builder__filter {
  width: 100%;
}

.manual-builder__check {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #334155;
}

.manual-builder__empty {
  margin-top: 10px;
  padding: 16px;
  border: 1px dashed #cbd5e1;
  color: #94a3b8;
  font-size: 13px;
  text-align: center;
  background: #f8fafc;
}

@media (max-width: 1360px) {
  .manual-builder__layout {
    grid-template-columns: 260px minmax(680px, 1fr);
  }

  .manual-builder__right {
    grid-column: 1 / -1;
    height: auto;
    max-height: none;
    overflow: visible;
  }

  .manual-builder__right .manual-builder__inspector-panel,
  .manual-builder__right .manual-builder__panel-body {
    flex: 0 1 auto;
  }

  .manual-builder__right .manual-builder__panel-scroll {
    flex: 0 1 auto;
    min-height: auto;
    overflow: visible;
  }
}
</style>
