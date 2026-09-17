<template>
  <BasePage class="plc-outputs-page" data-testid="PlcOutputsPage">
    <template #title>Выходы ПЛК</template>

    <template #default>
      <div class="plc-outputs-page__toolbar">
        <div class="plc-outputs-page__selector">
          <span class="plc-outputs-page__label">ПЛК</span>
          <YBaseFilter
            v-model="selectedPlcKey"
            class="plc-outputs-page__plc-filter"
            data-testid="PlcOutputsPage-Plc"
            default-option="ПЛК не выбрана"
            :disabled="!plcOptions.length"
            is-search
            :options="plcOptions"
            title="ПЛК"
          />
        </div>

        <YButton
          class="plc-outputs-page__refresh"
          data-testid="PlcOutputsPage-Refresh"
          :size="SizesEnum.small"
          :disabled="!selectedPlcId || isLoadingOutputs || isLoadingValues"
          title="Обновить значения выходов"
          @click="() => refreshOutputValues()"
        >
          <template #left-icon>
            <YIcon :name="IconNameEnum.reset" :height="16" :width="16" />
          </template>
          Обновить
        </YButton>
      </div>

      <div v-if="!plcOptions.length && !isLoadingPlcs" class="plc-outputs-page__empty">
        ПЛК не найдены
      </div>

      <div v-else class="plc-outputs-page__content">
        <section class="plc-outputs-page__list" aria-label="Выходы ПЛК">
          <YTableNew
            class="plc-outputs-page__table"
            is-show-vertical-scroll
            @unmount-scroll="() => {}"
          >
            <template #head>
              <YHeadTableRowNew>
                <YTableTh class="plc-outputs-page__th plc-outputs-page__cell plc-outputs-page__number">
                  №
                </YTableTh>
                <YTableTh class="plc-outputs-page__th plc-outputs-page__cell">
                  Выход
                </YTableTh>
                <YTableTh class="plc-outputs-page__th plc-outputs-page__cell plc-outputs-page__type">
                  Тип
                </YTableTh>
                <YTableTh class="plc-outputs-page__th plc-outputs-page__cell plc-outputs-page__value">
                  Текущее значение
                </YTableTh>
                <YTableTh class="plc-outputs-page__th plc-outputs-page__cell plc-outputs-page__control">
                  Управление
                </YTableTh>
              </YHeadTableRowNew>
            </template>

            <template #body>
              <YTableRowNew
                v-for="output in outputs"
                :key="output.id"
                class="plc-outputs-page__row"
                :class="{
                  'plc-outputs-page__row_active': selectedOutputId === output.id
                }"
                :data-testid="`PlcOutputsPage-Row-${output.id}`"
                @click="selectOutput(output.id)"
              >
                <YTableTd class="plc-outputs-page__td plc-outputs-page__cell plc-outputs-page__number">
                  {{ output.systemNumber }}
                </YTableTd>

                <YTableTd class="plc-outputs-page__td plc-outputs-page__cell">
                  <div class="plc-outputs-page__output-name">{{ output.name }}</div>
                  <div v-if="output.description" class="plc-outputs-page__output-description">
                    {{ output.description }}
                  </div>
                </YTableTd>

                <YTableTd class="plc-outputs-page__td plc-outputs-page__cell plc-outputs-page__type">
                  {{ outputTypeLabel(output) }}
                </YTableTd>

                <YTableTd class="plc-outputs-page__td plc-outputs-page__cell plc-outputs-page__value">
                  <span :class="currentValueClass(output)">
                    {{ currentValueLabel(output) }}
                  </span>
                </YTableTd>

                <YTableTd class="plc-outputs-page__td plc-outputs-page__cell plc-outputs-page__control">
                  <div
                    v-if="output.outputType === 'discrete'"
                    class="plc-outputs-page__switch"
                    :class="{
                      'plc-outputs-page__switch_disabled':
                        isOutputPending(output.id) || !hasDiscreteValue(output.id)
                    }"
                    @click.stop
                  >
                    <OnOffSwitch
                      :model-value="currentValuesByOutputId.get(output.id)?.active ?? false"
                      @update:model-value="value => setDiscreteOutputValue(output, value)"
                    />
                  </div>

                  <div v-else class="plc-outputs-page__analog-control" @click.stop>
                    <YInputNumber
                      v-model="analogValueDrafts[output.id]"
                      class="minor plc-outputs-page__analog-input"
                      input-message=""
                      :data-testid="`PlcOutputsPage-Value-${output.id}`"
                      :disabled="
                        isOutputPending(output.id) || output.signalType === 'disabled'
                      "
                      :max="1"
                      :min="0"
                      :step="0.01"
                    />
                    <YButton
                      :size="SizesEnum.small"
                      :data-testid="`PlcOutputsPage-Apply-${output.id}`"
                      :disabled="
                        isOutputPending(output.id) || output.signalType === 'disabled'
                      "
                      @click="setAnalogOutputValue(output)"
                    >
                      Применить
                    </YButton>
                  </div>
                </YTableTd>
              </YTableRowNew>
            </template>
          </YTableNew>

          <div v-if="!outputs.length && !isLoadingOutputs" class="plc-outputs-page__empty plc-outputs-page__empty_table">
            Выходы не найдены
          </div>
        </section>

        <aside class="plc-outputs-page__configuration" aria-label="Параметры выхода">
          <template v-if="selectedOutput">
            <h2 class="plc-outputs-page__configuration-title">
              {{ selectedOutput.name }}
            </h2>

            <div class="plc-outputs-page__field">
              <label class="plc-outputs-page__label" for="plc-output-name">Название</label>
              <YInput
                id="plc-output-name"
                v-model="configurationForm.name"
                class="minor"
                data-testid="PlcOutputsPage-Name"
                placeholder="Название выхода"
              />
            </div>

            <div class="plc-outputs-page__field">
              <label class="plc-outputs-page__label" for="plc-output-description">Описание</label>
              <YTextarea
                id="plc-output-description"
                v-model="configurationForm.description"
                class="plc-outputs-page__textarea"
                data-testid="PlcOutputsPage-Description"
                placeholder="Описание выхода"
                :type="TextareaTypeEnum.minor"
              />
            </div>

            <div v-if="selectedOutput.outputType === 'discrete'" class="plc-outputs-page__field">
              <span class="plc-outputs-page__label">Безопасное состояние</span>
              <YBaseFilter
                v-model="discreteSafeStateKey"
                class="plc-outputs-page__configuration-filter"
                data-testid="PlcOutputsPage-SafeState"
                default-option="Без изменений"
                :options="discreteSafeStateOptions"
                title="Безопасное состояние"
              />
            </div>

            <template v-else>
              <div class="plc-outputs-page__field">
                <label class="plc-outputs-page__label" for="plc-output-safe-value">Безопасное значение</label>
                <YInputNumber
                  id="plc-output-safe-value"
                  v-model="configurationForm.safeState"
                  class="minor plc-outputs-page__configuration-number"
                  input-message=""
                  data-testid="PlcOutputsPage-SafeState"
                  :max="1"
                  :min="0"
                  :step="0.01"
                />
              </div>

              <div class="plc-outputs-page__field">
                <span class="plc-outputs-page__label">Вид сигнала</span>
                <YBaseFilter
                  v-model="analogSignalTypeKey"
                  class="plc-outputs-page__configuration-filter"
                data-testid="PlcOutputsPage-SignalType"
                default-option="Отключен"
                :options="analogSignalTypeOptions"
                title="Вид сигнала"
                />
              </div>
            </template>

            <div class="plc-outputs-page__configuration-actions">
              <YButton
                data-testid="PlcOutputsPage-Save"
                :disabled="isSavingConfiguration || !configurationForm.name.trim()"
                @click="saveOutputConfiguration"
              >
                Сохранить
              </YButton>
            </div>
          </template>

          <div v-else class="plc-outputs-page__empty plc-outputs-page__empty_configuration">
            Выберите выход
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
  AnalogOutputSignalType,
  IPlcOutput,
  IPlcOutputCurrentValue,
  IPlcOutputUpdatePayload
} from '@/stores/interfaces/io';
import OnOffSwitch from '@/UI/OnOffSwitch/OnOffSwitch.vue';
import { showMessage } from '@/utils';

