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

      <div v-if="!plcOptions.length && !isLoadingPlcs" class="plc-inputs-page__empty">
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
                <YTableTh class="plc-inputs-page__th plc-inputs-page__cell plc-inputs-page__number">
                  №
                </YTableTh>
                <YTableTh class="plc-inputs-page__th plc-inputs-page__cell">
                  Датчик
                </YTableTh>
                <YTableTh class="plc-inputs-page__th plc-inputs-page__cell plc-inputs-page__type">
                  Вид
                </YTableTh>
                <YTableTh class="plc-inputs-page__th plc-inputs-page__cell plc-inputs-page__state">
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
                <YTableTd class="plc-inputs-page__td plc-inputs-page__cell plc-inputs-page__number">
                  {{ input.systemNumber }}
                </YTableTd>

                <YTableTd class="plc-inputs-page__td plc-inputs-page__cell">
                  <div class="plc-inputs-page__input-name">{{ input.name }}</div>
                  <div v-if="input.description" class="plc-inputs-page__input-description">
                    {{ input.description }}
                  </div>
                </YTableTd>

                <YTableTd class="plc-inputs-page__td plc-inputs-page__cell plc-inputs-page__type">
                  {{ inputTypeLabel(input) }}
                </YTableTd>

                <YTableTd class="plc-inputs-page__td plc-inputs-page__cell plc-inputs-page__state">
                  <span :class="currentValueClass(input)">
                    {{ currentValueLabel(input) }}
                  </span>
                </YTableTd>
              </YTableRowNew>
            </template>
          </YTableNew>

          <div v-if="!inputs.length && !isLoadingInputs" class="plc-inputs-page__empty plc-inputs-page__empty_table">
            Входы не найдены
          </div>
        </section>

        <aside class="plc-inputs-page__configuration" aria-label="Параметры входа">
          <template v-if="selectedInput">
            <h2 class="plc-inputs-page__configuration-title">
              {{ selectedInput.name }}
            </h2>

            <div class="plc-inputs-page__field">
              <label class="plc-inputs-page__label" for="plc-input-name">Название</label>
              <YInput
                id="plc-input-name"
                v-model="configurationForm.name"
                class="minor"
                data-testid="PlcInputsPage-Name"
                placeholder="Название датчика"
              />
            </div>

            <div class="plc-inputs-page__field">
              <label class="plc-inputs-page__label" for="plc-input-description">Описание</label>
              <YTextarea
                id="plc-input-description"
                v-model="configurationForm.description"
                class="plc-inputs-page__textarea"
                data-testid="PlcInputsPage-Description"
                placeholder="Что показывает этот датчик"
                :type="TextareaTypeEnum.minor"
              />
            </div>

            <div v-if="canConfigureDebounce(selectedInput)" class="plc-inputs-page__field">
              <label class="plc-inputs-page__label" for="plc-input-debounce">Задержка, мс</label>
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

            <div v-if="canConfigureInversion(selectedInput)" class="plc-inputs-page__field">
              <span class="plc-inputs-page__label">Инвертировать сигнал</span>
              <div class="plc-inputs-page__switch" @click.stop>
                <OnOffSwitch v-model="configurationForm.inversion" />
              </div>
            </div>

            <div class="plc-inputs-page__configuration-actions">
              <YButton
                data-testid="PlcInputsPage-Save"
                :disabled="isSavingConfiguration || !configurationForm.name.trim()"
                @click="saveInputConfiguration"
              >
                Сохранить
              </YButton>
            </div>
          </template>

          <div v-else class="plc-inputs-page__empty plc-inputs-page__empty_configuration">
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
  inversion: false
});

const plcOptions = computed(() =>
  plcStore.allPlcs.map(plc => ({ key: String(plc.id), value: plc.name }))
);
const currentValuesByInputId = computed(
  () => new Map(currentValues.value.map(value => [value.inputId, value]))
);
const selectedInput = computed(
  () => inputs.value.find(input => input.id === selectedInputId.value) ?? null
);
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
  input.inputType !== 'universal' || input.universalOperationMode === 'discrete';

const canConfigureInversion = (input: IPlcInput): boolean =>
  input.inversionRegister !== null;

const updateConfigurationForm = (input: IPlcInput | null): void => {
  configurationForm.name = input?.name ?? '';
  configurationForm.description = input?.description ?? '';
  configurationForm.debounceTime = input?.debounceTime ?? null;
  configurationForm.inversion = input?.inversion ?? false;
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
      showMessage('', getErrorMessage(error, 'Не удалось прочитать значения входов'), 'e');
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
  if (!selectedPlcId.value || !selectedInput.value || isSavingConfiguration.value) {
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
    showMessage('', getErrorMessage(error, 'Не удалось сохранить параметры датчика'), 'e');
  } finally {
    isSavingConfiguration.value = false;
  }
};

watch(selectedPlcId, () => {
  void loadInputs();
});

watch(selectedInput, input => updateConfigurationForm(input), { immediate: true });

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
.plc-inputs-page__configuration-number {
  width: 100%;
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
