<template>
  <div class="comment-item">
    <div class="comment-item-content">
      <div class="comment-item-header">
        <Avatar :src="comment.user.image" />
        <p class="comment-item-name">{{ comment.user.login }}</p>
        <p class="comment-item-time">
          {{ getLocalDateAndTime(comment.created_at) }}
        </p>

        <template
          v-if="
            +authUser?.id === +comment.author_id ||
            +authUser?.id === +props.parentAuthorId
          "
        >
          <YPopover
            v-if="!isEditing"
            tooltip="Больше действий"
            tooltip-position="top-right"
            :options="[
              {
                value: 'Удалить',
                function: () =>
                  commentEntityStore.deleteCommentEntity(comment.id)
              },
              ...(authUser?.id === +comment.author_id
                ? [
                    {
                      value: 'Редактировать',
                      function: () => {
                        isEditing = true;
                        editedText = comment.content;
                      }
                    }
                  ]
                : [])
            ]"
          />
          <YTooltip v-else hint="Отменить" position="top-right">
            <YIcon
              class="cursor"
              color="var(--error-color)"
              height="20"
              name="exit-circle"
              width="20"
              @click="isEditing = false"
            />
          </YTooltip>
        </template>

        <YIcon
          v-if="!!comment.replies?.length"
          class="cursor"
          color="var(--text-light-color)"
          height="24"
          width="24"
          :name="!isShowedReplies ? 'chevron-up' : 'chevron-down'"
          @click="isShowedReplies = !isShowedReplies"
        />
      </div>

      <template v-if="!isEditing">
        <div v-html="comment.content" class="comment-item-html"></div>
        <p class="comment-item-reply" @click="toggleReply">Ответить</p>
      </template>

      <YContentEditor
        v-else
        v-model="editedText"
        class="comment-item-edit"
        @unmount-send="() => handleUpdateComment(editedText)"
      />
    </div>

    <div v-if="isReplying" class="comment-reply-editor">
      <YContentEditor
        ref="editor"
        v-model="commentText"
        @unmount-send="newVal => sendReply(newVal.content, null)"
      />
    </div>

    <div v-if="!!comment.replies?.length && isShowedReplies" class="replies">
      <p
        v-if="isShowedAllReplies"
        class="link"
        @click="toggleShowButton(comment.thread_id)"
      >
        Скрыть
      </p>
      <div
        v-for="(reply, i) in comment.replies"
        :key="reply.id"
        class="comment-item reply-item"
      >
        <CommentItem
          :comment="reply"
          :parent-author-id="comment.author_id"
          @unmount-reply="newVal => sendReply(newVal, reply.id)"
        />

        <template v-if="comment.replies_count > 3">
          <p
            v-if="i === 0 && comment.replies.length < comment.replies_count"
            class="link"
            @click="toggleShowButton(comment.thread_id)"
          >
            Показать предыдущие комментарии
          </p>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ContentEditor as YContentEditor } from '@pksep/yui';
import { ref } from 'vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { useCommentEntityStore } from '@/stores/comment-entity';
import { ModelComment } from '@pksep/zod-shared';
import Avatar from '@/UI/Avatar/Avatar.vue';
import { ICommentItemEmit } from './interfaces/interfaces';
import { useAuthStore } from '@/stores/auth';

const commentEntityStore = useCommentEntityStore();

const props = defineProps<{
  comment: ModelComment;
  parentAuthorId?: string;
}>();

const authStore = useAuthStore();
const authUser = authStore.getAuth;

const emit = defineEmits<ICommentItemEmit>();
const commentText = ref('');
const editedText = ref(props.comment.content);
const editor = ref(null);

const isReplying = ref(false);
const isEditing = ref(false);
const isShowedAllReplies = ref(false);
const isShowedReplies = ref(true);

const toggleReply = (): void => {
  commentText.value = '';
  isReplying.value = !isReplying.value;
  isShowedReplies.value = true;
  if (!props.parentAuthorId) return;
  setTimeout(() => {
    editor.value?.addSpanLink(props.comment.user.login);
  }, 0);
};

const toggleShowButton = async (threadId: string): Promise<void> => {
  if (isShowedAllReplies.value) {
    commentEntityStore.setLength(threadId, 3);
    isShowedAllReplies.value = false;
    return;
  }

  await commentEntityStore.fetchOneThread(threadId);
  isShowedAllReplies.value = !isShowedAllReplies.value;
};

const sendReply = (content: string, repliedId?: string): void => {
  emit('unmount-reply', content, props.comment.thread_id, repliedId);
  isReplying.value = false;
};

const handleUpdateComment = async (content: string): Promise<void> => {
  await commentEntityStore.updateCommentEntity(props.comment.id, {
    content
  });
  isEditing.value = false;
};
</script>

<style scoped>
/* Сохраняем все оригинальные стили */
.comment-item {
  border-radius: 10px;
  background-color: var(--background-light-color);

  &:last-child {
    margin-bottom: auto;
  }
}

.comment-item-content {
  padding: 16px;
  background-color: var(--white);
  border-radius: 10px;
  border: 0.5px solid var(--border-color);
}

.comment-item-header {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 35px;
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
  margin-right: auto;
}

.comment-item-html {
  margin-top: 10px;
  word-break: break-word;
}
.comment-item-html * {
  margin: 0;
}

.comment-item-reply {
  cursor: pointer;
  margin: 5px 0 0;
  font-weight: 400;
  font-size: 14px;
  line-height: 100%;
  color: var(--text-neutral-color);
}

.comment-item-reply:hover {
  text-decoration: underline;
}

.comment-item-edit {
  margin-top: 10px;
}

.comment-reply-editor {
  padding: 16px;
}

.replies {
  display: flex;
  flex-direction: column-reverse;

  & .link {
    margin: 0;
    padding: 5px 0 16px 32px;
  }
}

.reply-item {
  & .comment-item-content {
    margin-left: 16px;
    background-color: transparent;
    border: none;
  }
}
</style>