defineOptions({ name: 'SensorsPage' });

const ioApi = useIOApi();
const plcApi = usePlcApi();
const plcStore = usePlcStore();

const outputs = ref<IPlcOutput[]>([]);
const currentValues = ref<IPlcOutputCurrentValue[]>([]);
const selectedPlcId = ref<number | null>(null);
const selectedOutputId = ref<number | null>(null);
const isLoadingPlcs = ref(false);
const isLoadingOutputs = ref(false);
const isLoadingValues = ref(false);
const isSavingConfiguration = ref(false);
const pendingOutputIds = ref(new Set<number>());
const analogValueDrafts = ref<Record<number, number | null>>({});

const configurationForm = reactive<{
  name: string;
  description: string;
  safeState: number | null;
  signalType: AnalogOutputSignalType | null;
}>({
  name: '',
  description: '',
  safeState: null,
  signalType: null
});

const discreteSafeStateOptions = [
  { key: '0', value: 'Выключен' },
  { key: '1', value: 'Включен' },
  { key: '2', value: 'Без изменений' }
];

const analogSignalTypeOptions: Array<{
  key: AnalogOutputSignalType;
  value: string;
}> = [
  { key: 'disabled', value: 'Отключен' },
  { key: 'voltage_0_10', value: '0-10 В' },
  { key: 'current_4_20', value: '4-20 мА' }
];

