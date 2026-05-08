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
          : 'Редактирование переменной')
      }}
    </template>

    <template #default>
      <div class="variable-edit-modal__field">
        <div class="variable-edit-modal__label">Название</div>
        <YInput
          v-model="localForm.name"
          class="minor"
          :data-testid="`${dataTestidPrefix}-Name`"
          placeholder="Введите название"
        />
      </div>

      <div class="variable-edit-modal__field">
        <div class="variable-edit-modal__label">Описание</div>
        <YTextarea
          v-model="localForm.description"
          class="variable-edit-modal__textarea"
          :data-testid="`${dataTestidPrefix}-Description`"
          placeholder="Введите описание"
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
            class="variable-edit-modal__input"
            :data-testid="`${dataTestidPrefix}-RegisterAddress`"
            input-message=""
            :min="0"
            :size="SizesEnum.small"
          />
        </div>

        <template v-if="localForm.fieldType !== 'Boolean'">
          <div class="variable-edit-modal__field">
            <div class="variable-edit-modal__label">Мин</div>
            <YInputNumber
              class="variable-edit-modal__input"
              :data-testid="`${dataTestidPrefix}-MinValue`"
              input-message=""
              :max="localForm.maxValue ?? undefined"
              :model-value="localForm.minValue ?? undefined"
              :size="SizesEnum.small"
              :step="rangeStep"
              @update:model-value="handleMinValueChange"
            />
          </div>

          <div class="variable-edit-modal__field">
            <div class="variable-edit-modal__label">Макс</div>
            <YInputNumber
              class="variable-edit-modal__input"
              :data-testid="`${dataTestidPrefix}-MaxValue`"
              input-message=""
              :min="localForm.minValue ?? undefined"
              :model-value="localForm.maxValue ?? undefined"
              :size="SizesEnum.small"
              :step="rangeStep"
              @update:model-value="handleMaxValueChange"
            />
          </div>
        </template>
      </div>

      <div
        class="variable-edit-modal__filters-row"
        :class="{
          'variable-edit-modal__filters-row_triple':
            localForm.fieldType !== 'Boolean' && localForm.unit === 'tons',
          'variable-edit-modal__filters-row_single':
            localForm.fieldType === 'Boolean'
        }"
      >
        <div class="variable-edit-modal__filter-field">
          <div class="variable-edit-modal__label">Тип поля:</div>
          <YBaseFilter
            v-model="localForm.fieldType"
            class="variable-edit-modal__filter"
            :data-testid="`${dataTestidPrefix}-FieldType`"
            default-option="Число"
            :options="fieldTypeOptions"
            title="Тип поля"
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
            :data-testid="`${dataTestidPrefix}-Unit`"
            default-option="Не выбрано"
            is-search
            :options="unitOptions"
            title="ЕИ"
          />
        </div>

        <div
          v-if="localForm.fieldType !== 'Boolean' && localForm.unit === 'tons'"
          class="variable-edit-modal__filter-field"
        >
          <div class="variable-edit-modal__label">Целевой механизм:</div>
          <YBaseFilter
            v-model="localForm.targetMechanism"
            class="variable-edit-modal__filter"
            :data-testid="`${dataTestidPrefix}-TargetMechanism`"
            default-option="Не выбрано"
            :options="targetMechanismOptions"
            title="Целевой механизм"
          />
        </div>
      </div>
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
import { computed, reactive, watch } from 'vue';
import {
  BaseFilter as YBaseFilter,
  Button as YButton,
  ButtonTypeEnum,
  Input as YInput,
  InputNumber as YInputNumber,
  SizesEnum,
  Textarea as YTextarea,
  TextareaTypeEnum
} from '@pksep/yui';
import ModalRight from '@/UI/ModalRight.vue';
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

const localForm = reactive<VariableForm>({
  name: '',
  description: '',
  registerAddress: 0,
  fieldType: 'Number',
  unit: 'none',
  minValue: null,
  maxValue: null,
  targetMechanism: 'none'
});

const dataTestidPrefix = computed(() => props.dataTestidPrefix);
const rangeStep = computed(() => (localForm.fieldType === 'Float' ? 0.1 : 1));
const isSaveDisabled = computed(() => props.isSaving || !localForm.name.trim());

const setLocalForm = (form: VariableForm) => {
  localForm.name = form.name;
  localForm.description = form.description;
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

const emitSave = () => {
  if (isSaveDisabled.value) return;

  emit('save', {
    name: localForm.name.trim(),
    description: localForm.description,
    registerAddress: localForm.registerAddress,
    fieldType: localForm.fieldType,
    unit: localForm.unit,
    minValue: localForm.minValue,
    maxValue: localForm.maxValue,
    targetMechanism: localForm.targetMechanism
  });
};

watch(
  () => props.form,
  form => setLocalForm(form),
  { immediate: true, deep: true }
);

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
  grid-template-columns: minmax(220px, 0.9fr) minmax(300px, 1.1fr);
  gap: 16px;
}

.variable-edit-modal__filters-row_triple {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.variable-edit-modal__filters-row_single {
  grid-template-columns: minmax(0, 1fr);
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

.variable-edit-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>
