<template>
  <BasePage class="storage-page" data-testid="StoragePage">
    <template #title>Хранилище</template>

    <template #default>
      <div class="storage-page__content">
        <div class="storage-page__toolbar">
          <div class="storage-page__plc-field">
            <div class="storage-page__label">ПЛК</div>
            <YBaseFilter
              v-model="selectedPlcKey"
              class="storage-page__plc-filter"
              data-testid="StoragePage-Plc"
              title="ПЛК"
              :default-option="selectedPlcLabel"
              :disabled="!plcOptions.length"
              :options="plcOptions"
            />
          </div>

          <YButton
            :disabled="isLoading || !selectedPlcId"
            :size="SizesEnum.small"
            :type="ButtonTypeEnum.outline"
            @click="loadInputsForSelectedPlc"
          >
            Обновить входы
          </YButton>
        </div>

        <div class="storage-page__sections">
          <section
            v-for="section in sections"
            :key="section.key"
            class="storage-page__section"
            :data-testid="`StoragePage-Section-${section.key}`"
          >
            <div class="storage-page__section-header">
              <h2 class="storage-page__section-title">{{ section.title }}</h2>
            </div>

            <div
              v-if="section.parameters.length"
              class="storage-page__registers"
            >
              <div
                v-for="parameter in section.parameters"
                :key="parameter.key"
                class="storage-page__field"
              >
                <div class="storage-page__label">{{ parameter.label }}</div>

                <YInputNumber
                  v-model="parameter.value"
                  class="minor table-input storage-page__input"
                  input-message=""
                  :data-testid="`StoragePage-${section.key}-${parameter.key}`"
                  :min="0"
                  :size="SizesEnum.small"
                  @update:model-value="
                    value => saveCommonRegister(section, parameter, value)
                  "
                />
              </div>
            </div>

            <YTableNew
              class="storage-page__table"
              is-show-vertical-scroll
              @unmount-scroll="() => {}"
            >
              <template #head>
                <YHeadTableRowNew class="storage-page__head-row">
                  <YTableTh class="storage-page__th storage-page__cell">
                    №
                  </YTableTh>

                  <YTableTh class="storage-page__th storage-page__cell">
                    Наименование
                  </YTableTh>

                  <YTableTh
                    v-if="isInputSection(section)"
                    class="storage-page__th storage-page__cell"
                  >
                    Тип
                  </YTableTh>

                  <YTableTh
                    v-if="isInputSection(section)"
                    class="storage-page__th storage-page__cell"
                  >
                    Состояние
                  </YTableTh>
                </YHeadTableRowNew>
              </template>

              <template #search>
                <YSearch
                  v-model="section.searchQuery"
                  class="storage-page__search"
                  placeholder="Поиск по наименованию"
                  show-history
                  @enter="value => onSearch(section, value)"
                />
              </template>

              <template #body>
                <YTableRowNew
                  v-for="(item, index) in getFilteredRows(section)"
                  :key="item.id"
                  class="storage-page__row"
                  :class="{
                    'storage-page__row_active': section.selectedId === item.id
                  }"
                  :data-testid="`StoragePage-${section.key}-Row-${item.id}`"
                  @click="selectItem(section, item.id)"
                >
                  <YTableTd
                    class="storage-page__td storage-page__cell storage-page__td_center"
                  >
                    {{ index + 1 }}
                  </YTableTd>

                  <YTableTd class="storage-page__td storage-page__cell">
                    {{ item.name }}
                  </YTableTd>

                  <template v-if="isInputSection(section)">
                    <YTableTd class="storage-page__td storage-page__cell">
                      {{ getInputTypeLabel(item as IInput) }}
                    </YTableTd>

                    <YTableTd class="storage-page__td storage-page__cell">
                      {{ getInputValueLabel(item as IInput) }}
                    </YTableTd>
                  </template>
                </YTableRowNew>
              </template>
            </YTableNew>

            <div class="storage-page__buttons">
              <YButton
                v-if="section.key === 'outputs'"
                class="storage-page__button"
                :data-testid="`StoragePage-${section.key}-CreateBtn`"
                :size="SizesEnum.small"
                @click="handleCreate(section)"
              >
                <template #left-icon>
                  <YIcon
                    class="storage-page__button-icon"
                    :height="16"
                    :name="IconNameEnum.plus"
                    :width="16"
                  />
                </template>

                <template #default>Добавить</template>
              </YButton>

              <YButton
                class="storage-page__button"
                :data-testid="`StoragePage-${section.key}-EditBtn`"
                :disabled="!section.selectedId"
                :size="SizesEnum.small"
                @click="handleEdit(section)"
              >
                <template #left-icon>
                  <YIcon
                    :height="16"
                    :name="IconNameEnum.editing"
                    :width="16"
                  />
                </template>

                <template #default>Редактировать</template>
              </YButton>
            </div>
          </section>
        </div>
      </div>

      <ModalRight
        v-if="inputModal.show"
        class="storage-modal storage-modal_input"
        data-testid="StorageInputModal"
        :open="inputModal.open"
        @unmount-close="closeInputModal"
      >
        <template #title>Редактирование входа</template>

        <template #default>
          <div class="storage-modal__main">
            <div class="storage-modal__form">
              <div class="storage-modal__summary">
                <div class="storage-modal__summary-item">
                  <span>Канал</span>
                  <strong>{{ inputChannelLabel }}</strong>
                </div>
                <div class="storage-modal__summary-item">
                  <span>Класс входа</span>
                  <strong>{{ inputTypeLabel }}</strong>
                </div>
                <div
                  v-if="inputModal.form.inputType === 'universal'"
                  class="storage-modal__summary-item"
                >
                  <span>Режим AI-входа</span>
                  <strong>{{ universalModeLabel }}</strong>
                </div>
              </div>

              <div class="storage-modal__grid storage-modal__grid_two">
                <div class="storage-modal__field">
                  <div class="storage-modal__label">Название</div>
                  <YInput
                    v-model="inputModal.form.name"
                    class="minor storage-modal__text-input"
                    data-testid="StorageInputModal-Name"
                    :placeholder="inputChannelLabel"
                  />
                </div>

                <div class="storage-modal__field">
                  <div class="storage-modal__label">Антидребезг, 0–255</div>
                  <YInputNumber
                    v-model="inputModal.form.debounce"
                    class="minor table-input storage-page__input"
                    data-testid="StorageInputModal-Debounce"
                    input-message=""
                    :is-integer="true"
                    :max="255"
                    :min="0"
                    :size="SizesEnum.small"
                    @update:model-value="clearInputValidationError"
                  />
                </div>
              </div>

              <div class="storage-modal__field">
                <div class="storage-modal__label">Описание</div>
                <YTextarea
                  v-model="inputModal.form.description"
                  class="storage-modal__textarea"
                  data-testid="StorageInputModal-Description"
                  placeholder="Введите описание"
                  :type="TextareaTypeEnum.minor"
                />
              </div>

              <label class="storage-modal__check-field">
                <YCheckbox
                  v-model="inputModal.form.inversion"
                  data-testid="StorageInputModal-Inversion"
                />
                <span>Инверсия входа</span>
              </label>

              <p class="storage-modal__hint">
                Для I1–I8 настройка записывается общей битовой маской в регистр
                57. Для AI1–AI4 значение хранится как конфигурация входа.
              </p>

              <p
                v-if="inputValidationError"
                class="storage-modal__error"
                role="alert"
              >
                {{ inputValidationError }}
              </p>
            </div>
          </div>
        </template>

        <template #bottom>
          <div class="storage-modal__buttons">
            <YButton :type="ButtonTypeEnum.outline" @click="closeInputModal">
              Отмена
            </YButton>
            <YButton @click="saveInputModal">Сохранить</YButton>
          </div>
        </template>
      </ModalRight>

      <ModalRight
        v-if="outputModal.show"
        class="storage-modal storage-modal_output"
        data-testid="StorageOutputModal"
        :open="outputModal.open"
        @unmount-close="closeOutputModal"
      >
        <template #title>
          {{
            outputModal.mode === 'create'
              ? 'Добавление выхода'
              : 'Редактирование выхода'
          }}
        </template>

        <template #default>
          <div class="storage-modal__grid storage-modal__grid_two">
            <div class="storage-modal__field">
              <div class="storage-modal__label">Название</div>
              <YInput
                v-model="outputModal.form.name"
                class="minor storage-modal__text-input"
                data-testid="StorageOutputModal-Name"
                placeholder="Выход 1"
              />
            </div>

            <div class="storage-modal__field">
              <div class="storage-modal__label">Номер выхода в системе</div>
              <YInputNumber
                v-model="outputModal.form.systemNumber"
                class="minor table-input storage-page__input"
                data-testid="StorageOutputModal-SystemNumber"
                input-message=""
                :is-integer="true"
                :min="1"
                :size="SizesEnum.small"
              />
            </div>
          </div>

          <div class="storage-modal__field">
            <div class="storage-modal__label">Описание</div>
            <YTextarea
              v-model="outputModal.form.description"
              class="storage-modal__textarea"
              data-testid="StorageOutputModal-Description"
              placeholder="Введите описание"
              :type="TextareaTypeEnum.minor"
            />
          </div>

          <div class="storage-modal__field">
            <div class="storage-modal__label">Регистр</div>
            <YInputNumber
              v-model="outputModal.form.register"
              class="minor table-input storage-page__input"
              data-testid="StorageOutputModal-Register"
              input-message=""
              :is-integer="true"
              :max="1"
              :min="0"
              :size="SizesEnum.small"
              @update:model-value="normalizeOutputRegister"
            />
          </div>
        </template>

        <template #bottom>
          <div class="storage-modal__buttons">
            <YButton :type="ButtonTypeEnum.outline" @click="closeOutputModal">
              Отмена
            </YButton>
            <YButton @click="saveOutputModal">
              {{ outputModal.mode === 'create' ? 'Добавить' : 'Сохранить' }}
            </YButton>
          </div>
        </template>
      </ModalRight>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import {
  BaseFilter as YBaseFilter,
  Button as YButton,
  Checkbox as YCheckbox,
  HeadTableRowNew as YHeadTableRowNew,
  Icon as YIcon,
  Input as YInput,
  InputNumber as YInputNumber,
  Search as YSearch,
  ButtonTypeEnum,
  IconNameEnum,
  SizesEnum,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  Textarea as YTextarea,
  TextareaTypeEnum
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import useIOApi from '@/api/io';
import usePlcApi from '@/api/plc';
import { useIOStore } from '@/stores/io';
import { usePlcStore } from '@/stores/plc';
import type {
  ICommonIORegister,
  IInput,
  IInputCurrentValue,
  IOType,
  IOutput,
  InputType
} from '@/stores/interfaces/io';
import { computed, onMounted, reactive, ref } from 'vue';

defineOptions({
  name: 'StoragePage'
});

type StorageItem = IInput | IOutput;
type InputForm = Omit<IInput, 'id'>;
type OutputForm = Omit<IOutput, 'id'>;

interface StorageParameter {
  key: string;
  label: string;
  value: number;
  ioType: IOType;
  inputOutputType: InputType | null;
  registerId: number | null;
}

interface StorageSection {
  key: string;
  title: string;
  parameters: StorageParameter[];
  rows: StorageItem[];
  searchQuery: string;
  selectedId: number | null;
}

const ioStore = useIOStore();
const ioApi = useIOApi();
const plcStore = usePlcStore();
const plcApi = usePlcApi();
const isLoading = ref(false);
const isSaving = ref(false);
const commonRegisterSavingKeys = ref(new Set<string>());
const selectedPlcId = ref<number | null>(null);
const inputValuesById = ref<Record<number, IInputCurrentValue>>({});
const inputValidationError = ref('');

const getNextSystemNumber = (items: Array<{ systemNumber: number }>): number =>
  items.reduce((max, item) => Math.max(max, item.systemNumber), 0) + 1;

const createDefaultInputForm = (
  inputType: InputType,
  systemNumber = getNextSystemNumber(ioStore.allInputs)
): InputForm => ({
  plcId: selectedPlcId.value,
  isSystem: true,
  name: 'Вход 1',
  systemNumber,
  description: '',
  inputType,
  inputTypeRegister: null,
  debounce: 20,
  debounceRegister: null,
  fastMode: 'discrete',
  universalMode: 'discrete',
  workModeRegister: null,
  logicalZeroLevel: null,
  logicalZeroRegister: null,
  logicalOneLevel: null,
  logicalOneRegister: null,
  inputStateRegister: null,
  sensorType: null,
  sensorTypeRegister: null,
  filterTime: null,
  filterTimeRegister: null,
  measureLower: null,
  measureLowerRegister: null,
  measureUpper: null,
  measureUpperRegister: null,
  measuredValueRegister: null,
  pulseFront: 'rising',
  pulseFrontRegister: null,
  pulseResetRegister: null,
  diagnosticsRegister: null,
  inversion: false
});

const createDefaultOutputForm = (
  systemNumber = getNextSystemNumber(ioStore.allOutputs)
): OutputForm => ({
  name: 'Выход 1',
  systemNumber,
  description: '',
  register: 0
});

const sections = reactive<StorageSection[]>([
  {
    key: 'discrete-inputs',
    title: 'Дискретные входы',
    parameters: [],
    rows: [],
    searchQuery: '',
    selectedId: null
  },
  {
    key: 'universal-inputs',
    title: 'Универсальные входы',
    parameters: [],
    rows: [],
    searchQuery: '',
    selectedId: null
  },
  {
    key: 'outputs',
    title: 'Выходы',
    parameters: [
      {
        key: 'common-register',
        label: 'Общий регистр выходов:',
        value: 0,
        ioType: 'output',
        inputOutputType: 'discrete',
        registerId: null
      }
    ],
    rows: [],
    searchQuery: '',
    selectedId: null
  }
]);

const inputModal = reactive<{
  show: boolean;
  open: boolean;
  sectionKey: string;
  editId: number | null;
  form: InputForm;
}>({
  show: false,
  open: false,
  sectionKey: 'discrete-inputs',
  editId: null,
  form: createDefaultInputForm('discrete', 1)
});

const outputModal = reactive<{
  show: boolean;
  open: boolean;
  mode: 'create' | 'edit';
  editId: number | null;
  form: OutputForm;
}>({
  show: false,
  open: false,
  mode: 'create',
  editId: null,
  form: createDefaultOutputForm(1)
});

const plcOptions = computed(() =>
  plcStore.allPlcs.map(plc => ({
    key: String(plc.id),
    value: plc.name
  }))
);

const selectedPlcKey = computed({
  get: () => (selectedPlcId.value ? String(selectedPlcId.value) : ''),
  set: (value: string | string[]) => {
    const nextValue = Array.isArray(value) ? value[0] : value;
    selectedPlcId.value = nextValue ? Number(nextValue) : null;
    void loadInputsForSelectedPlc();
  }
});

const selectedPlcLabel = computed(() => {
  const selected = plcStore.allPlcs.find(plc => plc.id === selectedPlcId.value);
  return selected?.name ?? 'ПЛК не выбрана';
});

const inputChannelLabel = computed(() => {
  if (inputModal.form.inputType === 'universal') {
    return `AI${Math.max(1, inputModal.form.systemNumber - 8)}`;
  }
  return `I${inputModal.form.systemNumber}`;
});

const inputTypeLabel = computed(() =>
  inputModal.form.inputType === 'universal' ? 'Универсальный' : 'Дискретный'
);

const universalModeLabel = computed(() =>
  inputModal.form.universalMode === 'analog' ? 'Аналоговый' : 'Дискретный'
);

const getFilteredRows = (section: StorageSection): StorageItem[] => {
  const q = section.searchQuery.trim().toLowerCase();
  if (!q) return section.rows;

  return section.rows.filter(item => item.name.toLowerCase().includes(q));
};

const isInputSection = (section: StorageSection): boolean =>
  section.key !== 'outputs';

const getInputTypeLabel = (input: IInput): string => {
  if (input.inputType === 'universal') {
    return input.universalMode === 'analog'
      ? 'Универсальный · аналоговый'
      : 'Универсальный · дискретный';
  }

  if (input.inputType === 'fast-discrete') return 'Быстрый дискретный';
  return 'Дискретный';
};

const getInputValueLabel = (input: IInput): string => {
  const currentValue = inputValuesById.value[input.id];
  if (!currentValue) return 'Нет данных';
  if (currentValue.value !== null) return String(currentValue.value);
  if (currentValue.active === null) return 'Нет данных';
  return currentValue.active ? 'Активен' : 'Неактивен';
};

const selectItem = (section: StorageSection, id: number): void => {
  section.selectedId = section.selectedId === id ? null : id;
};

const onSearch = (section: StorageSection, value: string): void => {
  section.searchQuery = value;
};

const getSectionByKey = (key: string): StorageSection | undefined =>
  sections.find(section => section.key === key);

const setSectionRows = (sectionKey: string, rows: StorageItem[]): void => {
  const section = getSectionByKey(sectionKey);
  if (!section) return;

  section.rows = rows.map(row => ({ ...row }));

  if (
    section.selectedId &&
    !section.rows.some(row => row.id === section.selectedId)
  ) {
    section.selectedId = null;
  }
};

const syncParametersFromStore = (): void => {
  sections.forEach(section => {
    section.parameters.forEach(parameter => {
      const commonRegister = ioStore.getCommonIORegister(
        parameter.ioType,
        parameter.inputOutputType
      );

      parameter.registerId = commonRegister?.id ?? null;
      parameter.value = commonRegister?.register ?? 0;
    });
  });
};

const syncSectionsFromStore = (): void => {
  setSectionRows('discrete-inputs', ioStore.getInputsByType('discrete'));
  setSectionRows('universal-inputs', ioStore.getInputsByType('universal'));
  setSectionRows('outputs', ioStore.allOutputs);
  syncParametersFromStore();
};

const openModal = (modal: { show: boolean; open: boolean }): void => {
  modal.show = true;
  setTimeout(() => {
    modal.open = true;
  }, 10);
};

const closeModal = (modal: { show: boolean; open: boolean }): void => {
  modal.open = false;
  setTimeout(() => {
    modal.show = false;
  }, 300);
};

const assignInputForm = (form: InputForm): void => {
  inputModal.form = { ...form };
};

const assignOutputForm = (form: OutputForm): void => {
  outputModal.form = { ...form };
};

const handleCreate = (section: StorageSection): void => {
  if (section.key !== 'outputs') return;

  outputModal.mode = 'create';
  outputModal.editId = null;
  assignOutputForm(createDefaultOutputForm());
  openModal(outputModal);
};

const handleEdit = (section: StorageSection): void => {
  if (!section.selectedId) return;

  const current = section.rows.find(item => item.id === section.selectedId);
  if (!current) return;

  if (section.key === 'outputs') {
    const output = current as IOutput;
    outputModal.mode = 'edit';
    outputModal.editId = output.id;
    assignOutputForm({
      name: output.name,
      systemNumber: output.systemNumber,
      description: output.description,
      register: normalizeBinaryValue(output.register)
    });
    openModal(outputModal);
    return;
  }

  const input = current as IInput;
  inputModal.sectionKey = section.key;
  inputModal.editId = input.id;
  inputValidationError.value = '';
  assignInputForm({ ...input });
  openModal(inputModal);
};

const closeInputModal = (): void => {
  inputValidationError.value = '';
  closeModal(inputModal);
};

const closeOutputModal = (): void => {
  closeModal(outputModal);
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const clearInputValidationError = (): void => {
  inputValidationError.value = '';
};

const normalizeBinaryValue = (value: number | null): number => {
  if (value === null) return 0;
  return value >= 1 ? 1 : 0;
};

const normalizeOutputRegister = (value: number | null): void => {
  outputModal.form.register = normalizeBinaryValue(value);
};

const buildOutputPayload = (): Omit<IOutput, 'id'> => ({
  ...outputModal.form,
  name: outputModal.form.name.trim() || 'Выход',
  register: normalizeBinaryValue(outputModal.form.register)
});

const saveInputModal = async (): Promise<void> => {
  if (isSaving.value || !inputModal.editId) return;

  const debounce = Number(inputModal.form.debounce);
  if (!Number.isInteger(debounce) || debounce < 0 || debounce > 255) {
    inputValidationError.value =
      'Антидребезг должен быть целым числом от 0 до 255.';
    return;
  }

  inputValidationError.value = '';

  isSaving.value = true;

  try {
    const savedInput = await ioApi.updateInput({
      id: inputModal.editId,
      ...inputModal.form,
      name: inputModal.form.name.trim() || inputChannelLabel.value,
      debounce
    });

    ioStore.upsertInput(savedInput);
    syncSectionsFromStore();
    await refreshInputValues();

    const section = getSectionByKey(inputModal.sectionKey);
    if (section) section.selectedId = savedInput.id;

    showMessage('', 'Вход обновлён', 's');
    closeInputModal();
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось сохранить вход'), 'e');
  } finally {
    isSaving.value = false;
  }
};

const saveOutputModal = async (): Promise<void> => {
  if (isSaving.value) return;

  isSaving.value = true;

  try {
    let savedOutput: IOutput;
    if (outputModal.mode === 'edit' && outputModal.editId) {
      savedOutput = await ioApi.updateOutput({
        id: outputModal.editId,
        ...buildOutputPayload()
      });
    } else {
      savedOutput = await ioApi.createOutput(buildOutputPayload());
    }

    ioStore.upsertOutput(savedOutput);
    syncSectionsFromStore();

    const section = getSectionByKey('outputs');
    if (section) section.selectedId = savedOutput.id;

    showMessage(
      '',
      outputModal.mode === 'create' ? 'Выход создан' : 'Выход обновлён',
      's'
    );
    closeOutputModal();
  } catch (error) {
    showMessage('', getErrorMessage(error, 'Не удалось сохранить выход'), 'e');
  } finally {
    isSaving.value = false;
  }
};

const getCommonRegisterSavingKey = (parameter: StorageParameter): string =>
  `${parameter.ioType}:${parameter.inputOutputType ?? 'all'}`;

const saveCommonRegister = async (
  _section: StorageSection,
  parameter: StorageParameter,
  value: string | number | null
): Promise<void> => {
  const savingKey = getCommonRegisterSavingKey(parameter);
  if (commonRegisterSavingKeys.value.has(savingKey)) return;

  const registerValue = Number(value ?? 0);
  const currentRegister = parameter.registerId
    ? ioStore.allCommonIORegisters.find(
        register => register.id === parameter.registerId
      )
    : null;

  if (currentRegister && currentRegister.register === registerValue) return;

  commonRegisterSavingKeys.value.add(savingKey);

  try {
    let savedRegister: ICommonIORegister;
    if (currentRegister) {
      savedRegister = await ioApi.updateCommonIORegister({
        ...currentRegister,
        register: registerValue
      });
    } else {
      savedRegister = await ioApi.createCommonIORegister({
        ioType: parameter.ioType,
        inputOutputType: parameter.inputOutputType,
        register: registerValue
      });
    }

    ioStore.upsertCommonIORegister(savedRegister);
    syncParametersFromStore();
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось сохранить общий регистр'),
      'e'
    );
  } finally {
    commonRegisterSavingKeys.value.delete(savingKey);
  }
};

const setInputValues = (values: IInputCurrentValue[]): void => {
  inputValuesById.value = Object.fromEntries(
    values.map(value => [value.inputId, value])
  );
};

const refreshInputValues = async (): Promise<void> => {
  if (!selectedPlcId.value) {
    setInputValues([]);
    return;
  }

  try {
    setInputValues(await ioApi.fetchInputValues(selectedPlcId.value));
  } catch {
    setInputValues([]);
  }
};

const syncInputsForPlc = async (plcId: number): Promise<void> => {
  const inputs = await ioApi.fetchInputs(plcId);
  ioStore.setInputs(inputs);
  syncSectionsFromStore();
  await refreshInputValues();
};

const loadInputsForSelectedPlc = async (): Promise<void> => {
  if (isLoading.value || !selectedPlcId.value) return;

  isLoading.value = true;
  try {
    await syncInputsForPlc(selectedPlcId.value);
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось загрузить входы ПЛК'),
      'e'
    );
  } finally {
    isLoading.value = false;
  }
};