const plcOptions = computed(() =>
  plcStore.allPlcs.map(plc => ({ key: String(plc.id), value: plc.name }))
);
const currentValuesByOutputId = computed(
  () => new Map(currentValues.value.map(value => [value.outputId, value]))
);
const selectedOutput = computed(
  () => outputs.value.find(output => output.id === selectedOutputId.value) ?? null
);
const selectedPlcKey = computed({
  get: () => (selectedPlcId.value === null ? '' : String(selectedPlcId.value)),
  set: value => {
    const nextValue = Array.isArray(value) ? value[0] : value;
    selectedPlcId.value = nextValue ? Number(nextValue) : null;
  }
});
const discreteSafeStateKey = computed({
  get: () => String(configurationForm.safeState ?? 2),
  set: value => {
    const nextValue = Array.isArray(value) ? value[0] : value;
    configurationForm.safeState = Number(nextValue);
  }
});
const analogSignalTypeKey = computed({
  get: () => configurationForm.signalType ?? 'disabled',
  set: value => {
    const nextValue = Array.isArray(value) ? value[0] : value;
    configurationForm.signalType = nextValue as AnalogOutputSignalType;
  }
});

const getErrorMessage = (error: unknown, fallback: string): string => {
  return error instanceof Error && error.message ? error.message : fallback;
};

const outputTypeLabel = (output: IPlcOutput): string =>
  output.outputType === 'discrete' ? 'Дискретный' : 'Аналоговый';

const currentValueLabel = (output: IPlcOutput): string => {
  const value = currentValuesByOutputId.value.get(output.id);
  if (!value) return 'Нет данных';

  if (output.outputType === 'discrete') {
    return value.active ? 'Включен' : 'Выключен';
  }

  if (value.value === null || value.value === undefined) return 'Нет данных';
  return new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 3
  }).format(value.value);
};

const currentValueClass = (output: IPlcOutput): string => {
  const value = currentValuesByOutputId.value.get(output.id);
  if (!value) return 'plc-outputs-page__value_unknown';
  if (output.outputType === 'discrete') {
    return value.active
      ? 'plc-outputs-page__value_active'
      : 'plc-outputs-page__value_inactive';
  }
  return 'plc-outputs-page__value_default';
};

const hasDiscreteValue = (outputId: number): boolean => {
  const value = currentValuesByOutputId.value.get(outputId);
  return typeof value?.active === 'boolean';
};

const isOutputPending = (outputId: number): boolean =>
  pendingOutputIds.value.has(outputId);

const updateConfigurationForm = (output: IPlcOutput | null): void => {
  configurationForm.name = output?.name ?? '';
  configurationForm.description = output?.description ?? '';
  configurationForm.safeState = output?.safeState ?? null;
  configurationForm.signalType = output?.signalType ?? null;
};

