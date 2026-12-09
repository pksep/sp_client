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
    <button
      class="action-timeout__switch"
      role="switch"
      type="button"
      :aria-checked="modelValue != null"
      @click="
        emit('update:modelValue', modelValue == null ? Number(seconds) : null)
      "
    >
      <YToggle aria-hidden="true" inert :model-value="modelValue != null" />
      Авария при превышении времени выполнения
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { Toggle as YToggle } from '@pksep/yui';

const props = defineProps<{ modelValue?: number | null }>();
const emit = defineEmits<{ 'update:modelValue': [value: number | null] }>();
const seconds = ref(String(props.modelValue ?? 1));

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
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--border-table, #e5e7eb);
  font-size: 13px;
}

.action-timeout__field,
.action-timeout__switch {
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

.action-timeout__switch {
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
</style>
