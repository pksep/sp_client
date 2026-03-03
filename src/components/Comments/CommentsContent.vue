<template>
  <EmptyCommentsContent v-if="state.comments.length === 0" />

  <div v-else ref="scroll" class="comment-content" @scroll="callPagination">
    <CommentItem
      v-for="comment in state.comments"
      :key="comment.id"
      :comment="comment"
      @unmount-reply="handleReply"
    />
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch } from 'vue';
import { useCommentEntityStore } from '@/stores/comment-entity';
import EmptyCommentsContent from '@/components/Comments/EmptyCommentsContent.vue';
import CommentItem from './CommentItem.vue';
import { ICommentsContentEmit } from './interfaces/interfaces';

const commentEntityStore = useCommentEntityStore();
const emits = defineEmits<ICommentsContentEmit>();
const scroll = ref(null);

const state = reactive({
  comments: computed(() => commentEntityStore.getCommentEntities)
});

const handleReply = (
  content: string,
  threadId: string,
  answerCommentId?: string
) => {
  emits('unmount-reply', {
    content,
    threadId,
    answerCommentId
  });
};

const callPagination = (): void => {
  if (!scroll.value) return;

  if (
    scroll.value.offsetHeight + scroll.value.scrollTop >
    scroll.value.scrollHeight - 10
  ) {
    emits('unmount-paginate');
  }
};

watch(
  () => state.comments,
  () => {
    emits('unmount-change-first-comment', state.comments[0] || null);
  },
  { deep: true }
);
</script>

<style scoped>
.comment-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: flex-start;
  gap: 10px;
  overflow-y: auto;
  width: calc(100% - 6px);
}
</style>
