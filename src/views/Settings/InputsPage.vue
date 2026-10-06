<template>
  <BasePage class="plc-inputs-page" data-testid="PlcInputsPage">
    <template #title>Входы ПЛК</template>

    <template #default>
      <div class="plc-inputs-page__toolbar">
        <div class="plc-inputs-page__selector">
          <span class="plc-inputs-page__label">ПЛК</span>
          <YBaseFilter
            v-model="selectedPlcKey"
            class="plc-inputs-page__plc-filter"
            data-testid="PlcInputsPage-Plc"
            default-option="ПЛК не выбрана"
            :disabled="!plcOptions.length"
            is-search
            :options="plcOptions"
            title="ПЛК"
          />
        </div>

        <YButton
          class="plc-inputs-page__refresh"
          data-testid="PlcInputsPage-Refresh"
          :size="SizesEnum.small"
          :disabled="!selectedPlcId || isLoadingInputs || isLoadingValues"
          title="Обновить значения входов"
          @click="() => refreshInputValues()"
        >
          <template #left-icon>
            <YIcon :name="IconNameEnum.reset" :height="16" :width="16" />
          </template>
          Обновить
        </YButton>
      </div>

      <div
        v-if="!plcOptions.length && !isLoadingPlcs"
        class="plc-inputs-page__empty"
      >
        ПЛК не найдены
      </div>

      <div v-else class="plc-inputs-page__content">
        <section class="plc-inputs-page__list" aria-label="Входы ПЛК">
          <YTableNew
            class="plc-inputs-page__table"
            is-show-vertical-scroll
            @unmount-scroll="() => {}"
          >
            <template #head>
              <YHeadTableRowNew>
                <YTableTh
                  class="plc-inputs-page__th plc-inputs-page__cell plc-inputs-page__number"
                >
                  №
                </YTableTh>
                <YTableTh class="plc-inputs-page__th plc-inputs-page__cell">
                  Датчик
                </YTableTh>
                <YTableTh
                  class="plc-inputs-page__th plc-inputs-page__cell plc-inputs-page__type"
                >
                  Вид
                </YTableTh>
                <YTableTh
                  class="plc-inputs-page__th plc-inputs-page__cell plc-inputs-page__state"
                >
                  Текущее состояние
                </YTableTh>
              </YHeadTableRowNew>
            </template>

            <template #body>
              <YTableRowNew
                v-for="input in inputs"
                :key="input.id"
                class="plc-inputs-page__row"
                :class="{
                  'plc-inputs-page__row_active': selectedInputId === input.id
                }"
                :data-testid="`PlcInputsPage-Row-${input.id}`"
                @click="selectInput(input.id)"
              >
                <YTableTd
                  class="plc-inputs-page__td plc-inputs-page__cell plc-inputs-page__number"
                >
                  {{ input.systemNumber }}
                </YTableTd>

                <YTableTd class="plc-inputs-page__td plc-inputs-page__cell">
                  <div class="plc-inputs-page__input-name">
                    {{ input.name }}
                  </div>
                  <div
                    v-if="input.description"
                    class="plc-inputs-page__input-description"
                  >
                    {{ input.description }}
                  </div>
                </YTableTd>

                <YTableTd
                  class="plc-inputs-page__td plc-inputs-page__cell plc-inputs-page__type"
                >
                  {{ inputTypeLabel(input) }}
                </YTableTd>

                <YTableTd
                  class="plc-inputs-page__td plc-inputs-page__cell plc-inputs-page__state"
                >
                  <span :class="currentValueClass(input)">
                    {{ currentValueLabel(input) }}
                  </span>
                </YTableTd>
              </YTableRowNew>
            </template>
          </YTableNew>

          <div
            v-if="!inputs.length && !isLoadingInputs"
            class="plc-inputs-page__empty plc-inputs-page__empty_table"
          >
            Входы не найдены
          </div>
        </section>

        <aside
          class="plc-inputs-page__configuration"
          aria-label="Параметры входа"
        >
          <template v-if="selectedInput">
            <h2 class="plc-inputs-page__configuration-title">
              {{ selectedInput.name }}
            </h2>

            <div class="plc-inputs-page__field">
              <label class="plc-inputs-page__label" for="plc-input-name"
                >Название</label
              >
              <YInput
                id="plc-input-name"
                v-model="configurationForm.name"
                class="minor"
                data-testid="PlcInputsPage-Name"
                placeholder="Название датчика"
              />
            </div>

            <div
              v-if="selectedInput.inputType === 'universal'"
              class="plc-inputs-page__field"
            >
              <span class="plc-inputs-page__label">Режим входа</span>
              <div
                class="plc-inputs-page__mode"
                role="group"
                aria-label="Режим входа"
              >
                <button
                  type="button"
                  :class="{
                    'plc-inputs-page__mode-button_active':
                      configurationForm.universalOperationMode === 'analog'
                  }"
                  class="plc-inputs-page__mode-button"
                  @click="configurationForm.universalOperationMode = 'analog'"
                >
                  Аналоговый
                </button>
                <button
                  type="button"
                  :class="{
                    'plc-inputs-page__mode-button_active':
                      configurationForm.universalOperationMode === 'discrete'
                  }"
                  class="plc-inputs-page__mode-button"
                  @click="configurationForm.universalOperationMode = 'discrete'"
                >
                  Дискретный
                </button>
              </div>
            </div>

            <template v-if="isUniversalAnalogMode">
              <div class="plc-inputs-page__field">
                <label class="plc-inputs-page__label">Тип датчика</label>
                <YBaseFilter
                  v-model="selectedSensorTypeKey"
                  class="plc-inputs-page__configuration-filter"
                  default-option="Выберите тип датчика"
                  is-search
                  :options="sensorTypeOptions"
                  title="Тип датчика"
                />
              </div>

              <div class="plc-inputs-page__field-grid">
                <div class="plc-inputs-page__field">
                  <label class="plc-inputs-page__label" for="plc-input-lower"
                    >Нижняя граница</label
                  >
                  <YInputNumber
                    id="plc-input-lower"
                    v-model="configurationForm.measurementLowerBound"
                    class="minor plc-inputs-page__configuration-number"
                    input-message=""
                    :step="0.1"
                  />
                </div>
                <div class="plc-inputs-page__field">
                  <label class="plc-inputs-page__label" for="plc-input-upper"
                    >Верхняя граница</label
                  >
                  <YInputNumber
                    id="plc-input-upper"
                    v-model="configurationForm.measurementUpperBound"
                    class="minor plc-inputs-page__configuration-number"
                    input-message=""
                    :step="0.1"
                  />
                </div>
              </div>

              <div class="plc-inputs-page__field">
                <label class="plc-inputs-page__label" for="plc-input-filter"
                  >Сглаживание, с</label
                >
                <YInputNumber
                  id="plc-input-filter"
                  v-model="configurationForm.filterTimeConstant"
                  class="minor plc-inputs-page__configuration-number"
                  input-message=""
                  :max="60"
                  :min="0.01"
                  :step="0.01"
                />
              </div>
            </template>

            <div
              v-if="isUniversalDiscreteMode"
              class="plc-inputs-page__field-grid"
            >
              <div class="plc-inputs-page__field">
                <label class="plc-inputs-page__label" for="plc-input-zero"
                  >Уровень выключения, В</label
                >
                <YInputNumber
                  id="plc-input-zero"
                  v-model="configurationForm.logicZeroLevel"
                  class="minor plc-inputs-page__configuration-number"
                  input-message=""
                  :max="8"
                  :min="1"
                  :step="0.1"
                />
              </div>
              <div class="plc-inputs-page__field">
                <label class="plc-inputs-page__label" for="plc-input-one"
                  >Уровень срабатывания, В</label
                >
                <YInputNumber
                  id="plc-input-one"
                  v-model="configurationForm.logicOneLevel"
                  class="minor plc-inputs-page__configuration-number"
                  input-message=""
                  :max="9"
                  :min="2"
                  :step="0.1"
                />
              </div>
            </div>

            <div class="plc-inputs-page__field">
              <label class="plc-inputs-page__label" for="plc-input-description"
                >Описание</label
              >
              <YTextarea
                id="plc-input-description"
                v-model="configurationForm.description"
                class="plc-inputs-page__textarea"
                data-testid="PlcInputsPage-Description"
                placeholder="Что показывает этот датчик"
                :type="TextareaTypeEnum.minor"
              />
            </div>

            <div
              v-if="canConfigureDebounce(selectedInput)"
              class="plc-inputs-page__field"
            >
              <label class="plc-inputs-page__label" for="plc-input-debounce"
                >Задержка, мс</label
              >
              <YInputNumber
                id="plc-input-debounce"
                v-model="configurationForm.debounceTime"
                class="minor plc-inputs-page__configuration-number"
                input-message=""
                data-testid="PlcInputsPage-Debounce"
                :max="255"
                :min="0"
                :step="1"
              />
            </div>

            <div
              v-if="canConfigureInversion(selectedInput)"
              class="plc-inputs-page__field"
            >
              <span class="plc-inputs-page__label">Инвертировать сигнал</span>
              <div class="plc-inputs-page__switch" @click.stop>
                <OnOffSwitch v-model="configurationForm.inversion" />
              </div>
            </div>

            <div class="plc-inputs-page__configuration-actions">
              <YButton
                data-testid="PlcInputsPage-Save"
                :disabled="
                  isSavingConfiguration || !configurationForm.name.trim()
                "
                @click="saveInputConfiguration"
              >
                Сохранить
              </YButton>
            </div>
          </template>

          <div
            v-else
            class="plc-inputs-page__empty plc-inputs-page__empty_configuration"
          >
            Выберите датчик
          </div>
        </aside>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import {
  BaseFilter as YBaseFilter,
  Button as YButton,
  HeadTableRowNew as YHeadTableRowNew,
  Icon as YIcon,
  IconNameEnum,
  Input as YInput,
  InputNumber as YInputNumber,
  SizesEnum,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  Textarea as YTextarea,
  TextareaTypeEnum
} from '@pksep/yui';
import useIOApi from '@/api/io';
import usePlcApi from '@/api/plc';
import BasePage from '@/components/BasePage/BasePage.vue';
import { usePlcStore } from '@/stores/plc';
import type {
  IPlcInput,
  IPlcInputCurrentValue,
  IPlcInputUpdatePayload
} from '@/stores/interfaces/io';
import OnOffSwitch from '@/UI/OnOffSwitch/OnOffSwitch.vue';
import { showMessage } from '@/utils';

