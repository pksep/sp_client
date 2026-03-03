import Req from '@/utils/req';
import { defineStore } from 'pinia';

export const useSupplyStore = defineStore('supply', {
  actions: {
    async getNewNumberOrder(): Promise<string | null> {
      const res = await Req(`api/supply/new-number-order/`);

      if (!res) return null;

      return res;
    }
  }
});