const loadStorage = async (): Promise<void> => {
  if (isLoading.value) return;

  isLoading.value = true;

  try {
    const [plcs, outputs, commonRegisters] = await Promise.all([
      plcApi.fetchPlcs(),
      ioApi.fetchOutputs(),
      ioApi.fetchCommonIORegisters()
    ]);

    plcStore.setPlcs(plcs);
    ioStore.setOutputs(outputs);
    ioStore.setCommonIORegisters(commonRegisters);

    if (
      !selectedPlcId.value ||
      !plcs.some(plc => plc.id === selectedPlcId.value)
    ) {
      selectedPlcId.value = plcs[0]?.id ?? null;
    }

    if (selectedPlcId.value) {
      const inputs = await ioApi.fetchInputs(selectedPlcId.value);
      ioStore.setInputs(inputs);
    } else {
      ioStore.setInputs([]);
    }

    syncSectionsFromStore();
    await refreshInputValues();
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось загрузить хранилище'),
      'e'
    );
  } finally {
    isLoading.value = false;
  }
};

onMounted(loadStorage);
</script>

<style scoped>
.storage-page__content {
  position: relative;
}

.storage-page__toolbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  padding: 12px;
  margin-bottom: 12px;
  border-radius: 5px;
  background-color: var(--white);
}

