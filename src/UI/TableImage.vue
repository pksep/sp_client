<template>
  <div class="table__image-div" :data-testid="props.dataTestid">
    <BaseImage class="table__image" :alt="avaAlt" :src="props.avaPath" />
  </div>
</template>

<script setup lang="ts">
import type { ITableImageProps } from '@/UI/interfaces/table-image';
import BaseImage from '@/UI/Files/BaseImage.vue';

const props = withDefaults(defineProps<ITableImageProps>(), {
  dataTestid: 'TableImage'
});
</script>

<style scoped>
div.table__image-div {
  display: flex;
  justify-content: center;
  & img.table__image {
    width: var(--width, 100%);
    height: var(--height, 100%);
    max-width: 100%;
    border-radius: 5px;
  }
}

@media print {
  div.table__image-div img.table__image {
    object-fit: cover;
    width: 86px;
    height: 75px;
  }
}
</style>
