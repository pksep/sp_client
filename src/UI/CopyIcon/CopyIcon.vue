<template>
  <YTooltip class="copy-icon" hint="Копировать" position="top-right">
    <YIcon
      class="copy-icon__icon"
      height="24"
      name="copy"
      width="24"
      @click="copyToClipboard(content)"
    />
  </YTooltip>
</template>

<script setup lang="ts">
import { ICopyIconProps } from '@/UI/CopyIcon/interface';
import { copyToClipboard } from '@/utils/copy-to-clipboard';

defineOptions({
  name: 'CopyIcon'
});

defineProps<ICopyIconProps>();
</script>

<style scoped>
.copy-icon {
  display: flex;
  justify-content: center;
}

.copy-icon__icon {
  cursor: pointer;
}

:deep(.copy-icon__icon path) {
  transition: all 0.2 ease;
}

:deep(.copy-icon__icon:hover path) {
  fill: var(--primary-color);
}
</style>
