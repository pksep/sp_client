<template>
  <BasePage class="storage-page" data-testid="StoragePage">
    <template #title>Хранилище</template>

    <template #default>
      <div class="storage-page__content">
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
                  size="small"
                  :data-testid="`StoragePage-${section.key}-${parameter.key}`"
                  :min="0"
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
                </YTableRowNew>
              </template>
            </YTableNew>

            <div class="storage-page__buttons">
              <YButton
                class="storage-page__button"
                size="small"
                :data-testid="`StoragePage-${section.key}-CreateBtn`"
                @click="handleCreate(section)"
              >
                <template #left-icon>
                  <YIcon
                    class="storage-page__button-icon"
                    name="plus16"
                    :height="16"
                    :width="16"
                  />
                </template>

                <template #default>Добавить</template>
              </YButton>

              <YButton
                class="storage-page__button"
                size="small"
                :data-testid="`StoragePage-${section.key}-EditBtn`"
                :disabled="!section.selectedId"
                @click="handleEdit(section)"
              >
                <template #left-icon>
                  <YIcon name="editing" :height="16" :width="16" />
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
        <template #title>
          {{
            inputModal.mode === 'create'
              ? 'Добавление входа'
              : 'Редактирование входа'
          }}
        </template>

        <template #default>
          <div class="storage-modal__main">
            <div class="storage-modal__form">
              <div class="storage-modal__grid storage-modal__grid_two">
                <div class="storage-modal__field">
                  <div class="storage-modal__label">Название</div>
                  <YInput
                    v-model="inputModal.form.name"
                    class="minor storage-modal__text-input"
                    data-testid="StorageInputModal-Name"
                    placeholder="Вход 1"
                  />
                </div>

                <div class="storage-modal__field">
                  <div class="storage-modal__label">Номер входа в системе</div>
                  <YInputNumber
                    v-model="inputModal.form.systemNumber"
                    class="minor table-input storage-page__input"
                    data-testid="StorageInputModal-SystemNumber"
                    size="small"
                    :min="1"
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
                  type="minor"
                />
              </div>

              <div class="storage-modal__grid storage-modal__grid_two">
                <div class="storage-modal__field">
                  <div class="storage-modal__label">Тип входа</div>
                  <YBaseFilter
                    v-model="inputModal.form.inputType"
                    class="storage-modal__filter"
                    data-testid="StorageInputModal-InputType"
                    default-option="Дискретный"
                    :options="inputTypeOptions"
                  />
                </div>

                <div class="storage-modal__field">
                  <div class="storage-modal__label">Тип входа регистр</div>
                  <YInputNumber
                    v-model="inputModal.form.inputTypeRegister"
                    class="minor table-input storage-page__input"
                    data-testid="StorageInputModal-InputTypeRegister"
                    size="small"
                    :min="0"
                  />
                </div>
              </div>

              <div class="storage-modal__section">
                <h4 class="storage-modal__section-title">
                  Параметры антидребезга
                </h4>

                <div class="storage-modal__grid storage-modal__grid_two">
                  <div v-if="isDebounceVisible" class="storage-modal__field">
                    <div class="storage-modal__label">Антидребезг</div>
                    <YInputNumber
                      v-model="inputModal.form.debounce"
                      class="minor table-input storage-page__input"
                      data-testid="StorageInputModal-Debounce"
                      size="small"
                      :max="255"
                      :min="0"
                    />
                  </div>

                  <div class="storage-modal__field">
                    <div class="storage-modal__label">Антидребезг регистр</div>
                    <YInputNumber
                      v-model="inputModal.form.debounceRegister"
                      class="minor table-input storage-page__input"
                      data-testid="StorageInputModal-DebounceRegister"
                      size="small"
                      :min="0"
                    />
                  </div>
                </div>
              </div>

              <div
                v-if="isFastInput || isUniversalInput"
                class="storage-modal__section"
              >
                <h4 class="storage-modal__section-title">Режим работы</h4>

                <div class="storage-modal__grid storage-modal__grid_two">
                  <div v-if="isFastInput" class="storage-modal__field">
                    <div class="storage-modal__label">Режим работы</div>
                    <YBaseFilter
                      v-model="inputModal.form.fastMode"
                      class="storage-modal__filter"
                      data-testid="StorageInputModal-FastMode"
                      default-option="Дискретный"
                      :options="fastModeOptions"
                    />
                  </div>

                  <div v-if="isUniversalInput" class="storage-modal__field">
                    <div class="storage-modal__label">Режим работы</div>
                    <YBaseFilter
                      v-model="inputModal.form.universalMode"
                      class="storage-modal__filter"
                      data-testid="StorageInputModal-UniversalMode"
                      default-option="Дискретный"
                      :options="universalModeOptions"
                    />
                  </div>

                  <div class="storage-modal__field">
                    <div class="storage-modal__label">Режим работы регистр</div>
                    <YInputNumber
                      v-model="inputModal.form.workModeRegister"
                      class="minor table-input storage-page__input"
                      data-testid="StorageInputModal-WorkModeRegister"
                      size="small"
                      :min="0"
                    />
                  </div>
                </div>
              </div>

              <div
                v-if="isUniversalDiscreteMode"
                class="storage-modal__section"
              >
                <h4 class="storage-modal__section-title">
                  Уровни логического нуля
                </h4>

                <div class="storage-modal__grid storage-modal__grid_two">
                  <div class="storage-modal__field">
                    <div class="storage-modal__label">
                      Уровень логического нуля, В
                    </div>
                    <YInputNumber
                      v-model="inputModal.form.logicalZeroLevel"
                      class="minor table-input storage-page__input"
                      data-testid="StorageInputModal-LogicalZeroLevel"
                      size="small"
                    />
                  </div>

                  <div class="storage-modal__field">
                    <div class="storage-modal__label">
                      Уровень логического нуля регистр
                    </div>
                    <YInputNumber
                      v-model="inputModal.form.logicalZeroRegister"
                      class="minor table-input storage-page__input"
                      data-testid="StorageInputModal-LogicalZeroRegister"
                      size="small"
                      :min="0"
                    />
                  </div>
                </div>
              </div>

              <div
                v-if="isUniversalDiscreteMode"
                class="storage-modal__section"
              >
                <h4 class="storage-modal__section-title">
                  Уровни логической единицы
                </h4>

                <div class="storage-modal__grid storage-modal__grid_two">
                  <div class="storage-modal__field">
                    <div class="storage-modal__label">
                      Уровень логической единицы, В
                    </div>
                    <YInputNumber
                      v-model="inputModal.form.logicalOneLevel"
                      class="minor table-input storage-page__input"
                      data-testid="StorageInputModal-LogicalOneLevel"
                      size="small"
                    />
                  </div>

                  <div class="storage-modal__field">
                    <div class="storage-modal__label">
                      Уровень логической единицы регистр
                    </div>
                    <YInputNumber
                      v-model="inputModal.form.logicalOneRegister"
                      class="minor table-input storage-page__input"
                      data-testid="StorageInputModal-LogicalOneRegister"
                      size="small"
                      :min="0"
                    />
                  </div>
                </div>
              </div>

              <div
                v-if="isUniversalDiscreteMode"
                class="storage-modal__section"
              >
                <h4 class="storage-modal__section-title">Состояние входа</h4>

                <div class="storage-modal__field">
                  <div class="storage-modal__label">
                    Состояние входа регистр
                  </div>
                  <YInputNumber
                    v-model="inputModal.form.inputStateRegister"
                    class="minor table-input storage-page__input"
                    data-testid="StorageInputModal-InputStateRegister"
                    size="small"
                    :min="0"
                  />
                </div>
              </div>

              <template v-if="isUniversalAnalogMode">
                <div class="storage-modal__section">
                  <h4 class="storage-modal__section-title">Тип датчика</h4>

                  <div class="storage-modal__grid storage-modal__grid_two">
                    <div class="storage-modal__field">
                      <div class="storage-modal__label">Тип датчика</div>
                      <YInputNumber
                        v-model="inputModal.form.sensorType"
                        class="minor table-input storage-page__input"
                        data-testid="StorageInputModal-SensorType"
                        size="small"
                        :max="13"
                        :min="1"
                      />
                    </div>

                    <div class="storage-modal__field">
                      <div class="storage-modal__label">
                        Тип датчика регистр
                      </div>
                      <YInputNumber
                        v-model="inputModal.form.sensorTypeRegister"
                        class="minor table-input storage-page__input"
                        data-testid="StorageInputModal-SensorTypeRegister"
                        size="small"
                        :min="0"
                      />
                    </div>
                  </div>
                </div>

                <div class="storage-modal__section">
                  <h4 class="storage-modal__section-title">
                    Постоянное время фильтра
                  </h4>

                  <div class="storage-modal__grid storage-modal__grid_two">
                    <div class="storage-modal__field">
                      <div class="storage-modal__label">
                        Постоянное время фильтра, сек
                      </div>
                      <YInputNumber
                        v-model="inputModal.form.filterTime"
                        class="minor table-input storage-page__input"
                        data-testid="StorageInputModal-FilterTime"
                        size="small"
                        :max="60"
                        :min="0.01"
                        :step="0.01"
                      />
                    </div>

                    <div class="storage-modal__field">
                      <div class="storage-modal__label">
                        Постоянное время фильтра регистр
                      </div>
                      <YInputNumber
                        v-model="inputModal.form.filterTimeRegister"
                        class="minor table-input storage-page__input"
                        data-testid="StorageInputModal-FilterTimeRegister"
                        size="small"
                        :min="0"
                      />
                    </div>
                  </div>
                </div>

                <div class="storage-modal__section">
                  <h4 class="storage-modal__section-title">
                    Нижняя граница измерения
                  </h4>

                  <div class="storage-modal__grid storage-modal__grid_two">
                    <div class="storage-modal__field">
                      <div class="storage-modal__label">
                        Нижняя граница измерения, мА
                      </div>
                      <YInputNumber
                        v-model="inputModal.form.measureLower"
                        class="minor table-input storage-page__input"
                        data-testid="StorageInputModal-MeasureLower"
                        size="small"
                        :max="40"
                        :min="-40"
                      />
                    </div>

                    <div class="storage-modal__field">
                      <div class="storage-modal__label">
                        Нижняя граница измерения регистр
                      </div>
                      <YInputNumber
                        v-model="inputModal.form.measureLowerRegister"
                        class="minor table-input storage-page__input"
                        data-testid="StorageInputModal-MeasureLowerRegister"
                        size="small"
                        :min="0"
                      />
                    </div>
                  </div>
                </div>

                <div class="storage-modal__section">
                  <h4 class="storage-modal__section-title">
                    Верхняя граница измерения
                  </h4>

                  <div class="storage-modal__grid storage-modal__grid_two">
                    <div class="storage-modal__field">
                      <div class="storage-modal__label">
                        Верхняя граница измерения
                      </div>
                      <YInputNumber
                        v-model="inputModal.form.measureUpper"
                        class="minor table-input storage-page__input"
                        data-testid="StorageInputModal-MeasureUpper"
                        size="small"
                      />
                    </div>

                    <div class="storage-modal__field">
                      <div class="storage-modal__label">
                        Верхняя граница измерения регистр
                      </div>
                      <YInputNumber
                        v-model="inputModal.form.measureUpperRegister"
                        class="minor table-input storage-page__input"
                        data-testid="StorageInputModal-MeasureUpperRegister"
                        size="small"
                        :min="0"
                      />
                    </div>
                  </div>
                </div>

                <div class="storage-modal__section">
                  <h4 class="storage-modal__section-title">
                    Измеренное значение
                  </h4>

                  <div class="storage-modal__field">
                    <div class="storage-modal__label">
                      Измеренное значение регистр
                    </div>
                    <YInputNumber
                      v-model="inputModal.form.measuredValueRegister"
                      class="minor table-input storage-page__input"
                      data-testid="StorageInputModal-MeasuredValueRegister"
                      size="small"
                      :min="0"
                    />
                  </div>
                </div>
              </template>

              <template v-if="isFastInput">
                <div class="storage-modal__section">
                  <h4 class="storage-modal__section-title">
                    Фронты входных импульсов
                  </h4>

                  <div class="storage-modal__grid storage-modal__grid_two">
                    <div class="storage-modal__field">
                      <div class="storage-modal__label">
                        Фронт входных импульсов
                      </div>
                      <YBaseFilter
                        v-model="inputModal.form.pulseFront"
                        class="storage-modal__filter"
                        data-testid="StorageInputModal-PulseFront"
                        default-option="Входящий"
                        :options="pulseFrontOptions"
                      />
                    </div>

                    <div class="storage-modal__field">
                      <div class="storage-modal__label">
                        Фронт захвата регистр
                      </div>
                      <YInputNumber
                        v-model="inputModal.form.pulseFrontRegister"
                        class="minor table-input storage-page__input"
                        data-testid="StorageInputModal-PulseFrontRegister"
                        size="small"
                        :min="0"
                      />
                    </div>
                  </div>
                </div>

                <div v-if="isFastPulseMode" class="storage-modal__section">
                  <h4 class="storage-modal__section-title">
                    Сброс счётчика импульсов
                  </h4>

                  <div class="storage-modal__field">
                    <div class="storage-modal__label">
                      Сброс счётчика импульсов регистр
                    </div>
                    <YInputNumber
                      v-model="inputModal.form.pulseResetRegister"
                      class="minor table-input storage-page__input"
                      data-testid="StorageInputModal-PulseResetRegister"
                      size="small"
                      :min="0"
                    />
                  </div>
                </div>

                <div class="storage-modal__section">
                  <h4 class="storage-modal__section-title">Диагностика</h4>

                  <div class="storage-modal__field">
                    <div class="storage-modal__label">Регистр диагностики</div>
                    <YInputNumber
                      v-model="inputModal.form.diagnosticsRegister"
                      class="minor table-input storage-page__input"
                      data-testid="StorageInputModal-DiagnosticsRegister"
                      size="small"
                      :min="0"
                    />
                  </div>
                </div>
              </template>
            </div>

            <aside class="storage-modal__help">
              <h4 class="storage-modal__help-title">Справка</h4>
              <p>
                Дискретный — 0 или 1, сигнал кнопки допустим включена или нет,
                либо данный вход может менять с 0 на 1 с определённой частотой.
              </p>
              <p>
                Антидребезг — фильтр антидребезга. Если есть помехи,
                пользователь увеличивает это значение, чтобы данные были более
                точными.
              </p>
            </aside>
          </div>
        </template>

        <template #bottom>
          <div class="storage-modal__buttons">
            <YButton type="outline" @click="closeInputModal">Отмена</YButton>
            <YButton @click="saveInputModal">
              {{ inputModal.mode === 'create' ? 'Добавить' : 'Сохранить' }}
            </YButton>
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
                size="small"
                :min="1"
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
              type="minor"
            />
          </div>

          <div class="storage-modal__field">
            <div class="storage-modal__label">Регистр</div>
            <YInputNumber
              v-model="outputModal.form.register"
              class="minor table-input storage-page__input"
              data-testid="StorageOutputModal-Register"
              size="small"
              :min="0"
            />
          </div>

          <div class="storage-modal__warning">
            Может принимать значение только 0/1
          </div>
        </template>

        <template #bottom>
          <div class="storage-modal__buttons">
            <YButton type="outline" @click="closeOutputModal">Отмена</YButton>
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
  HeadTableRowNew as YHeadTableRowNew,
  Icon as YIcon,
  Input as YInput,
  InputNumber as YInputNumber,
  Search as YSearch,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  Textarea as YTextarea
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import useIOApi from '@/api/io';
import { useIOStore } from '@/stores/io';
import type {
  FastMode,
  ICommonIORegister,
  IInput,
  IOType,
  IOutput,
  InputType,
  PulseFront,
  UniversalMode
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
const isLoading = ref(false);
const isSaving = ref(false);
const commonRegisterSavingKeys = ref(new Set<string>());

const inputTypeOptions: Array<{ key: InputType; value: string }> = [
  { key: 'discrete', value: 'Дискретный' },
  { key: 'fast-discrete', value: 'Быстрый дискретный' },
  { key: 'universal', value: 'Универсальный' }
];

const fastModeOptions: Array<{ key: FastMode; value: string }> = [
  { key: 'discrete', value: 'Дискретный' },
  { key: 'pulses', value: 'Простые импульсы' },
  { key: 'encoder', value: 'Энкодер' }
];

const universalModeOptions: Array<{ key: UniversalMode; value: string }> = [
  { key: 'discrete', value: 'Дискретный' },
  { key: 'analog', value: 'Аналоговый' }
];

const pulseFrontOptions: Array<{ key: PulseFront; value: string }> = [
  { key: 'rising', value: 'Входящий' },
  { key: 'falling', value: 'Спадающий' }
];

const getNextSystemNumber = (items: Array<{ systemNumber: number }>): number =>
  items.reduce((max, item) => Math.max(max, item.systemNumber), 0) + 1;

const createDefaultInputForm = (
  inputType: InputType,
  systemNumber = getNextSystemNumber(ioStore.allInputs)
): InputForm => ({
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
  diagnosticsRegister: null
});

const createDefaultOutputForm = (
  systemNumber = getNextSystemNumber(ioStore.allOutputs)
): OutputForm => ({
  name: 'Выход 1',
  systemNumber,
  description: '',
  register: null
});

const sections = reactive<StorageSection[]>([
  {
    key: 'discrete-inputs',
    title: 'Дискретные входы',
    parameters: [
      {
        key: 'read-register',
        label: 'Общий регистр для чтения дискретных входов:',
        value: 0,
        ioType: 'input',
        inputOutputType: 'discrete',
        registerId: null
      }
    ],
    rows: [],
    searchQuery: '',
    selectedId: null
  },
  {
    key: 'fast-discrete-inputs',
    title: 'Быстрые дискретные входы',
    parameters: [
      {
        key: 'read-register',
        label: 'Общий регистр для чтения быстрых дискретных входов:',
        value: 0,
        ioType: 'input',
        inputOutputType: 'fast-discrete',
        registerId: null
      }
    ],
    rows: [],
    searchQuery: '',
    selectedId: null
  },
  {
    key: 'universal-inputs',
    title: 'Универсальные входы',
    parameters: [
      {
        key: 'read-register',
        label: 'Общий регистр для чтения универсальных входов:',
        value: 0,
        ioType: 'input',
        inputOutputType: 'universal',
        registerId: null
      }
    ],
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
  mode: 'create' | 'edit';
  sectionKey: string;
  editId: number | null;
  form: InputForm;
}>({
  show: false,
  open: false,
  mode: 'create',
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

const isFastInput = computed(
  () => inputModal.form.inputType === 'fast-discrete'
);

const isUniversalInput = computed(
  () => inputModal.form.inputType === 'universal'
);

const isFastPulseMode = computed(
  () => isFastInput.value && inputModal.form.fastMode === 'pulses'
);

const isUniversalDiscreteMode = computed(
  () =>
    inputModal.form.inputType === 'universal' &&
    inputModal.form.universalMode === 'discrete'
);

const isUniversalAnalogMode = computed(
  () =>
    inputModal.form.inputType === 'universal' &&
    inputModal.form.universalMode === 'analog'
);

const isDebounceVisible = computed(
  () =>
    inputModal.form.inputType === 'discrete' ||
    (inputModal.form.inputType === 'fast-discrete' &&
      inputModal.form.fastMode === 'discrete') ||
    isUniversalDiscreteMode.value
);

const getFilteredRows = (section: StorageSection): StorageItem[] => {
  const q = section.searchQuery.trim().toLowerCase();
  if (!q) return section.rows;

  return section.rows.filter(item => item.name.toLowerCase().includes(q));
};

const selectItem = (section: StorageSection, id: number): void => {
  section.selectedId = section.selectedId === id ? null : id;
};

const onSearch = (section: StorageSection, value: string): void => {
  section.searchQuery = value;
};

const getInputTypeBySection = (section: StorageSection): InputType => {
  if (section.key === 'fast-discrete-inputs') return 'fast-discrete';
  if (section.key === 'universal-inputs') return 'universal';
  return 'discrete';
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
  setSectionRows(
    'fast-discrete-inputs',
    ioStore.getInputsByType('fast-discrete')
  );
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
  if (section.key === 'outputs') {
    outputModal.mode = 'create';
    outputModal.editId = null;
    assignOutputForm(createDefaultOutputForm());
    openModal(outputModal);
    return;
  }

  inputModal.mode = 'create';
  inputModal.sectionKey = section.key;
  inputModal.editId = null;
  assignInputForm(createDefaultInputForm(getInputTypeBySection(section)));
  openModal(inputModal);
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
      register: output.register
    });
    openModal(outputModal);
    return;
  }

  const input = current as IInput;
  inputModal.mode = 'edit';
  inputModal.sectionKey = section.key;
  inputModal.editId = input.id;
  assignInputForm({ ...input });
  openModal(inputModal);
};

const closeInputModal = (): void => {
  closeModal(inputModal);
};

const closeOutputModal = (): void => {
  closeModal(outputModal);
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const buildInputPayload = (): Omit<IInput, 'id'> => ({
  ...inputModal.form,
  name: inputModal.form.name.trim() || 'Вход'
});

const buildOutputPayload = (): Omit<IOutput, 'id'> => ({
  ...outputModal.form,
  name: outputModal.form.name.trim() || 'Выход',
  register: outputModal.form.register ?? 0
});

const saveInputModal = async (): Promise<void> => {
  if (isSaving.value) return;

  isSaving.value = true;

  try {
    let savedInput: IInput;
    if (inputModal.mode === 'edit' && inputModal.editId) {
      savedInput = await ioApi.updateInput({
        id: inputModal.editId,
        ...buildInputPayload()
      });
    } else {
      savedInput = await ioApi.createInput(buildInputPayload());
    }

    ioStore.upsertInput(savedInput);
    syncSectionsFromStore();

    const section = getSectionByKey(inputModal.sectionKey);
    if (section) section.selectedId = savedInput.id;

    showMessage(
      '',
      inputModal.mode === 'create' ? 'Вход создан' : 'Вход обновлён',
      's'
    );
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
  value: number | null
): Promise<void> => {
  const savingKey = getCommonRegisterSavingKey(parameter);
  if (commonRegisterSavingKeys.value.has(savingKey)) return;

  const registerValue = value ?? 0;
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

const loadStorage = async (): Promise<void> => {
  if (isLoading.value) return;

  isLoading.value = true;

  try {
    const [inputs, outputs, commonRegisters] = await Promise.all([
      ioApi.fetchInputs(),
      ioApi.fetchOutputs(),
      ioApi.fetchCommonIORegisters()
    ]);

    ioStore.setInputs(inputs);
    ioStore.setOutputs(outputs);
    ioStore.setCommonIORegisters(commonRegisters);
    syncSectionsFromStore();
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
  width: 980px;

  & :deep(.modal-yui-kit__modal-content) {
    width: 980px;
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
  display: grid;
  grid-template-columns: minmax(0, 1fr) 260px;
  gap: 18px;
  align-items: start;
}

.storage-modal__form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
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

.storage-modal__help {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border: 1px solid #dbe4f0;
  border-radius: 5px;
  background: #f8fafc;
  color: #1e293b;
}

.storage-modal__help-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

.storage-modal__help p {
  margin: 0;
  font-size: 13px;
  line-height: 145%;
}

.storage-modal__warning {
  padding: 10px 12px;
  border: 1px solid #f2d48a;
  border-radius: 5px;
  background: #fff8e6;
  color: #7a5200;
  font-size: 14px;
  line-height: 140%;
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

  .storage-modal__main {
    grid-template-columns: 1fr;
  }

  .storage-modal__help {
    position: static;
  }
}

@media (max-width: 720px) {
  .storage-modal__grid_two {
    grid-template-columns: 1fr;
  }
}
</style>