defineOptions({ name: 'InputsPage' });

const ioApi = useIOApi();
const plcApi = usePlcApi();
const plcStore = usePlcStore();

const inputs = ref<IPlcInput[]>([]);
const currentValues = ref<IPlcInputCurrentValue[]>([]);
const selectedPlcId = ref<number | null>(null);
const selectedInputId = ref<number | null>(null);
const isLoadingPlcs = ref(false);
const isLoadingInputs = ref(false);
const isLoadingValues = ref(false);
const isSavingConfiguration = ref(false);

const configurationForm = reactive({
  name: '',
  description: '',
  debounceTime: null as number | null,
  inversion: false,
  universalOperationMode: 'discrete' as 'analog' | 'discrete',
  sensorType: null as number | null,
  filterTimeConstant: null as number | null,
  measurementLowerBound: null as number | null,
  measurementUpperBound: null as number | null,
  logicZeroLevel: null as number | null,
  logicOneLevel: null as number | null
});

const sensorTypeLabels = [
  '0–300 кОм',
  '0–10 В',
  '4–20 мА',
  'Pt500 (α = 0,00385)',
  '500П (α = 0,00391)',
  'Cu500 (α = 0,00426)',
  '500М (α = 0,00428)',
  'Ni500 (α = 0,00617)',
  'Cu1000 (α = 0,00426)',
  '1000М (α = 0,00428)',
  'Pt1000 (α = 0,00385)',
  '1000П (α = 0,00391)',
  'Ni1000 (α = 0,00617)',
  'NTC1008, 2 кОм',
  'NTC8016, 3 кОм',
  'NTC8016, 5 кОм',
  'NTC8016, 10 кОм',
  'NTC8018, 30 кОм',
  'NTC2901, 50 кОм',
  'NTC3435, 10 кОм',
  'NTC3977, 10 кОм',
  'KTY82-110',
  'KTY82-120',
  'KTY82-121',
  'KTY82-122',
  'KTY82-150',
  'KTY82-151',
  'KTY82-152'
];
const sensorTypeOptions = sensorTypeLabels.map((value, key) => ({
  key: String(key),
  value
}));

