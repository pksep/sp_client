<template>
  <YTooltip
    size="small"
    type="black"
    :hint="props.full"
    :position="props.position"
  >
    {{ props.short }}
  </YTooltip>
</template>

<script setup lang="ts">
import type { IAbbrevitedTextProps } from './interfaces/interfaces';

const props = withDefaults(defineProps<IAbbrevitedTextProps>(), {
  position: 'bottom-left'
});
</script>
