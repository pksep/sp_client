<template>
  <ModalRight
    v-if="show"
    class="variable-edit-modal"
    :open="show"
    @unmount-close="$emit('close')"
  >
    <template #title>
      {{
        title ??
        (mode === 'create'
          ? 'Создание переменной'
          : form.sourceInputId != null ? form.name : 'Редактирование переменной')
      }}
    </template>

    <template #default>
      <template v-if="form.sourceInputId == null">
        <div class="variable-edit-modal__field">
          <div class="variable-edit-modal__label">Название</div>
          <YInput
            v-model="localForm.name"
            class="minor"
            placeholder="Введите название"
            :data-testid="`${dataTestidPrefix}-Name`"
          />
        </div>

        <div class="variable-edit-modal__field">
          <div class="variable-edit-modal__label">Описание</div>
          <YTextarea
            v-model="localForm.description"
            class="variable-edit-modal__textarea"
            placeholder="Введите описание"
            :data-testid="`${dataTestidPrefix}-Description`"
            :type="TextareaTypeEnum.minor"
          />
        </div>

        <div
          class="variable-edit-modal__numbers-row"
          :class="{
            'variable-edit-modal__numbers-row_single':
              localForm.fieldType === 'Boolean'
          }"
        >
          <div class="variable-edit-modal__field">
            <div class="variable-edit-modal__label">Адрес регистра</div>
            <YInputNumber
              v-model="localForm.registerAddress"
              class="variable-edit-modal__input minor"
              input-message=""
              :data-testid="`${dataTestidPrefix}-RegisterAddress`"
              :min="0"
            />
          </div>

          <template v-if="localForm.fieldType !== 'Boolean'">
            <div class="variable-edit-modal__field">
              <div class="variable-edit-modal__label">Мин</div>
              <YInputNumber
                class="variable-edit-modal__input minor"
                input-message=""
                :data-testid="`${dataTestidPrefix}-MinValue`"
                :max="localForm.maxValue ?? undefined"
                :model-value="localForm.minValue ?? undefined"
                :step="rangeStep"
                @update:model-value="handleMinValueChange"
              />
            </div>

            <div class="variable-edit-modal__field">
              <div class="variable-edit-modal__label">Макс</div>
              <YInputNumber
                class="variable-edit-modal__input minor"
                input-message=""
                :data-testid="`${dataTestidPrefix}-MaxValue`"
                :min="localForm.minValue ?? undefined"
                :model-value="localForm.maxValue ?? undefined"
                :step="rangeStep"
                @update:model-value="handleMaxValueChange"
              />
            </div>
          </template>
        </div>

        <div
          class="variable-edit-modal__filters-row"
          :class="{
            'variable-edit-modal__filters-row_with-target':
              localForm.fieldType !== 'Boolean' && localForm.unit === 'tons',
            'variable-edit-modal__filters-row_boolean':
              localForm.fieldType === 'Boolean'
          }"
        >
          <div class="variable-edit-modal__filter-field">
            <div class="variable-edit-modal__label">Тип поля:</div>
            <YBaseFilter
              v-model="localForm.fieldType"
              class="variable-edit-modal__filter"
              default-option="Число"
              title="Тип поля"
              :data-testid="`${dataTestidPrefix}-FieldType`"
              :options="fieldTypeOptions"
            />
          </div>

          <div
            v-if="localForm.fieldType !== 'Boolean'"
            class="variable-edit-modal__filter-field"
          >
            <div class="variable-edit-modal__label">ЕИ:</div>
            <YBaseFilter
              v-model="localForm.unit"
              class="variable-edit-modal__filter"
              default-option="Не выбрано"
              title="ЕИ"
              is-search
              :data-testid="`${dataTestidPrefix}-Unit`"
              :options="unitOptions"
            />
          </div>

          <div class="variable-edit-modal__filter-field">
            <div class="variable-edit-modal__label">ПЛК:</div>
            <YBaseFilter
              v-model="selectedPlcKey"
              class="variable-edit-modal__filter"
              title="ПЛК"
              is-search
              :data-testid="`${dataTestidPrefix}-Plc`"
              :default-option="selectedPlcLabel"
              :disabled="!plcOptions.length"
              :options="plcOptions"
            />
          </div>

          <div
            v-if="localForm.fieldType !== 'Boolean' && localForm.unit === 'tons'"
            class="variable-edit-modal__filter-field variable-edit-modal__target-field"
          >
            <div class="variable-edit-modal__label">Целевой механизм:</div>
            <YBaseFilter
              v-model="localForm.targetMechanism"
              class="variable-edit-modal__filter"
              default-option="Не выбрано"
              title="Целевой механизм"
              :data-testid="`${dataTestidPrefix}-TargetMechanism`"
              :options="targetMechanismOptions"
            />
          </div>
        </div>
      </template>
      <label v-else class="variable-edit-modal__polling">
        <YCheckbox
          v-model="localForm.continuousPolling"
          :data-testid="`${dataTestidPrefix}-ContinuousPolling`"
          :size="CheckboxSizeEnum.small"
        />
        <span>Постоянный опрос</span>
      </label>
    </template>

    <template #bottom>
      <div class="variable-edit-modal__buttons">
        <YButton
          :data-testid="`${dataTestidPrefix}-Cancel`"
          :type="ButtonTypeEnum.outline"
          @click="$emit('close')"
        >
          Отменить
        </YButton>

        <YButton
          :data-testid="`${dataTestidPrefix}-Save`"
          :disabled="isSaveDisabled"
          @click="emitSave"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';