.storage-page__plc-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: min(320px, 100%);
}

.storage-page__plc-filter {
  width: 320px;
  max-width: 100%;
}

.storage-page__sections {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.storage-page__section {
  padding: 12px 3px 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  border-radius: 5px;
  background-color: var(--white);
}

.storage-page__section-header {
  display: flex;
  align-items: center;
  min-height: 28px;
}

.storage-page__section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 100%;
  color: var(--text-color);
}

.storage-page__registers {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(245px, 1fr));
  gap: 10px;
}

.storage-page__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.storage-page__label {
  min-height: 34px;
  font-size: 13px;
  line-height: 130%;
  color: var(--text-color);
}

.storage-page__input {
  width: 261px;
  max-width: 100%;
  height: 32px !important;
  margin-left: 0;
  font-size: 14px;
  --background: var(--background-light-color) !important;
}

.storage-page__input :deep(.input-yui-kit__input) {
  font-size: 14px !important;
}

:deep(fieldset.input-yui-kit.small.storage-page__input) {
  height: 32px !important;
}

:deep(
    fieldset.input-yui-kit.small.storage-page__input input.input-yui-kit__input
  ) {
  padding: 6.5px !important;
  padding-right: 0 !important;
}

.storage-page__table {
  height: 220px;
  min-height: 180px;
}

