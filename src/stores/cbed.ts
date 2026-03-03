import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';
import { GetIncludeCbedDto } from '@/stores/dto/cbed.dto';
import {
  CbedPaginationDtoZodType,
  CbedRecursiveChildrenDtoZodType,
  GetArchiveDtoZodType,
  GetDeficitDtoZodType,
  GetOneCbedDtoZodType,
  GetRemainsCbedDtoZodType,
  IPaginationReturnData,
  IzdType,
  ModelCbed,
  RecursiveGraphParentType,
  sortProductionItems,
  UpCreateCbedDtoZodType
} from '@pksep/zod-shared';
import { debounce } from 'lodash';
import { myQuantityForDeficit } from '@/utils/deficits';
import serverApi from '@/utils/api/server-api';

const defaultState = {
  _cbed: [],
  _cbedCount: 0,
  _middleware_state: [],
  _filterCbed: [],
  _deficits: [],
  _deficitsCount: 0,
  _select_cbed: null,
  _cbedsWithOperationCount: 0,
  _tmp_attention: [],
  _tmp_operation: [],
  _tmp_responsible: []
};
let debouncedFetch = null;

export const useCbedStore = defineStore('cbed', {
  state: () => ({
    ...defaultState
  }),
  getters: {
    cbedsWithOperations: state => state._cbedsWithOperationCount,
    allCbed: state => state._cbed,
    totalCbedCount: state => state._cbedCount,
    getOneSelectCbEd: state => state._select_cbed,
    getDeficitPaginate: state => state._deficits,
    getDeficitsCount: state => state._deficitsCount
  },
  actions: {
    async openDraftsCbed(_id: number) {
      const drafts = await Reqi(`api/cbed/drafts/${_id}`);
      return drafts;
    },
    async createNewCbEd(
      data: UpCreateCbedDtoZodType
    ): Promise<ModelCbed | void> {
      const res = await Req(`api/cbed`, {
        method: 'post',
        body: data
      });

      if (!res?.data) return null;

      return res?.data;
    },
    async _getAllCbedPagination(
      data: CbedPaginationDtoZodType,
      deleteOlds = false
    ) {
      const res = await Req(`api/cbed/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      if (deleteOlds || data.page === 0) {
        this.setCbedPagination(res);
      } else {
        this.addAllCbedPagination(res);
      }

      return res;
    },
    getAllCbedPagination(data, deleteOlds = false) {
      if (!debouncedFetch) {
        debouncedFetch = debounce(this._getAllCbedPagination, 300);
      }
      debouncedFetch(data, deleteOlds);
    },

    async getCbedRemains(
      data: GetRemainsCbedDtoZodType
    ): Promise<IPaginationReturnData<ModelCbed>> {
      const res = await Req(`api/cbed/sclad/remains`, {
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
        this.setCbedPagination(res);
      } else {
        this.addAllCbedPagination(res);
      }
      return res;
    },
    async checkDesignationUniq(designation: string): Promise<boolean | number> {
      const res = await Req(`api/cbed/designation/check`, {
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

    async getAllCbedArchive(data: GetArchiveDtoZodType): Promise<ModelCbed[]> {
      const res = await Req(`api/cbed/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      this.addAllCbed(res);
      return res;
    },

    /**
     * using
     * @param {*} data
     * @example {fields: 'documents', id}
     * @returns { documents: [], id }
     */
    async fetchIncludesCbed(
      data: GetIncludeCbedDto
    ): Promise<ModelCbed | null> {
      const res = await Req(`api/cbed/getinclude/${data.id} `, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({
          includes: data?.includes || []
        })
      });
      if (!res) return null;

      return res;
    },

    /**
     * @param {*} data
     * @example {includes: ['documents'], id}
     * @returns
     */
    async fetchGetShipmentsAndOrders(id: number): Promise<ModelCbed | null> {
      const res = await Req(`api/cbed/shipments/${id}`);
      if (!res) return null;

      return res;
    },

    async getOneCbEdBelongs(id: number): Promise<ModelCbed> {
      const res = await Req(`api/cbed/belongs/${id}/`);
      if (!res) return null;

      return res;
    },

    async updateCbed(data: UpCreateCbedDtoZodType): Promise<ModelCbed | void> {
      const res = await Req(`api/cbed/update`, {
        method: 'post',
        body: data
      });

      if (!res?.data) return null;

      const result = res?.data;

      this.updateCbedMutation(result);
      return result;
    },
    async deleteCbedById(id: number): Promise<void> {
      const res = await Req(`api/cbed/${id}`, {
        method: 'delete'
      });

      if (!res) return null;

      this.deleteCbedByIdMutation(id);
      showMessage('', 'Сборочная единица успешно перенесён в архив', 's');
    },
    /**
     *  Получаем тех процесс и отсортированные операции
     * @param {*} id
     * @returns { id: Number, techProcesses: { ..., operations: []} }
     */
    async getOneCbedTechProcess(id: number): Promise<ModelCbed> {
      const res = await Req(`api/cbed/tech-process/${id}`);
      if (!res) return null;

      return res;
    },
    async getOneCbEdById(data: GetOneCbedDtoZodType): Promise<ModelCbed> {
      const result = await Reqi(`api/cbed/one`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({
          id: data.id,
          modelsInclude: JSON.stringify(data?.modelsInclude || [])
        })
      });
      this.setOneCbed(result);
      return result;
    },
    async getCbEdOperations(
      dto: CbedPaginationDtoZodType
    ): Promise<ModelCbed[]> {
      try {
        const res = await serverApi.post('/cbed/operation/include', dto, {
          parsed: true
        });

        this.setCbedWithOperationCount(res?.length || 0);

        return res;
      } catch (error) {
        this.setCbedWithOperationCount(0);
        console.error('Ошибка при получении данных', error);
        throw error;
      }
    },

    /**
    *
    * @param {*} data : {
    cbed_id: number;
    is_appended_materials?: boolean;

    attributes?: string[];
    attributes_detals?: string[];
    attributes_materials?: string[];

    includes?: any[];
    includes_detals?: any[];
    includes_materials?: any[];
    }
    * @returns
    */
    async getAllChildrensListCbed(
      data: CbedRecursiveChildrenDtoZodType
    ): Promise<RecursiveGraphParentType> {
      const res = await Reqi(`api/cbed/graph-childrens`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },

    /**
     * Получаем все дефицитные позиции для Сборок
     * @returns
     */
    async fetchDeficit(data: GetDeficitDtoZodType): Promise<ModelCbed[]> {
      try {
        const res = await Req(`api/cbed/deficits`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        });

        if (!res) return null;

        this.addAllCbed(res);

        return res;
      } catch (error) {
        console.error(error);
      }
    },
    async fetchPaginateDeficit(data: GetDeficitDtoZodType) {
      const result = await Reqi(`api/cbed/deficits`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      this.addDeficit(result);
      this._deficits = sortProductionItems<ModelCbed>({
        itemToSort: this._deficits,
        shipmentPath: [['actual_shipment']],
        entityPath: []
      });

      return result;
    },
    reverseMidlevareCbed() {
      if (!this._middleware_state.length) return false;
      this._cbed = this._middleware_state;
      this._middleware_state = [];
    },
    addAllCbed(cbed) {
      this._cbed = cbed;
    },
    clearAllCbed() {
      this._cbedCount = 0;
      this._cbed = [];
    },
    clearAllDeficits() {
      this._deficitsCount = 0;
      this._deficits = [];
    },
    addDeficit(result: IPaginationReturnData<ModelCbed>) {
      const updatedRows = result.rows.map(cbed => {
        return {
          ...cbed,
          myQuantity: myQuantityForDeficit(cbed, IzdType.cbed)
        };
      });

      this.addDeficitPagination({ rows: updatedRows, count: result.count });
    },
    addDeficitPagination(cbed: IPaginationReturnData<ModelCbed>) {
      this._deficits = this._deficits.concat(cbed.rows);
      this._deficitsCount = cbed.rows.length ? cbed.count : 0;
    },
    setDeficitPagination(res: IPaginationReturnData<any>) {
      this._deficits = res.rows;
      this._deficitsCount = res.count;
    },
    addAllCbedPagination(cbed: IPaginationReturnData<ModelCbed>) {
      this._cbed = this._cbed.concat(cbed.rows);
      this._cbedCount = cbed.count;
    },
    setCbedWithOperationCount(count: number): void {
      this._cbedsWithOperationCount = count;
    },
    setCbedPagination(res: IPaginationReturnData<ModelCbed>) {
      this._cbed = res.rows;
      this._cbedCount = res.count;
    },
    updateCbedMutation(cbed) {
      this._cbed = this._cbed.map(el => {
        return cbed.id === el.id ? cbed : el;
      });
    },
    setOneCbed(cbed) {
      this._select_cbed = cbed;
    },
    deleteCbedByIdMutation(id) {
      this._cbed = this._cbed.filter(cb => cb.id != id);

      if (this._cbedCount) this._cbedCount--;
    },
    clearFilterCbedByProduct() {
      this._cbed = this._middleware_state.map(e => {
        if (e.kolvo_for_product) e.kolvo_for_product = 0;
        return e;
      });
    },
    setCbedById(id: number, entity): void {
      const item = this._cbed.find(item => item.id === id);

      if (item) {
        Object.assign(item, entity);
      }
    }
  }
});
