<template>
  <div class="center_block" data-testid="EmptyCommentsContent">
    <MiniLoader v-if="state.isLoading" />
    <span v-else>Здесь пока ничего нет...</span>
  </div>
</template>

<script setup lang="ts">
import MiniLoader from '@/UI/MiniLoader.vue';
import { useCommentEntityStore } from '@/stores/comment-entity';
import { computed, reactive } from 'vue';

const commentEntityStore = useCommentEntityStore();

const state = reactive({
  isLoading: computed(() => commentEntityStore.getLoading)
});
</script>

<style scoped>
.center_block {
  font-weight: 400;
  font-size: 14px;
  line-height: 100%;
  letter-spacing: 0;
  color: var(--text-neutral-color);
  height: 100%;
  padding-bottom: 100px;
  align-items: start;
}
</style>
