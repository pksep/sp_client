import useOperation from '@/api/operation';
import Req, { Reqi } from '@/utils/req';
import {
  CreateTypeOperationDto,
  ITypeOperationInWork,
  ModelOperation,
  ModelTypeOperation,
  UpdateTypeOperationDto
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

export const useOperationStore = defineStore('operation', {
  state: () => ({
    _typeOperations: [] as ModelTypeOperation[],
    _operationNewList: []
  }),
  getters: {
    getTypeOperations: state => state._typeOperations,
    allOperationNewList: state => state._operationNewList
  },
  actions: {
    async createTypeOperation(data: CreateTypeOperationDto): Promise<void> {
      const res = await Req(`api/operation/typeoperation`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ ...data })
      });

      if (!res) {
        this.getAllTypeOperations();
      }

      this.addNewTypeOperation(res);
    },
    async checkNameExisting(data): Promise<number> {
      const res = await Req(`api/operation/name/unique`, {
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
    async updateTypeOperation(data: UpdateTypeOperationDto): Promise<void> {
      const res = await Req(`api/operation/typeoperation/update`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });

      if (!res) {
        this.getAllTypeOperations();
        return;
      }
    },
    async getAllTypeOperations(light = false): Promise<ModelTypeOperation[]> {
      const res = await useOperation().getAllTypeOperations(light);
      if (!res) return null;

      this.addListTypeOperations(res);
      return res;
    },
    /**
     * @param {*} data {
     *  forWorking: 'ass' || 'metall',
     *  continueNoWorking: false || true -
     *     если MO/Assembly нет в работе - то не учитываем в подсчете
     * }
     *
     * @returns
     */
    async getAllTypeOperationsStatic({
      forWorking = 'metall'
    }): Promise<ITypeOperationInWork[]> {
      const res = await Req(`api/operation/typeoperation/static/${forWorking}`);
      if (!res) return null;

      this.addListTypeOperations(res);
      return res;
    },
    async deleteTypeOperation(id: number): Promise<ModelTypeOperation> {
      const res = await Req(`api/operation/typeoperation/${id}`, {
        method: 'delete'
      });
      if (!res) return null;

      this.deleteTypeOperationMutation(id);
      return res;
    },
    async fetchOneOperationById(id: number): Promise<ModelOperation> {
      const res = await Req(`api/operation/operation/get/${id}`);

      if (!res) return null;

      return res;
    },

    async banOperation(id: number): Promise<void> {
      const res = await Req(`api/operation/operation/${id}`, {
        method: 'delete'
      });

      if (!res) return null;

      this.banOperationMuttation(id);
    },
    async createOperation(data: FormData): Promise<ModelOperation | null> {
      const result = await Reqi(`api/operation/operation`, {
        method: 'post',
        body: data
      });

      if (!result) return null;

      this.addNewOperationToList(result);
      return result;
    },
    async updateOperation(data: FormData): Promise<ModelOperation | null> {
      const result = await useOperation().updateOperation(data);

      if (!result) return null;
      this.updateOperationToList(result);

      return result;
    },
    addNewTypeOperation(to) {
      this._typeOperations.push(to);
    },
    addListTypeOperations(operations) {
      this._typeOperations = operations;
    },
    deleteTypeOperationMutation(id) {
      this._typeOperations = this._typeOperations.filter(to => to.id != id);
    },
    addNewOperationToList(operation) {
      this._operationNewList.push(operation);
    },
    banOperationMuttation(id) {
      this._operationNewList = this._operationNewList.filter(op => op.id != id);
    },
    allOperationMutations(data) {
      this._operationNewList = data;
    },
    updateOperationToList(operation) {
      for (let inx = 0; inx < this._operationNewList.length; inx++) {
        if (this._operationNewList[inx].id == operation.id)
          this._operationNewList[inx] = operation;
      }
    },
    removeOperationStorage() {
      this._operationNewList = [];
    }
  }
});
