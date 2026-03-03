import Req from '@/utils/req';
import { defineStore } from 'pinia';

export const useMovingStore = defineStore('moving', {
  state: () => ({
    _moving: []
  }),
  getters: {
    getMoving: state => state._moving
  },
  actions: {
    async fetchCreateMoving(data) {
      const res = await Req(`api/moving`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...data })
      });

      return Boolean(res);
    }
  }
});
