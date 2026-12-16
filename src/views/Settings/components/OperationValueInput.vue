<template>
  <div class="operation-value-input">
    <YInput
      class="minor table-input operations-modal__value-input"
      hide-clear-button
      :data-testid="dataTestid"
      :disabled="disabled"
      :model-value="draft"
      @keydown.down.prevent="stepValue(-1)"
      @keydown.up.prevent="stepValue(1)"
      @update:model-value="updateDraft"
    />
    <div class="operation-value-input__buttons">
      <button
        aria-label="Увеличить значение"
        class="operation-value-input__button"
        type="button"
        :data-testid="`${dataTestid}-UpButton`"
        :disabled="disabled"
        @click="stepValue(1)"
        @mousedown.prevent
      >
        <YIcon :name="IconNameEnum.chevronUp" />
      </button>
      <button
        aria-label="Уменьшить значение"
        class="operation-value-input__button"
        type="button"
        :data-testid="`${dataTestid}-DownButton`"
        :disabled="disabled || parseOperationNumber(draft) <= (min ?? 0)"
        @click="stepValue(-1)"
        @mousedown.prevent
      >
        <YIcon :name="IconNameEnum.chevronDown" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { Input as YInput, Icon as YIcon, IconNameEnum } from '@pksep/yui';
import { parseOperationNumber } from '@/utils/operation-validation';

const props = defineProps<{
  modelValue?: number;
  optional?: boolean;
  min?: number;
  dataTestid: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  (event: 'update:modelValue', value: number): void;
  (event: 'clear'): void;
}>();

const draft = ref(
  Number.isFinite(props.modelValue) ? String(props.modelValue) : ''
);

watch(
  () => props.modelValue,
  value => {
    if (!Object.is(parseOperationNumber(draft.value), value)) {
      draft.value = Number.isFinite(value) ? String(value) : '';
    }
  }
);

const updateDraft = (value: string): void => {
  draft.value = value;

  if (props.optional && !value.trim()) {
    emit('clear');

    return;
  }

  emit('update:modelValue', parseOperationNumber(value));
};

const stepValue = (step: number): void => {
  const currentValue = parseOperationNumber(draft.value);
  const value = Math.max(
    props.min ?? 0,
    (Number.isFinite(currentValue) ? currentValue : 0) + step
  );

  updateDraft(String(value));
};
</script>

<style scoped>
.operation-value-input {
  position: relative;
  width: 72px;
  max-width: 100%;
}

.operation-value-input__buttons {
  position: absolute;
  top: 1px;
  right: 1px;
  bottom: 1px;
  display: flex;
  flex-direction: column;
  width: 18px;
}

.operation-value-input__button {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text-color, #181818);
  cursor: pointer;
}

.operation-value-input__button:disabled {
  opacity: 0.4;
  cursor: default;
}

.operation-value-input__button :deep(svg) {
  width: 12px;
  height: 12px;
}
</style>
