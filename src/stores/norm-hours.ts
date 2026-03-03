import { Reqi } from '@/utils/req';
import { ModelNormHours } from '@pksep/zod-shared';
import { defineStore } from 'pinia';

export const useNormHoursStore = defineStore('norm-hours', {
  state: () => ({
    _normHours: null as null | ModelNormHours
  }),
  getters: {
    getNormHours: state => state._normHours
  },
  actions: {
    /**
     * Изменяем норм час
     * @param {*} ctx
     * @param {*} _normHours
     * @returns
     */
    async fetchUpdateNormHours(
      _normHours: ModelNormHours
    ): Promise<ModelNormHours | null> {
      const res = await Reqi(`api/settings/norm-hours`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(_normHours)
      });

      if (!res) this.updateNormHours(res);
      return res;
    },
    /**
     * Получаем норм час
     * @param {*} state
     * @returns
     */
    async fetchGetNormHourse(): Promise<ModelNormHours | null> {
      const res = await Reqi(`api/settings/norm-hours`);

      this.updateNormHours(res);
      return res;
    },
    updateNormHours(newNormHourse) {
      this._normHours = newNormHourse;
    }
  }
});
