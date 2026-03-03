import serverApi from '@/utils/api/server-api';
import Req, { Reqi } from '@/utils/req';
import {
  CreateWaybillDtoZodType,
  IPaginationReturnData,
  ModelWaybill,
  UpdateWaybillDto
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

export const useWaybillsStore = defineStore('waybills', {
  state: () => ({
    _waybills: [],
    _waybillsCount: 0,
    _waybillsSort: [],
    _middlewareDateWaybill: []
  }),
  getters: {
    getAllWaybills: state => state._waybills,
    getAllWaybillsCount: state => state._waybillsCount
  },
  actions: {
    async fetchPushWaybillCreate(
      data: CreateWaybillDtoZodType
    ): Promise<ModelWaybill> {
      const res = await serverApi.post('/waybill/create', data, {
        parsed: true
      });

      const waybill = await this.fetchWaybillById(res.data.id);
      this._waybills.unshift(waybill);
      return waybill;
    },

    async fetchWaybill(data): Promise<IPaginationReturnData<ModelWaybill>> {
      const res = await Req(`api/waybill/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'POST',
        body: JSON.stringify(data)
      });
      if (!res) return null;

      this.setAllWaybill(res);
      return res;
    },
    async fetchWaybillById(waybill_id: number): Promise<ModelWaybill | null> {
      const result = await Reqi(`api/waybill/${waybill_id}`);
      return result;
    },

    async fetchUpdateWaybill(
      dto: UpdateWaybillDto
    ): Promise<ModelWaybill | null> {
      {
        const res = await Req('api/waybill/update', {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          method: 'PUT',
          body: JSON.stringify(dto)
        });

        if (!res) return null;

        this.updateWaybill(res);

        return res;
      }
    },

    async getWaybillByStockOrder({ stockOrderId, stockType = 'assembly' }) {
      const res = await Reqi(
        `api/waybill/getByStockOrder/${stockOrderId}/${stockType}`
      );
      return res;
    },

    /**
     * Получаем последнюю созданную накладную
     * @returns {ModelWaybill | null}
     */
    async fetchGetLastWaybill(): Promise<ModelWaybill | null> {
      const res = await Reqi(`api/waybill/last`);

      return res;
    },
    setAllWaybill(result) {
      this._waybills = this._waybills.concat(result.rows);
      this._waybillsCount = result.rows.length
        ? result.count
        : this._waybills.length;
    },
    clearWaybill(): void {
      this._waybills = [];
    },

    /**
     * Заменяет накладную в списке уже загруженный накладных, если она там есть
     * @param {ModelWaybill} waybill
     */
    updateWaybill(waybill: ModelWaybill): void {
      const oldWaybill = this._waybills.find(old => old.id === waybill.id);
      if (oldWaybill) {
        Object.assign(oldWaybill, waybill);
      }
    },

    removeWaybillById(id) {
      this._waybills = this._waybills.filter(el => el.id != id);
      this._middlewareDateWaybill = this._middlewareDateWaybill.filter(
        el => el.id != id
      );
    }
  }
});