import {
  BaseFilter as YBaseFilter,
  Button as YButton,
  ButtonTypeEnum,
  Checkbox as YCheckbox,
  CheckboxSizeEnum,
  Input as YInput,
  InputNumber as YInputNumber,
  Textarea as YTextarea,
  TextareaTypeEnum
} from '@pksep/yui';
import ModalRight from '@/UI/ModalRight.vue';
import usePlcApi from '@/api/plc';
import { usePlcStore } from '@/stores/plc';
import type {
  IVariable,
  VariableFieldType,
  VariableTargetMechanism,
  VariableUnit
} from '@/stores/interfaces/variable';

type VariableForm = Omit<IVariable, 'id'>;

const props = withDefaults(
  defineProps<{
    show: boolean;
    form: VariableForm;
    mode?: 'create' | 'edit';
    title?: string;
    dataTestidPrefix?: string;
    isSaving?: boolean;
  }>(),
  {
    mode: 'edit',
    dataTestidPrefix: 'VariableModal',
    isSaving: false
  }
);

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save', payload: VariableForm): void;
}>();

const plcApi = usePlcApi();
const plcStore = usePlcStore();

const fieldTypeOptions: Array<{ key: VariableFieldType; value: string }> = [
  { key: 'Number', value: 'Число' },
  { key: 'Float', value: 'Число с точкой' },
  { key: 'Boolean', value: 'Логическое' }
];

const unitOptions: Array<{ key: VariableUnit; value: string }> = [
  { key: 'none', value: 'Не выбрано' },
  { key: 'tons', value: 'Тонны' }
];

const targetMechanismOptions: Array<{
  key: VariableTargetMechanism;
  value: string;
}> = [
  { key: 'none', value: 'Не выбрано' },
  { key: 'bath', value: 'Ванна' },
  { key: 'rod', value: 'Шток' }
];

const localForm = reactive<VariableForm & { continuousPolling: boolean }>({
  name: '',
  continuousPolling: false,
  description: '',
  plcId: null,
  registerAddress: 0,
  fieldType: 'Number',
  unit: 'none',
  minValue: null,
  maxValue: null,
  targetMechanism: 'none'
});

const dataTestidPrefix = computed(() => props.dataTestidPrefix);
const plcOptions = computed(() =>
  plcStore.allPlcs.map(plc => ({
    key: String(plc.id),
    value: plc.name
  }))
);
const firstPlcId = computed(() =>
  plcOptions.value[0] ? Number(plcOptions.value[0].key) : null
);
const selectedPlcKey = computed({
  get: () => (localForm.plcId ? String(localForm.plcId) : ''),
  set: value => {
    const nextValue = Array.isArray(value) ? value[0] : value;
    localForm.plcId = nextValue ? Number(nextValue) : null;
  }
});
const selectedPlcLabel = computed(() => {
  if (!plcOptions.value.length) return 'Не выбрано';

  const selected = plcOptions.value.find(
    option => option.key === selectedPlcKey.value
  );

  return selected?.value ?? plcOptions.value[0].value;
});
const rangeStep = computed(() => (localForm.fieldType === 'Float' ? 0.1 : 1));
const isSaveDisabled = computed(() => props.isSaving || !localForm.name.trim());

