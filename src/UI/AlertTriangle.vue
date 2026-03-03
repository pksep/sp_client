<template>
  <YTooltip
    class="discontinued-block"
    hint-class="alert-tooltip"
    position="top-right"
    :hint="props.text ? props.text : 'Нет описания...'"
  >
    <span class="warning-block">
      <YIcon height="20" name="alert-triangle" width="20" />
    </span>
  </YTooltip>
</template>
<script setup lang="ts">
const props = withDefaults(defineProps<{ text?: string }>(), {
  text: ''
});
</script>

<style lang="css" scoped>
:global(.alert-tooltip) {
  max-width: 400px;
  overflow-wrap: anywhere;
  hyphens: auto;
}
</style>
