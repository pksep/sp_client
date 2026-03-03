import { v4 } from 'uuid';

import { defineStore } from 'pinia';

export const useSSEStore = defineStore('SSE', {
  state: () => ({
    _sseNotified: []
  }),
  getters: {
    getSseNotified: state => state._sseNotified
  },
  actions: {
    addSSeNotified(action) {
      if (this._sseNotified.length >= 4) {
        this._sseNotified.shift();
      }
      if (
        this._sseNotified[this._sseNotified.length - 1]?.message !==
        action.message
      ) {
        this._sseNotified.push({
          ...action,
          id: v4()
        });
      }
    },
    removeSseNotified(_id) {
      this._sseNotified = this._sseNotified.filter(item => item.id !== _id);
    },

    removeAllSseNotified() {
      this._sseNotified = [];
    }
  }
});
