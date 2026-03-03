import Req from '@/utils/req';
import { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import {
  DetalPaginationDtoType,
  GetIncludeDetalDtoType,
  GetOneDetalDtoType,
  GetRemainsDetalDtoType,
  IGetArchiveEntities,
  IPaginationReturnData,
  IResponseRowsPagination,
  ModelDetalDeficit,
  ModelDetal,
  UpCreateDetalDtoType
} from '@pksep/zod-shared';
import { showMessage } from '@/utils';
import { debounce } from 'lodash';
import serverApi from '@/utils/api/server-api';

let debouncedFetch = null;

const defaultState = {
  _detal: [],

  _middleware_detals: [],
  _select_detal: null,
  _detalsWithOperationCount: 0,
  _detalCount: 0,
  _tmp_attention: [],
  _tmp_operation: [],
  _tmp_responsible: []
};

export const useDetalStore = defineStore('detal', {
  state: () => ({
    ...defaultState
  }),
  getters: {
    allDetal: state => state._detal,
    detalsWithOperations: state => state._detalsWithOperationCount,
    getOneSelectDetal: state => state._select_detal,
    allDetalCount: state => state._detalCount
  },
  actions: {
    async _getAllDetalPagination(
      data: DetalPaginationDtoType,
      deleteOlds = false
    ): Promise<boolean> {
      const res = await Req(`api/detal/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      if (deleteOlds || data.page === 0) {
        this.setDetalPagination(res);
      } else {
        this.addDetalPagination(res);
      }

      return res;
    },
    getAllDetalPagination(data, deleteOlds = false) {
      if (!debouncedFetch) {
        debouncedFetch = debounce(this._getAllDetalPagination, 300);
      }
      debouncedFetch(data, deleteOlds);
    },
    async checkDesignationUniq(designation: string): Promise<number | boolean> {
      const res = await Req(`api/detal/designation/check`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ designation: designation.trim() })
      });
      if (!res) return null;

      return res;
    },
    async getDetalRemains(
      data: GetRemainsDetalDtoType
    ): Promise<IPaginationReturnData<ModelDetal>> {
      const res = await Req(`api/detal/sclad/remains`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          page: data.page,
          searchString: data.searchString,
          relativeData: data.relativeData
        })
      });
      if (!res) return null;

      if (data.page === 0) {
        this.setDetalPagination(res);
      } else {
        this.addDetalPagination(res);
      }
      return res;
    },
    /**
     *
     * @param {*} data
     * @example {includes: ['documents'], id}
     * @returns
     */
    async fetchIncludesDetal(
      data: GetIncludeDetalDtoType & { id: number }
    ): Promise<ModelDetal> {
      const res = await Req(`api/detal/getinclude/${data.id}`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      return res;
    },

    /**
     *
     * @param {*} data
     * @example {includes: ['documents'], id}
     * @returns
     */
    async fetchGetShipmentsAndOrders(id: number): Promise<ModelDetal> {
      const res = await Req(`api/detal/shipments/${id}`);
      if (!res) return null;

      return res;
    },
    async createNewDetal(data: UpCreateDetalDtoType): Promise<ModelDetal> {
      const res = await Req(`api/detal`, {
        method: 'post',
        body: data
      });
      if (!res?.data) return null;

      return res?.data;
    },
    async deleteDetelyId(id: number): Promise<ModelDetal> {
      const res = await Req(`api/detal/${id}`, {
        method: 'delete'
      });
      if (!res) return null;

      showMessage('Успешно', 'Деталь успешно перенесена в архив', 's');

      this.deleteDetalById(id);

      return res;
    },
    async fetchUpdateDetal(data: UpCreateDetalDtoType): Promise<ModelDetal> {
      const res = await Req(`api/detal/update`, {
        method: 'post',
        body: data
      });

      if (!res?.data) return null;

      const result = res?.data;

      this.fetchUpdateDetalMutation(result);
      return result;
    },
    async getAllDetalsArchive(
      data: IGetArchiveEntities
    ): Promise<ModelDetal[]> {
      const res = await Req(`api/detal/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      this.setDetalMutation(res);

      return res;
    },
    async getOneDetal(data: GetOneDetalDtoType): Promise<ModelDetal> {
      const result = await Reqi(`api/detal/one`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({
          id: data.id,
          modelsInclude: JSON.stringify(data.modelsInclude || [])
        })
      });
      if (result) this.addOneSelectDetal(result);
      return result;
    },
    /**
     *  Получаем тех процесс и отсортированные операции
     * @param {*} id
     * @returns { id: Number, techProcesses: { ..., operations: []} }
     */
    async getOneDetalTechProcess(id: number): Promise<ModelDetal> {
      const res = await Req(`api/detal/tech_by_id_detal/${id}`);
      if (!res) return null;

      return res;
    },
    async fetchAllDetalOperation(
      dto: DetalPaginationDtoType
    ): Promise<ModelDetal[]> {
      try {
        const res = await serverApi.post('/detal/operation/include', dto, {
          parsed: true
        });

        this.setDetalsWithOperationCount(res?.length || 0);

        return res;
      } catch (error) {
        this.setDetalsWithOperationCount(0);
        console.error('Ошибка при получении данных', error);
        throw error;
      }
    },

    clearDetal() {
      this._detalCount = 0;
      this._detal = [];
    },
    setDetalsWithOperationCount(count: number): void {
      this._detalsWithOperationCount = count;
    },
    reverseMidlevareDetal() {
      if (!this._middleware_detals.length) return false;
      this._detal = this._middleware_detals;
      this._middleware_detals = [];
    },
    fetchUpdateDetalMutation(new_detal) {
      for (const inx in this._detal) {
        if (this._detal[inx].id == new_detal.id) this._detal[inx] = new_detal;
      }
    },
    addOneSelectDetal(detal) {
      this._select_detal = detal;
    },
    setDetalMutation(data) {
      this._detal = data;
    },
    deleteDetalById(id) {
      this._detal = this._detal.filter(detal => detal.id != id);

      if (this._detalCount) this._detalCount--;
    },
    addDetalPagination(res) {
      this._detal = this._detal.concat(res.rows);
      this._detalCount = res.count;
    },
    setDetalPagination(res) {
      this._detal = res.rows;
      this._detalCount = res.count;
    },
    clearFilterDetalByProduct() {
      if (!this._middleware_detals) return false;
      this._detal = this._middleware_detals.map(e => {
        if (e.kolvo_for_detal) e.kolvo_for_detal = 0;
        return e;
      });
    },
    resetWorkpiceCharacterization(config?: { only?: string[] }) {
      if (config?.only) {
        config.only?.map(
          item => (this._select_detal.workpiece_characterization[item] = null)
        );
      } else {
        if (this._select_detal) {
          this._select_detal.workpiece_characterization = null;
        }
      }
      this.addOneSelectDetal(this._select_detal);
    },
    addDeficit(result: IResponseRowsPagination<ModelDetalDeficit>) {
      this._detalCount = result.count;

      if (!this._detal || this._detal.length === 0) {
        this.setDetalMutation(result.rows);
      } else {
        this._detal = this._detal.concat(result.rows);
      }
    },

    setProductById(id: number, detal): void {
      const item = this._detal.find(item => item.id === id);

      if (item) {
        Object.assign(item, detal);
      }
    }
  }
});