const plcOptions = computed(() =>
  plcStore.allPlcs.map(plc => ({ key: String(plc.id), value: plc.name }))
);
const currentValuesByInputId = computed(
  () => new Map(currentValues.value.map(value => [value.inputId, value]))
);
const selectedInput = computed(
  () => inputs.value.find(input => input.id === selectedInputId.value) ?? null
);
const isUniversalAnalogMode = computed(
  () =>
    selectedInput.value?.inputType === 'universal' &&
    configurationForm.universalOperationMode === 'analog'
);
const isUniversalDiscreteMode = computed(
  () =>
    selectedInput.value?.inputType === 'universal' &&
    configurationForm.universalOperationMode === 'discrete'
);
const selectedSensorTypeKey = computed({
  get: () =>
    configurationForm.sensorType === null
      ? ''
      : String(configurationForm.sensorType),
  set: value => {
    const nextValue = Array.isArray(value) ? value[0] : value;
    configurationForm.sensorType = nextValue === '' ? null : Number(nextValue);
  }
});
const selectedPlcKey = computed({
  get: () => (selectedPlcId.value === null ? '' : String(selectedPlcId.value)),
  set: value => {
    const nextValue = Array.isArray(value) ? value[0] : value;
    selectedPlcId.value = nextValue ? Number(nextValue) : null;
  }
});

const getErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message ? error.message : fallback;

const inputTypeLabel = (input: IPlcInput): string => {
  if (input.inputType === 'universal') {
    return input.universalOperationMode === 'analog' ? 'Измерение' : 'Датчик';
  }

  return input.inputType === 'fast-discrete' ? 'Быстрый датчик' : 'Датчик';
};

const currentValueLabel = (input: IPlcInput): string => {
  const value = currentValuesByInputId.value.get(input.id);
  if (!value) return 'Нет данных';

  if (typeof value.value === 'number') {
    return new Intl.NumberFormat('ru-RU', {
      maximumFractionDigits: 3
    }).format(value.value);
  }

  if (value.active === true) return 'Сработал';
  if (value.active === false) return 'Не сработал';
  return 'Нет данных';
};

const currentValueClass = (input: IPlcInput): string => {
  const value = currentValuesByInputId.value.get(input.id);
  if (!value || (value.value === null && value.active === null)) {
    return 'plc-inputs-page__state_unknown';
  }
  if (value.active === true) return 'plc-inputs-page__state_active';
  if (value.active === false) return 'plc-inputs-page__state_inactive';
  return 'plc-inputs-page__state_default';
};

const canConfigureDebounce = (input: IPlcInput): boolean =>
  input.inputType !== 'universal' ||
  configurationForm.universalOperationMode === 'discrete';

const canConfigureInversion = (input: IPlcInput): boolean =>
  input.inversionRegister !== null;

const updateConfigurationForm = (input: IPlcInput | null): void => {
  configurationForm.name = input?.name ?? '';
  configurationForm.description = input?.description ?? '';
  configurationForm.debounceTime = input?.debounceTime ?? null;
  configurationForm.inversion = input?.inversion ?? false;
  configurationForm.universalOperationMode =
    input?.universalOperationMode ?? 'discrete';
  configurationForm.sensorType = input?.sensorType ?? null;
  configurationForm.filterTimeConstant = input?.filterTimeConstant ?? null;
  configurationForm.measurementLowerBound =
    input?.measurementLowerBound ?? null;
  configurationForm.measurementUpperBound =
    input?.measurementUpperBound ?? null;
  configurationForm.logicZeroLevel = input?.logicZeroLevel ?? null;
  configurationForm.logicOneLevel = input?.logicOneLevel ?? null;
};

const selectInput = (inputId: number): void => {
  selectedInputId.value = inputId;
};

const loadPlcs = async (): Promise<void> => {
  if (isLoadingPlcs.value) return;

  isLoadingPlcs.value = true;
  try {
    const plcs = await plcApi.fetchPlcs();
    plcStore.setPlcs(plcs);

    if (!plcs.some(plc => plc.id === selectedPlcId.value)) {
      selectedPlcId.value = plcs[0]?.id ?? null;
    }
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось загрузить ПЛК'), 'e');
  } finally {
    isLoadingPlcs.value = false;
  }
};

