<template>
  <ModalRight
    v-bind="props"
    class="modal-comment"
    width="600px"
    @close="closeModal"
  >
    <template #title>Комментарии</template>
    <div class="comments-container" data-testid="Comments">
      <div class="modal-comment__input">
        <YContentEditor
          v-model="commentText"
          class="modal-comment__input__editor"
          @unmount-send="handleSend"
        />
      </div>
      <div class="modal-comment__content">
        <CommentsContent
          @unmount-change-first-comment="handleChangeFirstComment"
          @unmount-paginate="handleFetchPaginate"
          @unmount-reply="handleSend"
        />
      </div>
    </div>
  </ModalRight>
</template>
<script setup lang="ts">
import { ContentEditor as YContentEditor } from '@pksep/yui';
import {
  IModalCommentsProps,
  IModalDescriptionEmit
} from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { computed, reactive, ref, watch } from 'vue';
import CommentsContent from '@/components/Comments/CommentsContent.vue';
import { useCommentEntityStore } from '@/stores/comment-entity';
import { ModelComment } from '@pksep/zod-shared';

const commentText = ref('');
const commentEntityStore = useCommentEntityStore();
const emits = defineEmits<IModalDescriptionEmit>();

const props = withDefaults(defineProps<IModalCommentsProps>(), {});

const state = reactive({
  page: 0,
  getCommentEntitiesCount: computed(
    () => commentEntityStore.getCommentEntitiesCount
  ),
  comments: computed(() => commentEntityStore.getCommentEntities)
});

const closeModal = () => {
  emits('unmount-close');
  commentText.value = '';
};

const handleSend = async (args): Promise<void> => {
  await commentEntityStore
    .createCommentEntity({
      content: args.content,
      entityId: props.entityId,
      entityType: props.entityType,
      threadId: args.threadId,
      answerCommentId: args.answerCommentId
    })
    .then(() => {
      commentText.value = '';
    });
};

const handleFetchPaginate = async () => {
  if (state.page > 1 && !state.getCommentEntitiesCount) return;
  await commentEntityStore.fetchCommentEntities({
    entityId: props.entityId,
    entityType: props.entityType,
    page: state.page
  });
  state.page++;
};

const handleChangeFirstComment = (comment: ModelComment) =>
  emits('unmount-change-first-comment', comment);

watch(
  () => props.open,
  async () => {
    if (props.open) {
      handleFetchPaginate();
    } else {
      state.page = 0;
      commentEntityStore.reset();
    }
  }
);
</script>

<style scoped>
.comments-container {
  display: grid;
  grid-template-rows: auto 1fr;
  height: calc(100vh - 100px);
}
.modal-comment__content {
  margin-top: 15px;
  overflow-y: scroll;
  overflow-x: hidden;
  width: calc(100% + 18px);
}

.modal-comment__input {
  background-color: var(--white);
  width: 100%;
}

.modal-comment__input__editor {
  width: 100%;
  bottom: 0;
  word-break: break-word;
}
</style>
