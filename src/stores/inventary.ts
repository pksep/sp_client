import Req, { Reqi } from '@/utils/req';
import {
  CheckNameUniqueInventaryDtoZodType,
  CreateInventaryDtoType,
  CreatePTInventaryDtoType,
  IGetArchiveEntities,
  InventaryPaginationDtoType,
  ModelInventary,
  ModelPInventary,
  ModelPTInventary,
  UpdateInventaryDtoType
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';

export const useInventaryStore = defineStore('inventary', {
  state: () => ({
    _inventaryType: [],
    _inventarySubtype: [],
    _inventary: [],

    _inventaryTypeCount: 0,
    _inventarySubtypeCount: 0,
    _inventaryCount: 0,

    _nameInventary: null,

    _tmpAttention: [],

    _instansInventaryPT: [],
    _instansInventary: [],

    _searchTypeInv: [],
    _searchPTypeInv: [],
    _searchInventary: []
  }),
  getters: {
    getTypeInventary: state => state._inventaryType,
    getSubtypeInventary: state => state._inventarySubtype,
    getInventary: state => state._inventary,
    getTypeInventaryCount: state => state._inventaryTypeCount,
    getSubtypeInventaryCount: state => state._inventarySubtypeCount,
    getInventaryCount: state => state._inventaryCount,
    getOneInventary: state => state._nameInventary
  },
  actions: {
    async fetchInventaryTypePagination(data: InventaryPaginationDtoType) {
      const res = await Req(`api/inventary/pagination/type`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return null;

      if (data.page === 0) {
        this.setAllInventaryTypePagination(res);
      } else {
        this.pushAllInventaryTypePagination(res);
      }
    },
    async checkNameExisting(
      data: CheckNameUniqueInventaryDtoZodType
    ): Promise<number> {
      const res = await Req(`api/inventary/name/unique`, {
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
    async checkNameUniq(name: string): Promise<number> {
      const res = await Req(`api/inventary/name/check`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: name.trim() })
      });
      if (!res) return 0;

      return res;
    },
    async fetchInventarySubypePagination(
      data: InventaryPaginationDtoType
    ): Promise<void> {
      const res = await Req(`api/inventary/pagination/subtype`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return null;

      if (data.page === 0) {
        this.setAllInventarySubtypePagination(res);
      } else {
        this.pushAllInventarySubtypePagination(res);
      }
    },
    async fetchInventaryPagination(
      data: InventaryPaginationDtoType
    ): Promise<void> {
      const res = await Req(`api/inventary/pagination/inventary`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return null;

      if (data.page === 0) {
        this.setAllInventaryPagination(res);
        this.addOneInventaryMytation(null);
      } else {
        this.pushAllInventaryPagination(res);
      }
    },
    async fetchAllInventary(): Promise<ModelPInventary[]> {
      const res = await Req(`api/inventary`);
      if (!res) return null;

      this.pushAllTInventary(res);
      return res;
    },
    async addNewTInventary(
      data: UpdateInventaryDtoType
    ): Promise<ModelPInventary> {
      const res = await Req(`api/inventary`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data
        })
      });

      if (!res) return null;

      showMessage('', 'Тип создан успешно', 's');
      this.addNewTInventaryMutation(res);
      return res;
    },
    async removeTInventary(id: number): Promise<boolean> {
      const res = await Req(`api/inventary/${id}`, {
        method: 'delete'
      });

      if (!res) return false;

      this.removeTInventaryMutation(id);
      return Boolean(res);
    },
    async updateNewTInventary(data: {
      name: string;
    }): Promise<ModelPInventary> {
      const res = await Req(`api/inventary`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data
        })
      });

      if (!res) return null;

      showMessage('', 'Тип обновлен успешно', 's');
      this.updateTInventary(res);
      return res;
    },
    async fetchAllPInventary(): Promise<ModelPTInventary[]> {
      const res = await Req(`api/inventary/pt/`);
      if (!res) return null;

      this.pushAllPTInventary(res);
      return res;
    },
    async addNewPTInventary(
      data: CreatePTInventaryDtoType
    ): Promise<ModelPTInventary> {
      const res = await Req(`api/inventary/pt/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data
        })
      });

      if (!res) return null;

      this.addNewPTInventaryMutation(res);
      showMessage('', 'Подтип создан успешно', 's');
      return res;
    },
    async removePTInventary(id: number): Promise<boolean> {
      const res = await Req(`api/inventary/pt/${id}`, {
        method: 'delete'
      });

      if (!res) return false;

      this.removePTInventaryMutation(id);

      return true;
    },
    async fetchUpdatePTInventary(
      data: UpdateInventaryDtoType
    ): Promise<ModelPTInventary | void> {
      const res = await Req(`api/inventary/pt/`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data
        })
      });

      if (!res) return null;

      this.updatePTInventary(res);
      showMessage('', 'Подтип обновлен успешно', 's');
      return res;
    },
    async fetchOneInventary(id: number): Promise<ModelInventary> {
      const result = await Reqi(`api/inventary/name/${id}`);
      this.addOneInventaryMytation(result);
      return result;
    },
    async getOneInventaryType(_id: number): Promise<ModelPInventary> {
      const res = await Req(`api/inventary/type/${_id}`);
      if (!res) return null;

      return res;
    },
    async getOneInventarySubType(_id: number): Promise<ModelPTInventary> {
      const res = await Req(`api/inventary/pt/${_id}`);
      if (!res) return null;

      return res;
    },

    async fetchAllNameInventary(): Promise<ModelInventary[]> {
      const res = await Req(`api/inventary/name/`);
      if (!res) return null;

      this.addAllInventary(res);
      return res;
    },
    async fetchAllNameInventaryArchive(
      data: IGetArchiveEntities
    ): Promise<ModelInventary[]> {
      const res = await Req(`api/inventary/name/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      this.addAllInventary(res);
      return res;
    },
    async createNewInventary(
      data: CreateInventaryDtoType
    ): Promise<ModelInventary> {
      const res = await Req(`api/inventary/name/`, {
        method: 'post',
        body: data
      });
      if (!res) return null;

      return res;
    },
    async fetchUpdateInventary(
      data: CreateInventaryDtoType
    ): Promise<ModelInventary> {
      const res = await Req(`api/inventary/name/`, {
        method: 'put',
        body: data
      });
      if (!res) return null;

      return res;
    },
    async banInventary(id: number): Promise<void> {
      const res = await Req(`api/inventary/name/${id}`, {
        method: 'delete'
      });
      if (!res) return null;

      this._nameInventary = null;
      showMessage('Успешно', 'Инвентарь успешно перенесён в архив', 's');
      this.banInventaryMutation(id);
    },

    pushAllTInventary(inventary) {
      this._inventaryType = inventary;
    },
    addNewTInventaryMutation(inventary) {
      this._inventaryType.push(inventary);
    },
    updateTInventary(inventary) {
      for (const inx in this._inventaryType) {
        if (this._inventaryType[inx].id == inventary.id)
          this._inventaryType[inx] = inventary;
      }
    },
    removeTInventaryMutation(id: number): void {
      this._inventaryType = this._inventaryType.filter(e => e.id != id);
      this._inventarySubtype = this._inventarySubtype.filter(
        inventory => inventory.inventary_type_id !== id
      );
    },
    pushAllPTInventary(inventary) {
      this._inventarySubtype = inventary;
    },
    addNewPTInventaryMutation(inventary) {
      this._inventarySubtype.push(inventary);
    },
    updatePTInventary(inventary) {
      for (const inx in this._inventarySubtype) {
        if (this._inventarySubtype[inx].id == inventary.id)
          this._inventarySubtype[inx] = inventary;
      }
    },
    clearInventary() {
      this._inventary = [];
      this._inventaryCount = 0;
    },
    clearInventaryType() {
      this._inventaryType = [];
      this._inventaryTypeCount = 0;
    },
    clearInventarySubtype() {
      this._inventarySubtype = [];
      this._inventarySubtypeCount = 0;
    },
    pushAllInventaryPagination(data) {
      this._inventary = this._inventary.concat(data.rows);
      this._inventaryCount = data.count;
    },
    pushAllInventaryTypePagination(data) {
      this._inventaryType = this._inventaryType.concat(data.rows);
    },
    pushAllInventarySubtypePagination(data) {
      this._inventarySubtype = this._inventarySubtype.concat(data.rows);
    },
    setAllInventaryPagination(data) {
      this._inventary = data.rows;
      this._inventaryCount = data.count;
    },
    setAllInventaryTypePagination(data) {
      this._inventaryType = data.rows;
      this._inventaryTypeCount = data.count;
    },
    setAllInventarySubtypePagination(data) {
      this._inventarySubtype = data.rows;
      this._inventarySubtypeCount = data.count;
    },
    removePTInventaryMutation(id) {
      this._inventarySubtype = this._inventarySubtype.filter(e => e.id != id);
    },
    filterPTByTInvetary(inventary) {
      if (this._instansInventaryPT.length == 0)
        this._instansInventaryPT = this._inventarySubtype;
      this._inventarySubtype = inventary.pt_inventary;
    },
    resetFilterTInventary() {
      this._inventarySubtype = this._instansInventaryPT;
    },
    resetFilterInventary() {
      this._inventary = this._instansInventary;
    },
    searchTInventary(inst) {
      if (!this._searchTypeInv.length)
        this._searchTypeInv = this._inventaryType;

      this._inventaryType = this._searchTypeInv;
      if (!inst) return;

      this._inventaryType = this._inventaryType.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    searchPTInventary(inst) {
      if (!this._searchPTypeInv.length)
        this._searchPTypeInv = this._inventarySubtype;

      this._inventarySubtype = this._searchPTypeInv;
      if (!inst) return;

      this._inventarySubtype = this._inventarySubtype.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    searchInventary(inst) {
      if (!this._searchInventary.length)
        this._searchInventary = this._inventary;

      this._inventary = this._searchInventary;
      if (!inst) return;

      this._inventary = this._inventary.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    addOneInventaryMytation(result) {
      this._nameInventary = result;
    },
    addAllInventary(inventary) {
      this._inventary = inventary;
    },
    banInventaryMutation(id) {
      this._inventary = this._inventary.filter(inv => inv.id != id);
    },
    filterNameInventaryByPT(inventary) {
      if (this._instansInventary.length == 0)
        this._instansInventary = this._inventary;
      this._inventary = inventary.filter(inv => !inv.ban);
    },
    clearCacheInventary() {
      this._inventary = [];
      this._inventaryType = [];
      this._inventarySubtype = [];
    }
  }
});
