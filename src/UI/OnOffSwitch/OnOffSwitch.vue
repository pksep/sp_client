<template>
  <div class="on-off-switch">
    <button
      class="on-off-switch__btn on-off-switch__btn--on"
      type="button"
      :class="{ 'on-off-switch__btn--active': modelValue === true }"
      @click="$emit('update:modelValue', true)"
    >
      Вкл
    </button>
    <button
      class="on-off-switch__btn on-off-switch__btn--off"
      type="button"
      :class="{ 'on-off-switch__btn--active': modelValue === false }"
      @click="$emit('update:modelValue', false)"
    >
      Выкл
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: boolean;
}>();

defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
}>();
</script>

<style scoped>
.on-off-switch {
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.on-off-switch__btn {
  border: none;
  outline: none;
  cursor: pointer;
  font-weight: 700;
  font-size: 13px;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    background 0.2s,
    color 0.2s;
  background: #e2e8f0;
  color: #94a3b8;
  border-radius: 0;
  padding: 0;
  min-height: 100%;
}

.on-off-switch__btn--on.on-off-switch__btn--active {
  background: #16a34a;
  color: #fff;
}

.on-off-switch__btn--off.on-off-switch__btn--active {
  background: #dc2626;
  color: #fff;
}

.on-off-switch__btn:hover:not(.on-off-switch__btn--active) {
  background: #cbd5e1;
}
</style>
