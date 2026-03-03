<template>
  <label class="chip" :class="chipClass">
    <input v-model="model" class="chip__input" :name :type :value />
    <slot></slot>
  </label>
</template>

<script setup lang="ts" generic="T">
import { IChipProps } from '@/UI/Chips/interface';
import { computed } from 'vue';

defineOptions({
  name: 'Chip'
});

const props = withDefaults(defineProps<IChipProps<T>>(), {
  type: 'checkbox',
  variant: 'default'
});

const chipClass = computed(() => [
  {
    chip_default: props.variant === 'default',
    chip_danger: props.variant === 'danger',
    chip_disabled: props.disabled
  }
]);

const model = defineModel();
</script>

<style scoped>
.chip {
  padding: 8px 10px;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;

  border-radius: 15px;
  border: 1px solid var(--border-color);

  background-color: var(--white);
  color: var(--text-color);

  transition: all 0.2s ease;

  font-size: 14px;
}

.chip:hover {
  border: 1px solid var(--border-primary-color);
}

.chip_danger {
  border: 1px solid var(--error-color);
}
.chip_danger:hover {
  color: var(--error-color);
  border: 1px solid var(--error-color);
}

.chip__input {
  position: absolute;
  appearance: none;
  opacity: 0;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;

  cursor: pointer;
}

.chip:has(.chip__input:checked) {
  border: 1px solid var(--primary-color);
  color: var(--primary-color);
}

.chip_danger:has(.chip__input:checked) {
  border: 1px solid var(--error-color);
  background-color: var(--ban-color);
  color: var(--error-color);
}

.chip_disabled {
  pointer-events: none;
  background-color: var(--button-neutral-color);
  color: var(--text-light-color);
}
</style>