const refreshInputValues = async (showError = true): Promise<void> => {
  if (!selectedPlcId.value || isLoadingValues.value) return;

  isLoadingValues.value = true;
  try {
    currentValues.value = await ioApi.fetchPlcInputValues(selectedPlcId.value);
  } catch (error) {
    currentValues.value = [];
    if (showError) {
      showMessage(
        '',
        getErrorMessage(error, 'Не удалось прочитать значения входов'),
        'e'
      );
    }
  } finally {
    isLoadingValues.value = false;
  }
};

const loadInputs = async (): Promise<void> => {
  if (!selectedPlcId.value || isLoadingInputs.value) return;

  isLoadingInputs.value = true;
  currentValues.value = [];
  selectedInputId.value = null;

  try {
    const inputList = await ioApi.fetchPlcInputs(selectedPlcId.value);
    inputs.value = inputList;
    selectedInputId.value = inputList[0]?.id ?? null;
    await refreshInputValues(false);
  } catch (error) {
    inputs.value = [];
    showMessage('', getErrorMessage(error, 'Не удалось загрузить входы'), 'e');
  } finally {
    isLoadingInputs.value = false;
  }
};

const saveInputConfiguration = async (): Promise<void> => {
  if (
    !selectedPlcId.value ||
    !selectedInput.value ||
    isSavingConfiguration.value
  ) {
    return;
  }

  const input = selectedInput.value;
  const payload: IPlcInputUpdatePayload = {
    name: configurationForm.name.trim(),
    description: configurationForm.description
  };

  if (canConfigureDebounce(input) && configurationForm.debounceTime !== null) {
    payload.debounceTime = configurationForm.debounceTime;
  }

  if (canConfigureInversion(input)) {
    payload.inversion = configurationForm.inversion;
  }

  if (input.inputType === 'universal') {
    payload.universalOperationMode = configurationForm.universalOperationMode;

    if (isUniversalAnalogMode.value) {
      if (
        configurationForm.sensorType === null ||
        configurationForm.filterTimeConstant === null ||
        configurationForm.measurementLowerBound === null ||
        configurationForm.measurementUpperBound === null
      ) {
        showMessage('', 'Заполните параметры аналогового датчика', 'w');
        return;
      }
      if (
        configurationForm.measurementLowerBound >=
        configurationForm.measurementUpperBound
      ) {
        showMessage('', 'Верхняя граница должна быть больше нижней', 'w');
        return;
      }

      payload.sensorType = configurationForm.sensorType;
      payload.filterTimeConstant = configurationForm.filterTimeConstant;
      payload.measurementLowerBound = configurationForm.measurementLowerBound;
      payload.measurementUpperBound = configurationForm.measurementUpperBound;
    } else {
      if (
        configurationForm.logicZeroLevel === null ||
        configurationForm.logicOneLevel === null
      ) {
        showMessage('', 'Заполните уровни срабатывания входа', 'w');
        return;
      }
      if (configurationForm.logicZeroLevel >= configurationForm.logicOneLevel) {
        showMessage(
          '',
          'Уровень срабатывания должен быть выше уровня выключения',
          'w'
        );
        return;
      }

      payload.logicZeroLevel = configurationForm.logicZeroLevel;
      payload.logicOneLevel = configurationForm.logicOneLevel;
    }
  }

  isSavingConfiguration.value = true;
  try {
    const updatedInput = await ioApi.updatePlcInput(
      selectedPlcId.value,
      input.id,
      payload
    );
    inputs.value = inputs.value.map(item =>
      item.id === updatedInput.id ? updatedInput : item
    );
    updateConfigurationForm(updatedInput);
    showMessage('', 'Параметры датчика сохранены', 's');
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось сохранить параметры датчика'),
      'e'
    );
  } finally {
    isSavingConfiguration.value = false;
  }
};

watch(selectedPlcId, () => {
  void loadInputs();
});

watch(selectedInput, input => updateConfigurationForm(input), {
  immediate: true
});

onMounted(() => {
  void loadPlcs();
});
</script>

