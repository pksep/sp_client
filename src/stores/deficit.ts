import Req from '@/utils/req';
import { defineStore } from 'pinia';
import { useMaterialStore } from '@/stores/material';
import { ModelDeficit } from '@pksep/zod-shared';

export const useDeficitStore = defineStore('deficit', {
  state: () => ({
    _deficit: [] as ModelDeficit[]
  }),
  getters: {
    /**
     * В БД хранится только единственная запись
     * @param {*} state
     * @returns
     */
    getDeficit: state => state._deficit[0]
  },
  actions: {
    async fetchDeficit() {
      const res = await Req(`api/deficits/table_deficit`);
      if (!res) return false;

      this.setDeficit(res);
      return res;
    },
    async fetchUpdateDeficit(data: ModelDeficit): Promise<ModelDeficit | null> {
      const res = await Req(`api/deficits/table_deficit`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...data })
      });

      if (!res) return null;

      return res;
    },

    /**
     * @fix не работает эндпоинт. нужно исправить
     * @date 06.05.2024
     */
    /**
     * Получаем все дефицитные материалы с учетом фильтров
     * working = all (Все дефициты) | metall (Дефициты для материалов в МО) | ass (Дефициты для материалов в Сборке)
     * @returns
     */
    async fetchGetAllDeficitPPM() {
      // ctx,
      // data = {
      //   working: 'all'
      // }
      // const res = await Req(`api/deficits/materialdeficit`, {
      //   method: 'POST',
      //   headers: {
      //     Accept: 'application/json',
      //     'Content-Type': 'application/json'
      //   },
      //   body: JSON.stringify({
      //     ...data
      //   })
      // });
      // if (!res.ok) return false;
      // const result = await res.json();
      // ctx.commit('sortAllForeficitMaterial', result);
      return [];
    },
    /**
     * @param {*} data { id: shipments.id, type: 'cbed' | 'detal' }
     * @returns
     */
    async fetchMaterialToShipments(data) {
      const res = await Req(
        `api/deficits/materials/shipments/${data.id}/${data.type}`
      );
      if (!res) return false;
      const materialStore = useMaterialStore();

      materialStore.unsetSortMaterial();
      materialStore.setDeficitToPlan(res);
      return res;
    },
    async getShipmentsForOneMaterial(id) {
      const res = await Req(`api/deficits/materialonecshipments/${id}`);
      if (!res) return null;

      return res;
    },
    async fetchMatRemParent(id) {
      const res = await Req(`api/deficits/materialparents/${id}`);
      if (!res) return null;

      return res;
    },
    setDeficit(result) {
      this._deficit = result;
    }
  }
});
