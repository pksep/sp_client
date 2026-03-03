<template>
  <div class="row-label" :data-testid>
    <div class="row-label__label" :data-testid="`${dataTestid}-label`">
      <slot name="title" />
    </div>

    <div
      ref="value"
      class="row-label__value"
      :data-testid="`${dataTestid}-value`"
    >
      <slot />
    </div>

    <CopyIcon
      v-if="isCanCopy"
      class="row-label__copy"
      :content="valueRef ? valueRef.innerText : ''"
      :data-testid="`${dataTestid}-copyIcon`"
    />
  </div>
</template>

<script setup lang="ts">
import CopyIcon from '@/UI/CopyIcon/CopyIcon.vue';
import { IRowLabelProps } from '@/UI/Labels/interface/interface';
import { useTemplateRef } from 'vue';

defineOptions({
  name: 'RowLabel'
});

withDefaults(defineProps<IRowLabelProps>(), {
  dataTestid: 'RowLabel',
  isCanCopy: false
});

const valueRef = useTemplateRef<HTMLElement | null>('value');
</script>

<style scoped>
.row-label {
  display: flex;
  gap: 10px;

  font-size: 18px;
  color: var(--text-color);
}
.row-label__label {
  color: var(--primary-color);
  align-self: flex-start;
  flex-shrink: 0;
}

.row-label__value {
  overflow-wrap: anywhere;
  hyphens: auto;
}

.row-label__copy {
  align-self: flex-start;
  flex-shrink: 0;
}
</style>