.storage-page__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 18px;
  --th-horizontal-padding: 2px;
}

.storage-page__cell:first-child {
  width: 48px;
  text-align: center;
}

.storage-page__cell:nth-child(2) {
  width: auto;
}

.storage-page__search {
  max-height: 40px;
}

:deep(.table__search-th) {
  --th-vertical-padding: 4.5px;
}

.storage-page__row {
  cursor: pointer;
}

.storage-page__row_active {
  background-color: var(--primary-hover-light-color);
}

.storage-page__td {
  hyphens: auto;
}

.storage-page__td_center {
  text-align: center;
}

.storage-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}

.storage-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.storage-page__button-icon {
  display: flex;
}

.storage-modal {
  max-width: calc(100vw - 32px);
  background: var(--white);
}

.storage-modal_input {
  width: 560px;

  & :deep(.modal-yui-kit__modal-content) {
    width: 560px;
    max-width: calc(100vw - 32px);
  }
}

.storage-modal_output {
  width: 420px;

  & :deep(.modal-yui-kit__modal-content) {
    width: 420px;
    max-width: calc(100vw - 32px);
  }
}

.storage-modal__main {
  display: block;
}

.storage-modal__form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.storage-modal__summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 8px;
  padding: 12px;
  border-radius: 5px;
  background: var(--background-light-color);
}

