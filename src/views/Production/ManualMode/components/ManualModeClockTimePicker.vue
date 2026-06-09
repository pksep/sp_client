<template>
  <div
    ref="rootRef"
    class="mm-clock-time-picker"
    v-bind="$attrs"
    @click.capture="scheduleClockOpen"
    @keydown.enter.capture="scheduleClockOpen"
    @keydown.space.capture="scheduleClockOpen"
  >
    <YTimePicker
      :disabled="disabled"
      :hide-clear-button="hideClearButton"
      :model-value="modelValue"
      @update:model-value="value => emit('update:modelValue', value)"
    />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { TimePicker as YTimePicker } from '@pksep/yui';

defineOptions({
  inheritAttrs: false
});

defineProps<{
  modelValue?: Date | string | null;
  disabled?: boolean;
  hideClearButton?: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: Date | string | null): void;
}>();

const rootRef = ref<HTMLElement | null>(null);
let frameId: number | null = null;
let timeoutId: number | null = null;

const clearScheduledSwitch = () => {
  if (frameId !== null) {
    window.cancelAnimationFrame(frameId);
    frameId = null;
  }

  if (timeoutId !== null) {
    window.clearTimeout(timeoutId);
    timeoutId = null;
  }
};

const isVisible = (element: Element) => element.getClientRects().length > 0;

const findActiveTimePickerDialog = () => {
  const dialogs = Array.from(
    document.querySelectorAll<HTMLElement>('.time-picker-dialog')
  );

  return dialogs.find(dialog => {
    const content = dialog.querySelector('.time-picker-dialog-content');
    return content && isVisible(content);
  });
};

const switchToClockIfNeeded = () => {
  const dialog = findActiveTimePickerDialog();
  if (!dialog || dialog.querySelector('.time-picker-clock')) return;

  dialog.querySelector<HTMLElement>('.time-picker-actions__switch')?.click();
};

const scheduleClockOpen = () => {
  clearScheduledSwitch();

  frameId = window.requestAnimationFrame(() => {
    frameId = null;
    timeoutId = window.setTimeout(() => {
      timeoutId = null;
      switchToClockIfNeeded();
    }, 0);
  });
};

const openClockPicker = () => {
  scheduleClockOpen();
  const trigger = rootRef.value?.querySelector<HTMLElement>(
    '.time-picker-select-content'
  );

  trigger?.dispatchEvent(
    new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      view: window
    })
  );
};

defineExpose({
  openClockPicker
});

onBeforeUnmount(clearScheduledSwitch);
</script>

<style scoped>
.mm-clock-time-picker {
  display: block;
}

.mm-clock-time-picker :deep(.time-picker-select) {
  width: 100%;
}
</style>
