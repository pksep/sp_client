<template>
  <div class="variable-select">
    <label class="variable-select__system-filter">
      <YCheckbox
        v-model="showSystemVariables"
        data-testid="VariableSelect-ShowSystem"
      />
      <span>Показывать системные</span>
    </label>
    <YBaseFilter
      v-bind="$attrs"
      title="Переменная"
      is-search
      :default-option="selectedVariableName"
      :model-value="modelValue"
      :options="options"
      @update:model-value="value => emit('update:modelValue', String(value))"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { BaseFilter as YBaseFilter, Checkbox as YCheckbox } from '@pksep/yui';
import type { IVariable } from '@/stores/interfaces/variable';
import { getSelectableVariables } from '@/utils/variable-visibility';

defineOptions({ name: 'VariableSelect', inheritAttrs: false });
const props = defineProps<{
  modelValue: string;
  variables: IVariable[];
}>();
const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();
const showSystemVariables = ref(false);
const options = computed(() => [
  { key: '', value: 'Не выбрано' },
  ...getSelectableVariables(props.variables, showSystemVariables.value).map(
    variable => ({ key: String(variable.id), value: variable.name })
  )
]);
// Keep the saved binding visible without adding hidden variables to the menu.
const selectedVariableName = computed(
  () =>
    props.variables.find(variable => String(variable.id) === props.modelValue)
      ?.name ?? 'Не выбрано'
);
</script>

<style scoped>
.variable-select {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.variable-select__system-filter {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  font-size: 14px;
  line-height: 20px;
  cursor: pointer;
}
</style>
