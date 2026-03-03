import serverApi from '@/utils/api/server-api';
import Req from '@/utils/req';
import {
  AllDeliveryPaginationDtoZodType,
  CreateDeliveriesDtoZodType,
  IPaginationReturnData,
  ModelDeliveries
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

export const useDeliveriesStore = defineStore('deliveries', {
  state: () => ({
    _deliveries: [],
    _deliveriesCount: 0
  }),
  getters: {
    getAllDeliveries: state => state._deliveries,
    getAllDeliveriesCount: state => state._deliveriesCount
  },
  actions: {
    async fetchNewDeliveries(
      data: CreateDeliveriesDtoZodType
    ): Promise<ModelDeliveries | null> {
      const res = await serverApi.post('/deliveries', data, {
        parsed: true,
        requset: {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          }
        }
      });

      return res;
    },

    async fetchGetDeliveriesPagination(
      data: AllDeliveryPaginationDtoZodType
    ): Promise<IPaginationReturnData<ModelDeliveries> | null> {
      data.page++;
      const res = await Req(`api/deliveries/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      this.setAllDeliveriesPagination(res);
      return res;
    },
    async getOneDelivery(id: number) {
      const res = await Req(`api/deliveries/${id}`);
      if (!res) return null;

      return res;
    },
    async updateDeliveries(data) {
      const res = await Req(`api/deliveries/update`, {
        method: 'POST',
        body: data
      });
      if (!res) return false;
      return true;
    },
    async fetchGetDeliveriesComing() {
      const res = await Req(`api/waybill/deliveriedcoming`);
      if (!res) return null;

      this.setAllDeliveries(res);
      return res;
    },
    setAllDeliveries(result) {
      this._deliveries = result;
    },
    clearDelivery() {
      this._deliveries = [];
    },
    setAllDeliveriesPagination(result) {
      this._deliveries = this._deliveries.concat(result.rows);
      this._deliveriesCount = result.rows.length ? result.count : 0;
    }
  }
});
