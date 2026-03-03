<template>
  <div class="comment-item-content">
    <div class="comment-item-header">
      <template v-if="state.comment">
        <Avatar :src="state.comment.user.image" />
        <p class="comment-item-name">{{ state.comment.user.login }}</p>
        <p class="comment-item-time">
          {{ getLocalDateAndTime(state.comment.created_at) }}
        </p>
      </template>
      <p v-else>Комментарий отсутствует</p>
      <YButton
        class="comment-modal-button"
        size="small"
        type="secondary"
        :data-testid="`${props.dataTestid}-comment-modal-button`"
        @click="state.openModal = true"
      >
        <YIcon color="var(--text-light-color)" name="external-link" />
      </YButton>
    </div>

    <div
      v-if="state.comment"
      v-html="state.comment.content"
      class="comment-item-html"
    />
  </div>

  <ModalComments
    :entity-id="props.entityId"
    :entity-type="props.entityType"
    :open="state.openModal"
    @unmount-change-first-comment="handleChangeLast"
    @unmount-close="closeModal"
  />
</template>
<script setup lang="ts">
import { ICommentItemView } from '@/UI/interfaces/interfaces';
import { reactive } from 'vue';
import ModalComments from '@/UI/ModalComments.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { ModelComment } from '@pksep/zod-shared';
import Avatar from '@/UI/Avatar/Avatar.vue';

const props = withDefaults(defineProps<ICommentItemView>(), {});
const emit = defineEmits(['update-comment']);

const state = reactive({
  openModal: false,
  comment: props.comment
});

const closeModal = () => {
  state.openModal = false;
};

const handleChangeLast = (comment: ModelComment) => {
  state.comment = comment;
  emit('update-comment', comment);
};
</script>

<style scoped>
.comment-item-content {
  padding: 16px;
  background-color: var(--background-light-color);
  border-radius: 10px;
}

.comment-item-header {
  display: flex;
  align-items: center;
  gap: 10px;

  & p {
    margin: 0;
  }
}

.comment-item-name {
  font-weight: 700;
  font-size: 16px;
  line-height: 100%;
  color: var(--text-color);
}

.comment-item-time {
  font-weight: 400;
  color: var(--text-neutral-color);
}

.comment-item-html {
  margin-top: 10px;

  & * {
    margin: 0;
  }
}

.comment-modal-button {
  padding: 0;
  min-height: 24px;
  margin-left: auto;
}
</style>