const setLocalForm = (form: VariableForm): void => {
  localForm.name = form.name;
  localForm.continuousPolling = form.continuousPolling === true;
  localForm.description = form.description;
  localForm.plcId = form.plcId ?? firstPlcId.value;
  localForm.registerAddress = form.registerAddress;
  localForm.fieldType = form.fieldType;
  localForm.unit = form.unit;
  localForm.minValue = form.minValue;
  localForm.maxValue = form.maxValue;
  localForm.targetMechanism = form.targetMechanism;
};

const normalizeRangeByFieldType = () => {
  if (localForm.fieldType !== 'Number') return;

  localForm.minValue =
    localForm.minValue === null ? null : Math.round(localForm.minValue);
  localForm.maxValue =
    localForm.maxValue === null ? null : Math.round(localForm.maxValue);
};

const handleMinValueChange = (value: number | null) => {
  localForm.minValue = value;

  if (
    value !== null &&
    localForm.maxValue !== null &&
    value > localForm.maxValue
  ) {
    localForm.maxValue = value;
  }

  normalizeRangeByFieldType();
};

const handleMaxValueChange = (value: number | null) => {
  localForm.maxValue = value;

  if (
    value !== null &&
    localForm.minValue !== null &&
    value < localForm.minValue
  ) {
    localForm.minValue = value;
  }

  normalizeRangeByFieldType();
};

const emitSave = (): void => {
  if (isSaveDisabled.value) return;

  emit('save', {
    name: localForm.name.trim(),
    sourceInputId: props.form.sourceInputId,
    continuousPolling: localForm.continuousPolling,
    description: localForm.description,
    plcId: localForm.plcId,
    registerAddress: localForm.registerAddress,
    fieldType: localForm.fieldType,
    unit: localForm.unit,
    minValue: localForm.minValue,
    maxValue: localForm.maxValue,
    targetMechanism: localForm.targetMechanism
  });
};

const ensureDefaultPlc = () => {
  if (localForm.plcId !== null) return;
  localForm.plcId = firstPlcId.value;
};

const loadPlcs = async () => {
  if (plcStore.allPlcs.length) {
    ensureDefaultPlc();
    return;
  }

  try {
    const plcs = await plcApi.fetchPlcs();
    plcStore.setPlcs(plcs);
    ensureDefaultPlc();
  } catch {
    ensureDefaultPlc();
  }
};

onMounted(loadPlcs);

watch(
  () => props.form,
  form => setLocalForm(form),
  { immediate: true, deep: true }
);

watch(plcOptions, ensureDefaultPlc, { immediate: true });

watch(
  () => localForm.fieldType,
  value => {
    if (value === 'Boolean') {
      localForm.unit = 'none';
      localForm.minValue = null;
      localForm.maxValue = null;
      localForm.targetMechanism = 'none';
      return;
    }

    normalizeRangeByFieldType();
  }
);

watch(
  () => localForm.unit,
  value => {
    if (value !== 'tons') {
      localForm.targetMechanism = 'none';
    }
  }
);
</script>

<style scoped>
.variable-edit-modal {
  width: 666px;

  & :deep(.modal-yui-kit__modal-content) {
    width: 666px;
  }
}

.variable-edit-modal__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.variable-edit-modal__label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

:deep(fieldset.variable-edit-modal__textarea textarea.input-yui-kit__input) {
  height: 110px;
  color: #181818;
}

.variable-edit-modal__input {
  --background: #eef4ff;
  width: 100%;
  max-width: 200px;
}

.variable-edit-modal__numbers-row {
  display: grid;
  grid-template-columns: minmax(220px, 1.2fr) repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.variable-edit-modal__numbers-row_single {
  grid-template-columns: minmax(0, 1fr);
}

.variable-edit-modal__numbers-row .variable-edit-modal__input {
  max-width: 100%;
}

.variable-edit-modal__filters-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.variable-edit-modal__filters-row_with-target {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.variable-edit-modal__filters-row_with-target
  .variable-edit-modal__target-field {
  grid-column: 1 / -1;
}

.variable-edit-modal__filters-row_boolean {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.variable-edit-modal__filter {
  min-width: 0;
  width: 100%;
}

.variable-edit-modal__filter-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.variable-edit-modal__filter :deep(.base-filter-yui-kit) {
  width: 100%;
  max-width: 100%;
}

.variable-edit-modal__polling {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 8px;
  font-size: 14px;
  cursor: pointer;
}

.variable-edit-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>
