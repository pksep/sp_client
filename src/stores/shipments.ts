import Req, { Reqi } from '@/utils/req';

import { defineStore } from 'pinia';
import {
  GetAttributesDto,
  ShCheckDto,
  ShipmentCheckPaginationDto,
  ShipmentsListPaginationDto,
  ShipmentsPaginateDto,
  UpCreateShipmentsDto,
  differencesShipments,
  ChangeDateUrgencyDto,
  ModelShipments,
  ShipmentsListPaginationResponseDto,
  ModelShComplit,
  IPaginationReturnData,
  QueueStatusEnum,
  copyObject
} from '@pksep/zod-shared';
import useShipments from '@/api/shipments';

export const useShipmentStore = defineStore('shipments', {
  state: () => ({
    _shipments: [],
    _shipmentsCount: 0,
    _shipmentsParents: [],
    _shComplitsCount: 0,
    _shComplits: [],
    _dateSortShcomplit: [],
    _strSortComplit: [],

    _variableShipments: [],
    _buyerSortShipments: [],
    _dateSortShipments: [],
    _strSortShipments: [],

    _oneShipments: null
  }),
  getters: {
    getShipments: state => state._shipments,
    getShipmentsCount: state => state._shipmentsCount,
    getOneShipments: state => state._oneShipments,
    getParentsShipments: state => state._shipmentsParents,
    getShComplits: state => state._shComplits,
    getShComplitsCount: state => state._shComplitsCount
  },
  actions: {
    async fetchCreateShipments(
      data: UpCreateShipmentsDto
    ): Promise<ModelShipments> {
      const res = await Reqi(`api/shipments`, {
        method: 'post',
        body: data
      });
      if (res.status === QueueStatusEnum.completed) return res.data;
      else return null;
    },
    async fetchCreateShComplit(data: ShCheckDto): Promise<boolean> {
      const res = await Req(`api/shipments/shcheck`, {
        method: 'post',
        body: data
      });

      return Boolean(res);
    },
    async fetchShComplitPagination(
      data: ShipmentCheckPaginationDto
    ): Promise<IPaginationReturnData<ModelShComplit>> {
      const res = await Req(`api/shipments/shcheck/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return null;

      this.allShipmentsComplitPagination(res);
      return res;
    },

    /**
     *
     * @param {ShComplitUpdateDto} data
     * @returns
     */
    async fetchCreateShUpdate(data: FormData): Promise<ModelShComplit> {
      const res = await Req(`api/shipments/shcheckupdate`, {
        method: 'post',
        body: data
      });

      if (!res) return null;

      this.replaceShipments(res);

      return res;
    },

    async fetchShComplitById(id: number): Promise<ModelShComplit> {
      const res = await Req(`api/shipments/shcomplite/${id}`);

      return res;
    },

    async fetchShComplitByIdHead(id: number): Promise<boolean> {
      const res = await Req(`api/shipments/shcomplite/${id}`, {
        method: 'head'
      });

      if (!res) return false;

      return true;
    },

    async fetchShComplit(): Promise<ModelShComplit[]> {
      const res = await Req(`api/shipments/shcheck`);
      if (!res) return null;

      this.allShComplit(res);
      return res;
    },
    async fetchCombackComplit(id: number): Promise<boolean> {
      const res = await Req(`api/shipments/combackcomplit/${id}`, {
        method: 'delete'
      });
      if (!res) return false;

      this.deleteComplit(id);
      return true;
    },
    async fetchUpdateShipments(data: UpCreateShipmentsDto): Promise<boolean> {
      const res = await Req(`api/shipments`, {
        method: 'put',
        body: data
      });

      return Boolean(res);
    },
    async fetchGetOneShipment(id: number): Promise<ModelShipments | null> {
      const res = await Req(`api/shipments/oneships/${id}`);
      if (!res) return null;

      this.setOneShipment(res);
      return res;
    },

    /**
     *
     * @param {*} data {
     * 	paginate: number,
     * 	status: string,
     * 	dateRange: {
     * 		start: new Date(),
     * 		end: new Date(),
     * 	},
     * companyId: number,
     * statusStr?: string
     * }
     * @returns
     */
    async fetchShipmentsPagination(
      data: ShipmentsPaginateDto
    ): Promise<IPaginationReturnData<ModelShipments>> {
      const res = await Req(`api/shipments/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      // this.allShipmentsPagination(res);
      return res;
    },

    async fetchDeleteShipments(id: number): Promise<boolean> {
      const res = await Req(`api/shipments/${id}`, {
        method: 'delete'
      });
      if (!res) return false;

      this.deleteShipmentMutation(id);
    },
    /**
     *
     * @param {*} data: {
     * 		id: number,
     *    includes: string[]
     * }
     * @returns
     */
    async fetchIncludesFolderSh(data: {
      id: number;
      includes: string[];
    }): Promise<ModelShipments> {
      const res = await Req(`api/shipments/getinclude/${data.id}/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      return res;
    },
    async fetchAllShipmentsById(id: number): Promise<ModelShipments | false> {
      const res = await useShipments().fetchAllShipmentsById(id);

      return res;
    },
    async fetchAllIzdToShipments(id: number): Promise<ModelShipments> {
      const res = await Req(`api/shipments/one/izd/${id}/`);

      return res;
    },

    /**
     * Получаемм атрибуты для задачи на отгрузку по ID
     * @param shipmentIds
     * @param attributes
     * @returns
     */
    async fetchAttributes(dto: GetAttributesDto): Promise<ModelShipments[]> {
      const result = await Reqi(`api/shipments/attributes/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dto)
      });

      return result;
    },

    async fetchAllShipmentsListPagination(
      data: ShipmentsListPaginationDto,
      isLight: boolean
    ): Promise<ShipmentsListPaginationResponseDto | null> {
      const res = await useShipments().fetchAllShipmentsListPagination(
        data,
        isLight
      );

      this.allShipmentsPagination(res);
      return res;
    },
    async fetchUpdateDateUrgency(data: ChangeDateUrgencyDto): Promise<boolean> {
      const res = await Req(`api/shipments/urgency`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      return res;
    },
    async fetchDocumentsShipments(id: number) {
      const res = await Req(`api/shipments/documents/${id}`);

      return res;
    },
    clearShipments() {
      this._shipments = [];
    },
    setAllShipments(shipments) {
      this._shipments = shipments;
    },
    allShipmentsPagination(result) {
      this._shipments = this._shipments.concat(result.rows);
      this._shipmentsCount = result.rows.length ? result.count : 0;
    },
    allShipmentsComplitPagination(result) {
      this._shComplits = this._shComplits.concat(result.rows);
      this._shComplitsCount = result.rows.length ? result.count : 0;
    },
    /**
     * Заменяет существующий элемент новыми данными
     *
     * Используется в связке с fetchCreateShUpdate
     * @param shipments
     * @returns
     */
    replaceShipments(shipments: ModelShComplit): void {
      const arrItemShipment = this._shComplits.find(
        shComplit => shComplit.id === shipments.id
      );

      if (!arrItemShipment) return;

      const copyItem = copyObject(arrItemShipment);

      copyItem.description = shipments.description;
      copyItem.documents = shipments.documents;
      copyItem.number_complit = shipments.number_complit;
      copyItem.date_shipments_fakt = shipments.date_shipments_fakt;
      copyItem.shipped_shipments = shipments.shipped_shipments;
      copyItem.company_id = shipments.company_id;

      this._shComplits = this._shComplits.map(el => {
        if (el.id === shipments.id) return copyItem;
        return el;
      });
    },
    pushAddShipments(result) {
      this._shipments = result;
    },
    setOneShipment(shipments) {
      this._oneShipments = shipments;
    },
    deleteShipmentMutation(id) {
      this._shipments = this._shipments.filter(ship => ship.id != id);
    },
    filterToParentShipments(id) {
      this._shipmentsParents = this._shipments.filter(ship => ship.id == id);
    },
    clearShipmentsComplit() {
      this._shComplits = [];
      this._shComplitsCount = 0;
    },
    setStatusShipments(sh_id) {
      for (const item of this._shipments) {
        if (item.id === sh_id) item.status = 'Отгружено';
      }
    },
    /**
     * Очищает все временные сорт
     */
    clearFilters() {
      this._buyerSortShipments = [];
      this._variableShipments = [];
      this._shipmentsParents = [];
      this._dateSortShipments = [];
    },
    /**
     * Получаем все отметки о выполнении
     */
    allShComplit(results) {
      this._shComplits = differencesShipments(
        results,
        'date_shipments_fakt'
      ).reverse();
    },
    deleteComplit(id) {
      this._shComplits = this._shComplits.filter(el => el.id !== id);
    }
  }
});
