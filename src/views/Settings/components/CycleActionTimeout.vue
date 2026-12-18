<template>
  <div class="action-timeout nodrag nopan" @click.stop @mousedown.stop>
    <label class="action-timeout__field">
      Время выполнения, сек
      <input
        max="2147483.647"
        min="0.001"
        step="0.001"
        type="number"
        :disabled="modelValue == null"
        :value="seconds"
        @input="changeSeconds"
      />
    </label>
    <label class="action-timeout__option">
      <YCheckbox
        :key="checkboxVersion"
        :model-value="modelValue != null"
        @update:model-value="toggleCondition"
      />
      {{ branching ? 'Условие' : 'Авария при превышении времени выполнения' }}
    </label>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';
import { Checkbox as YCheckbox } from '@pksep/yui';

const props = defineProps<{
  modelValue?: number | null;
  branching?: boolean;
}>();
const emit = defineEmits<{ 'update:modelValue': [value: number | null] }>();
const seconds = ref(String(props.modelValue ?? 1));
const checkboxVersion = ref(0);

async function toggleCondition(checked: boolean): Promise<void> {
  emit('update:modelValue', checked ? Number(seconds.value) : null);
  await nextTick();

  // YCheckbox хранит своё состояние. Пока удаление ждёт подтверждения,
  // действующее условие и его флажок должны оставаться включёнными.
  if (checked !== (props.modelValue != null)) checkboxVersion.value++;
}

watch(
  () => props.modelValue,
  value => {
    if (value != null && Number(seconds.value) !== value)
      seconds.value = String(value);
  }
);

function changeSeconds(event: Event): void {
  const input = event.currentTarget;
  if (!(input instanceof HTMLInputElement)) return;

  seconds.value = input.value;
  emit('update:modelValue', Number(input.value));
}
</script>

<style scoped>
.action-timeout {
  display: grid;
  gap: 12px;
  padding: 12px;
  border-top: 1px solid var(--border-table, #e5e7eb);
  font-size: 13px;
}

.action-timeout__field,
.action-timeout__option {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-timeout__field {
  justify-content: space-between;
}

.action-timeout__field input {
  width: 84px;
  padding: 4px 6px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: var(--surface-input-secondary, var(--background-light-color));
  font: inherit;
}

.action-timeout__field input:focus {
  outline: 1px solid var(--border-hover, var(--border-primary-color));
}

.action-timeout__option {
  line-height: 1.4;
  cursor: pointer;
}

.action-timeout__option input {
  flex-shrink: 0;
}
</style>
