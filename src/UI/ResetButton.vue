<template>
  <YTooltip
    class="reset-button-component"
    hint="Сбросить всё"
    position="top-right"
  >
    <YButton
      class="reset-button-component__button"
      size="small"
      type="ghost"
      @click="emits('click')"
    >
      <YIcon height="16px" name="reset" width="16px" />
    </YButton>
  </YTooltip>
</template>

<script setup lang="ts">
defineOptions({
  name: 'ResetButton'
});

const emits = defineEmits(['click']);
</script>

<style scoped>
.reset-button-component {
  & .reset-button-component__button {
    min-height: 32px;
    padding: 7px;
    background-color: var(--white);
  }
}
</style>