const selectOutput = (outputId: number): void => {
  selectedOutputId.value = outputId;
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

const refreshOutputValues = async (showError = true): Promise<void> => {
  if (!selectedPlcId.value || isLoadingValues.value) return;

  isLoadingValues.value = true;
  try {
    const values = await ioApi.fetchPlcOutputValues(selectedPlcId.value);
    currentValues.value = values;

    const nextDrafts = { ...analogValueDrafts.value };
    for (const value of values) {
      if (value.outputType === 'analog' && value.value !== null) {
        nextDrafts[value.outputId] = value.value;
      }
    }
    analogValueDrafts.value = nextDrafts;
  } catch (error) {
    currentValues.value = [];
    if (showError) {
      showMessage('', getErrorMessage(error, 'Не удалось прочитать выходы ПЛК'), 'e');
    }
  } finally {
    isLoadingValues.value = false;
  }
};

const loadOutputs = async (): Promise<void> => {
  if (!selectedPlcId.value || isLoadingOutputs.value) return;

  isLoadingOutputs.value = true;
  currentValues.value = [];
  selectedOutputId.value = null;
  analogValueDrafts.value = {};

  try {
    const outputList = await ioApi.fetchPlcOutputs(selectedPlcId.value);
    outputs.value = outputList;
    selectedOutputId.value = outputList[0]?.id ?? null;

    for (const output of outputList) {
      if (output.outputType === 'analog') {
        analogValueDrafts.value[output.id] = 0;
      }
    }

    await refreshOutputValues(false);
  } catch (error) {
    outputs.value = [];
    showMessage('', getErrorMessage(error, 'Не удалось загрузить выходы'), 'e');
  } finally {
    isLoadingOutputs.value = false;
  }
};

const setOutputPending = (outputId: number, pending: boolean): void => {
  const nextPending = new Set(pendingOutputIds.value);
  if (pending) nextPending.add(outputId);
  else nextPending.delete(outputId);
  pendingOutputIds.value = nextPending;
};

const setDiscreteOutputValue = async (
  output: IPlcOutput,
  state: boolean
): Promise<void> => {
  if (
    !selectedPlcId.value ||
    isOutputPending(output.id) ||
    !hasDiscreteValue(output.id)
  ) {
    return;
  }

  setOutputPending(output.id, true);
  try {
    await ioApi.setPlcOutputValue(selectedPlcId.value, output.id, { state });
    await refreshOutputValues();
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось изменить состояние выхода'), 'e');
  } finally {
    setOutputPending(output.id, false);
  }
};

const setAnalogOutputValue = async (output: IPlcOutput): Promise<void> => {
  const value = analogValueDrafts.value[output.id];
  if (
    !selectedPlcId.value ||
    isOutputPending(output.id) ||
    value === null ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 1
  ) {
    return;
  }

  setOutputPending(output.id, true);
  try {
    await ioApi.setPlcOutputValue(selectedPlcId.value, output.id, { value });
    await refreshOutputValues();
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось установить значение выхода'), 'e');
  } finally {
    setOutputPending(output.id, false);
  }
};

const saveOutputConfiguration = async (): Promise<void> => {
  if (!selectedPlcId.value || !selectedOutput.value || isSavingConfiguration.value) {
    return;
  }

  const output = selectedOutput.value;
  const payload: IPlcOutputUpdatePayload = {
    name: configurationForm.name.trim(),
    description: configurationForm.description,
    safeState: configurationForm.safeState ?? undefined
  };

  if (output.outputType === 'analog' && configurationForm.signalType) {
    payload.signalType = configurationForm.signalType;
  }

  isSavingConfiguration.value = true;
  try {
    const updatedOutput = await ioApi.updatePlcOutput(
      selectedPlcId.value,
      output.id,
      payload
    );
    outputs.value = outputs.value.map(item =>
      item.id === updatedOutput.id ? updatedOutput : item
    );
    updateConfigurationForm(updatedOutput);
    showMessage('', 'Параметры выхода сохранены', 's');
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось сохранить параметры выхода'), 'e');
  } finally {
    isSavingConfiguration.value = false;
  }
};

watch(selectedPlcId, () => {
  void loadOutputs();
});

watch(selectedOutput, output => updateConfigurationForm(output), { immediate: true });

onMounted(() => {
  void loadPlcs();
});
</script>

<style scoped>
.plc-outputs-page__toolbar {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 16px;
}

.plc-outputs-page__selector,
.plc-outputs-page__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.plc-outputs-page__selector {
  width: min(360px, 100%);
}

.plc-outputs-page__label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

.plc-outputs-page__plc-filter,
.plc-outputs-page__configuration-filter,
.plc-outputs-page__configuration-number {
  width: 100%;
}

.plc-outputs-page__refresh {
  gap: 8px;
}

.plc-outputs-page__content {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 360px);
  align-items: start;
  gap: 20px;
}

