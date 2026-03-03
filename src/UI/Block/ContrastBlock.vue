<template>
  <div class="contrast-block">
    <slot />
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: 'ContrastBlock'
});
</script>

<style scoped>
.contrast-block {
  padding: 15px;
  border-radius: 5px;
  background-color: var(--background-light-color);
}
</style>
