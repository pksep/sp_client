import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { UpdateMetalloWorkingMarkDto } from './dto/metalloworking/update-metalloworking-mark.dto';
import {
  returnKolvoCreateWorking,
  precentWorksAsOperation,
  GetMetaloworkingPaginationDtoZodType,
  GetMetaloworkingComingDtoZodType,
  GetMetaloworkingByOperationPaginationDtoZodType,
  ModelMetaloworking,
  IPaginationReturnData,
  sortProductionItems,
  ModelMetaloworkingByOperation
} from '@pksep/zod-shared';

export const useMetalworkingStore = defineStore('metalworking', {
  state: () => ({
    _metaloworkings: [],
    _filterMetal: [],
    _middleware: [],
    _middlewareStatus: [],
    _middlewareZag: [],
    _middlewareDate: [],
    _metaloworkingsCount: 0
  }),
  getters: {
    getMetaloworkings: state => state._metaloworkings,
    getMetaloworkingsCount: state => state._metaloworkingsCount
  },
  actions: {
    async fetchMetalloworkShapeBid(data) {
      const res = await Req(`api/metaloworking/shapebid`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });

      if (!res) return null;

      return res;
    },

    async fetchMetalloworkingByDetalIdLight(
      detalId: number
    ): Promise<ModelMetaloworking> {
      return await Reqi(`api/metaloworking/bydetal/light/${detalId}`);
    },
    /**
     * Получаем полную Задачу склада МО по ID
     * @param {*} _
     * @param {*} id
     * @returns
     */
    async fetchMetaloworkingById(id: number): Promise<ModelMetaloworking> {
      const res = await Reqi(`api/metaloworking/${id}`);
      return res;
    },
    /**
     * Получаем полную Задачу склада МО по ID
     * @param {*} _
     * @param {*} id
     * @returns
     */
    async fetchMetaloworkingByIdLight(id: number): Promise<ModelMetaloworking> {
      const res = await Req(`api/metaloworking/light/${id}`);
      if (!res) return null;

      return res;
    },
    async fetchMetaloworkingPagination(
      data: GetMetaloworkingPaginationDtoZodType
    ): Promise<void> {
      const res = await Reqi(`api/metaloworking/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });
      this.addMetallworkingPagination(res);

      return res;
    },
    async fetchMetalloworkingDelete(id: number): Promise<ModelMetaloworking> {
      const res = await Req(`api/metaloworking/${id}`, {
        method: 'delete'
      });
      if (!res) return null;

      this.deleteMetalloworking(id);
      return res;
    },
    async fetchCombackMetallowork(id: number): Promise<number> {
      const res = await Req(`api/metaloworking/comback/${id}`, {
        method: 'put'
      });
      if (!res) return null;

      this.deleteMetalloworking(id);
      return res;
    },
    async fetchAllMetalloworkingOperationPagination(
      data: GetMetaloworkingByOperationPaginationDtoZodType
    ): Promise<IPaginationReturnData<ModelMetaloworkingByOperation>> {
      const result = await Reqi(`api/metaloworking/pagination/operations`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (result) this.addMetallworkingPagination(result);

      this._metaloworkings = sortProductionItems<ModelMetaloworkingByOperation>(
        {
          itemToSort: this._metaloworkings,
          shipmentPath: [['shipment']],
          entityPath: [['entity']]
        }
      );

      return result;
    },

    async fetchMetaloworkingComing(
      data: GetMetaloworkingComingDtoZodType
    ): Promise<void> {
      const res = await Req(`api/metaloworking/coming/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });
      if (!res) return null;

      this.addMetallworkingPagination(res);

      this._metaloworkings = sortProductionItems<ModelMetaloworking>({
        itemToSort: this._metaloworkings,
        shipmentPath: [['shipment']],
        entityPath: [['detal']]
      });
    },

    /**
     * Получаем excel таблицу Металлообработку в blob
     * @returns
     */
    async fetchExportExcelMetalloworking() {
      const res = await Req(`api/metaloworking/upload_to_excel`);
      if (!res) return null;

      const blob = await res.blob();

      return blob;
    },
    clearMetallworking() {
      this._metaloworkings = [];
      this._metaloworkingsCount = 0;
    },
    clearAllMetallworkingData() {
      this._metaloworkings = [];
      this._filterMetal = [];
      this._middleware = [];
      this._middlewareStatus = [];
      this._middlewareZag = [];
      this._middlewareDate = [];
    },
    deleteMetalloworking(id) {
      this._metaloworkings = this._metaloworkings.filter(
        metal => metal.id != id
      );
    },

    updateMetalloWorkingMark(data: UpdateMetalloWorkingMarkDto) {
      this._metaloworkings = this._metaloworkings.map(currentMo => {
        if (currentMo.id === data.mark.metaloworking_id) {
          if (currentMo?.current) {
            currentMo.current.marks.push(data.mark);
            currentMo.current.createCount += data.mark.kol;
          }
          return currentMo;
        } else {
          return currentMo;
        }
      });
    },

    addMetallworkingPagination(result) {
      this._metaloworkings = this._metaloworkings.concat(result.rows);
      this._metaloworkingsCount = result.rows.length ? result.count : 0;
    },
    updateProcessMetallworking(newMetall: any): void {
      const metalloworking = this._metaloworkings.find(
        entity => entity.id === newMetall.id
      );
      if (!metalloworking) return;

      Object.assign(metalloworking, newMetall);
      metalloworking.precentCreated = precentWorksAsOperation(newMetall);

      if (metalloworking?.current) {
        const updatedOperation = newMetall.tech_process.operations.find(
          operation => metalloworking.current.id === operation.id
        );

        metalloworking.current = {
          ...updatedOperation,
          createCount: returnKolvoCreateWorking(updatedOperation.marks)
        };
      }
    }
  }
});