<style scoped>
.plc-inputs-page__toolbar {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 16px;
}

.plc-inputs-page__selector,
.plc-inputs-page__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.plc-inputs-page__selector {
  width: min(360px, 100%);
}

.plc-inputs-page__label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

.plc-inputs-page__plc-filter,
.plc-inputs-page__configuration-filter,
.plc-inputs-page__configuration-number {
  width: 100%;
}

.plc-inputs-page__field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.plc-inputs-page__mode {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 3px;
  border: 1px solid var(--border-color, #d9dde5);
  border-radius: 5px;
  background: var(--background-color, #f4f6f8);
}

.plc-inputs-page__mode-button {
  min-height: 34px;
  padding: 6px 10px;
  border: 0;
  border-radius: 3px;
  color: var(--gray, #6b7280);
  background: transparent;
  font: inherit;
  cursor: pointer;
}

.plc-inputs-page__mode-button_active {
  color: var(--text-color, #181818);
  background: var(--white, #fff);
  box-shadow: 0 1px 3px rgb(0 0 0 / 12%);
  font-weight: 700;
}

.plc-inputs-page__refresh {
  gap: 8px;
}

.plc-inputs-page__content {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 360px);
  align-items: start;
  gap: 20px;
}

.plc-inputs-page__list,
.plc-inputs-page__configuration {
  background: var(--white, #ffffff);
  border-radius: 5px;
}

.plc-inputs-page__list {
  position: relative;
  min-width: 0;
  padding: 15px 3px 12px 12px;
}

.plc-inputs-page__table {
  height: calc(100vh - 278px);
  min-height: 380px;
}

.plc-inputs-page__th {
  --th-vertical-padding: 18px;
  --th-horizontal-padding: 8px;
  line-height: 1.2;
}

.plc-inputs-page__cell {
  vertical-align: middle;
}

.plc-inputs-page__number {
  width: 58px;
  text-align: center;
}

.plc-inputs-page__type {
  width: 145px;
}

.plc-inputs-page__state {
  width: 175px;
}

.plc-inputs-page__row {
  cursor: pointer;
}

.plc-inputs-page__row_active {
  background-color: var(--primary-hover-light-color);
}

.plc-inputs-page__input-name {
  font-weight: 700;
}

.plc-inputs-page__input-description {
  margin-top: 3px;
  color: var(--gray, #6b7280);
  font-size: 12px;
  line-height: 1.35;
}

.plc-inputs-page__state_active {
  color: #15803d;
  font-weight: 700;
}

.plc-inputs-page__state_inactive {
  color: #b91c1c;
  font-weight: 700;
}

.plc-inputs-page__state_unknown {
  color: var(--gray, #6b7280);
}

.plc-inputs-page__switch {
  width: 126px;
  height: 32px;
}

.plc-inputs-page__configuration {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
}

.plc-inputs-page__configuration-title {
  margin: 0;
  font-size: 18px;
  line-height: 1.25;
}

.plc-inputs-page__textarea {
  min-height: 96px;
}

.plc-inputs-page__configuration-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 4px;
}

.plc-inputs-page__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 180px;
  padding: 20px;
  color: var(--gray, #6b7280);
  background: var(--white, #ffffff);
  border-radius: 5px;
}

.plc-inputs-page__empty_table {
  position: absolute;
  inset: 72px 3px 12px 12px;
  min-height: auto;
  background: transparent;
}

.plc-inputs-page__empty_configuration {
  min-height: 220px;
  text-align: center;
  background: transparent;
}

@media (max-width: 1120px) {
  .plc-inputs-page__content {
    grid-template-columns: 1fr;
  }

  .plc-inputs-page__configuration {
    max-width: none;
  }

  .plc-inputs-page__table {
    height: 430px;
  }
}

@media (max-width: 760px) {
  .plc-inputs-page__field-grid {
    grid-template-columns: 1fr;
  }

  .plc-inputs-page__toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .plc-inputs-page__selector {
    width: 100%;
  }

  .plc-inputs-page__refresh {
    align-self: flex-start;
  }

  .plc-inputs-page__list {
    padding-left: 4px;
  }

  .plc-inputs-page__type,
  .plc-inputs-page__state {
    width: 125px;
  }
}
</style>
