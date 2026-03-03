import { Reqi } from '@/utils/req';
import {
  AddCommentEntityDtoType,
  UpdateCommentEntityDtoType,
  IPaginationReturnData,
  ModelComment,
  ThreadEntityPaginationDtoType
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

export const useCommentEntityStore = defineStore('comment-entity', {
  state: () => ({
    _commentEntities: [],
    _commentEntitiesCount: 0,
    _loading: false
  }),
  getters: {
    getCommentEntities: state => state._commentEntities,
    getCommentEntitiesCount: state => state._commentEntitiesCount,
    getLoading: state => state._loading
  },
  actions: {
    async fetchCommentEntities(
      data: ThreadEntityPaginationDtoType
    ): Promise<IPaginationReturnData<ModelComment>> {
      this._loading = true;
      const result = await Reqi(
        `api/comments/by-entity/${data.entityType}/${data.entityId}`,
        { query: { page: data.page } }
      );

      if (data.page) {
        this.pushCommentsEntities(result);
      } else {
        this.setCommentEntities(result);
      }

      return result;
    },

    async fetchOneThread(id: string): Promise<ModelComment> {
      this._loading = true;
      const result = await Reqi(`api/comments/by-thread/${id}`);

      this.setThreadEntity(result);

      return result;
    },

    async createCommentEntity(
      data: AddCommentEntityDtoType
    ): Promise<ModelComment> {
      const result = await Reqi(`api/comments/create`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });

      if (data.threadId) {
        this.pushCommentEntitiesReply(result, data.threadId);
      } else {
        this.unshiftCommentEntities(result);
      }

      return result;
    },

    async updateCommentEntity(
      id: string,
      data: UpdateCommentEntityDtoType
    ): Promise<ModelComment> {
      const result = await Reqi(`api/comments/${id}`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'put',
        body: JSON.stringify(data)
      });

      this.updateOneComment(result);

      return result;
    },

    async deleteCommentEntity(id: string): Promise<ModelComment> {
      const result = await Reqi(`api/comments/${id}`, {
        method: 'delete'
      });

      this.deleteOneComment(id);

      return result;
    },

    setCommentEntities(data: IPaginationReturnData<ModelComment>): void {
      this._commentEntities = data.rows;
      this._commentEntitiesCount = data.count;
      this._loading = false;
    },

    setThreadEntity(data: ModelComment): void {
      this._commentEntities = this._commentEntities.map(item =>
        item.thread_id === data.thread_id ? data : item
      );
    },

    setLength(threadId: string, length: number): void {
      const comment = this._commentEntities.find(c => c.thread_id === threadId);
      if (!comment) return;
      comment.replies = comment.replies.slice(-length);
    },

    pushCommentsEntities(data: IPaginationReturnData<ModelComment>): void {
      this._commentEntities = [...this._commentEntities, ...data.rows];
      this._commentEntitiesCount = data.count;
      this._loading = false;
    },

    unshiftCommentEntities(data: ModelComment): void {
      this._commentEntities.unshift(data);
    },

    pushCommentEntitiesReply(data: ModelComment, id: string): void {
      const replies = this._commentEntities.find(
        item => item.thread_id === id
      ).replies;
      if (!replies) {
        this._commentEntities.find(item => item.thread_id === id).replies = [];
      }
      this._commentEntities
        .find(item => item.thread_id === id)
        .replies.push(data);
    },

    updateOneComment(data: ModelComment): void {
      this._commentEntities = this._commentEntities.map(comment => {
        if (comment.id === data.id) {
          // Обновляем сам комментарий
          return data;
        }

        // Обновляем ответы, если есть
        const updatedReplies =
          comment.replies?.map(reply =>
            reply.id === data.id ? data : reply
          ) || [];

        return { ...comment, replies: updatedReplies };
      });
    },

    deleteOneComment(id: string): void {
      this._commentEntities = this._commentEntities
        .map(comment => {
          if (comment.id === id) {
            return null; // удаляем сам комментарий
          }

          const filteredReplies =
            comment.replies?.filter(reply => reply.id !== id) || [];

          return { ...comment, replies: filteredReplies };
        })
        .filter(Boolean);
    },

    reset() {
      this._commentEntities = [];
      this._loading = false;
    }
  }
});