.storage-modal__summary-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  font-size: 13px;
  color: var(--text-secondary-color, #666);

  strong {
    font-size: 14px;
    color: var(--text-color, #181818);
  }
}

.storage-modal__grid {
  display: grid;
  gap: 12px;
}

.storage-modal__grid_two {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.storage-modal__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.storage-modal__label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

.storage-modal__text-input,
.storage-modal__filter {
  width: 261px;
  max-width: 100%;
}

.storage-modal__textarea {
  max-width: 100%;
}

:deep(fieldset.storage-modal__textarea textarea.input-yui-kit__input) {
  height: 86px;
  color: #181818;
}

.storage-modal__section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.storage-modal__section-title {
  margin: 4px 0 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

.storage-modal__check-field {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  font-size: 14px;
  color: var(--text-color, #181818);
  cursor: pointer;
}

.storage-modal__hint,
.storage-modal__error {
  margin: 0;
  font-size: 13px;
  line-height: 1.4;
}

.storage-modal__hint {
  color: var(--text-secondary-color, #666);
}

.storage-modal__error {
  color: var(--error-color, #c62828);
}

.storage-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 4px;
}

@media (max-width: 1180px) {
  .storage-page__sections {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .storage-page__toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .storage-modal__grid_two {
    grid-template-columns: 1fr;
  }
}
</style>