.plc-outputs-page__list,
.plc-outputs-page__configuration {
  background: var(--white, #ffffff);
  border-radius: 5px;
}

.plc-outputs-page__list {
  position: relative;
  min-width: 0;
  padding: 15px 3px 12px 12px;
}

.plc-outputs-page__table {
  height: calc(100vh - 278px);
  min-height: 380px;
}

.plc-outputs-page__th {
  --th-vertical-padding: 18px;
  --th-horizontal-padding: 8px;
  line-height: 1.2;
}

.plc-outputs-page__cell {
  vertical-align: middle;
}

.plc-outputs-page__number {
  width: 58px;
  text-align: center;
}

.plc-outputs-page__type {
  width: 120px;
}

.plc-outputs-page__value {
  width: 150px;
}

.plc-outputs-page__control {
  width: 225px;
}

.plc-outputs-page__row {
  cursor: pointer;
}

.plc-outputs-page__row_active {
  background-color: var(--primary-hover-light-color);
}

.plc-outputs-page__output-name {
  font-weight: 700;
}

.plc-outputs-page__output-description {
  margin-top: 3px;
  color: var(--gray, #6b7280);
  font-size: 12px;
  line-height: 1.35;
}

.plc-outputs-page__value_active {
  color: #15803d;
  font-weight: 700;
}

.plc-outputs-page__value_inactive {
  color: #b91c1c;
  font-weight: 700;
}

.plc-outputs-page__value_unknown {
  color: var(--gray, #6b7280);
}

.plc-outputs-page__switch {
  width: 126px;
  height: 32px;
}

.plc-outputs-page__switch_disabled {
  pointer-events: none;
  opacity: 0.55;
}

.plc-outputs-page__analog-control {
  display: flex;
  align-items: center;
  gap: 8px;
}

.plc-outputs-page__analog-input {
  width: 82px;
  flex: 0 0 82px;
}

.plc-outputs-page__configuration {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
}

.plc-outputs-page__configuration-title {
  margin: 0;
  font-size: 18px;
  line-height: 1.25;
}

.plc-outputs-page__textarea {
  min-height: 96px;
}

.plc-outputs-page__configuration-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 4px;
}

.plc-outputs-page__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 180px;
  padding: 20px;
  color: var(--gray, #6b7280);
  background: var(--white, #ffffff);
  border-radius: 5px;
}

.plc-outputs-page__empty_table {
  position: absolute;
  inset: 72px 3px 12px 12px;
  min-height: auto;
  background: transparent;
}

.plc-outputs-page__empty_configuration {
  min-height: 220px;
  text-align: center;
  background: transparent;
}

@media (max-width: 1120px) {
  .plc-outputs-page__content {
    grid-template-columns: 1fr;
  }

  .plc-outputs-page__configuration {
    max-width: none;
  }

  .plc-outputs-page__table {
    height: 430px;
  }
}

@media (max-width: 760px) {
  .plc-outputs-page__toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .plc-outputs-page__selector {
    width: 100%;
  }

  .plc-outputs-page__refresh {
    align-self: flex-start;
  }

  .plc-outputs-page__list {
    padding-left: 4px;
  }

  .plc-outputs-page__type,
  .plc-outputs-page__value {
    width: 105px;
  }

  .plc-outputs-page__control {
    width: 190px;
  }
}
</style>
