import Req, { Reqi } from '@/utils/req';
import {
  CheckNameUniqueEquipmentDtoZodType,
  CreateEquipmentDtoType,
  CreateEquipmentTypeDtoType,
  EquipmentPaginationDtoType,
  IGetArchiveEntities,
  ModelEquipment,
  ModelEquipmentPType,
  ModelEquipmentType,
  UpdateEquipmentDtoType,
  UpdateEquipmentTypeDtoType
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';

export const useEquipmentStore = defineStore('equipment', {
  state: () => ({
    _equipmentType: [],
    _equipmentSubtype: [],
    _equipments: [],
    _equipmentsCount: 0,
    _equipmentSubtypeCount: 0,
    _equipmentTypeCount: 0,

    _equipment: null,

    _tmpAttention: [],
    _tmpResponsible: [],

    _searchTypeEq: [],
    _searchPTypeEq: [],
    _searchEq: [],

    _dateIs: '<'
  }),
  getters: {
    allEquipmentType: state => state._equipmentType,
    allEquipmentSubtype: state => state._equipmentSubtype,
    allEquipment: state => state._equipments,
    allEquipmentTypeCount: state => state._equipmentTypeCount,
    allEquipmentSubtypeCount: state => state._equipmentSubtypeCount,
    allEquipmentCount: state => state._equipmentsCount,
    equipment: state => state._equipment
  },
  actions: {
    async fetchEquipmentTypePagination(
      data: EquipmentPaginationDtoType
    ): Promise<void> {
      const res = await Req(`api/equipment/pagination/type`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return null;

      if (data?.page === 0) {
        this.setAllEquipmentTypePagination(res);
      } else {
        this.pushAllEquipmentTypePagination(res);
      }
    },
    async checkNameExisting(
      data: CheckNameUniqueEquipmentDtoZodType
    ): Promise<number> {
      const res = await Req(`api/equipment/name/unique`, {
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
    async fetchEquipmentSubtypePagination(
      data: EquipmentPaginationDtoType
    ): Promise<void> {
      const res = await Req(`api/equipment/pagination/subtype`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return null;

      if (data.page === 0) {
        this.setAllEquipmentSubtypePagination(res);
      } else {
        this.pushAllEquipmentSubtypePagination(res);
      }
    },

    async checkNameUniq(name: string): Promise<number> {
      const res = await Req(`api/equipment/name/check`, {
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

    async fetchEquipmentPagination(
      data: EquipmentPaginationDtoType
    ): Promise<void> {
      const res = await Req(`api/equipment/pagination/equipment`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return null;

      if (data.page === 0) {
        this.setAllEquipmentPagination(res);
        this.addOneEquipment(null);
      } else {
        this.pushAllEquipmentPagination(res);
      }
    },
    async fetchAllEquipmentType(): Promise<void> {
      const res = await Req(`api/equipment`);
      if (!res) return null;

      this.addAllEquipmentType(res);
    },
    async addEquipmentType(name: {
      name: string;
    }): Promise<ModelEquipmentType> {
      const res = await Req(`api/equipment`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...name
        })
      });

      if (!res) return null;

      this.addOneEquipmentType(res);
      showMessage('', 'Тип создан успешно', 's');
      return res;
    },
    async banEquipmentType(id: number): Promise<boolean> {
      const res = await Req(`api/equipment/${id}`, {
        method: 'delete'
      });
      if (!res) return null;

      this.removeEquipmentTyp(id);
      return Boolean(res);
    },
    async updateEquipmentType(data: UpdateEquipmentTypeDtoType): Promise<void> {
      const res = await Req(`api/equipment/update`, {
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

      this.fetchAllEquipmentType();
      showMessage('', 'Тип обновлен успешно', 's');
    },

    async createEquipmentPT(data: CreateEquipmentTypeDtoType): Promise<void> {
      const res = await Req(`api/equipment/pt`, {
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

      this.fetchAllEquipmentType();
      this.mutationCreateEquipmentPT(res);
      showMessage('', 'Подтип создан успешно', 's');
    },
    async banEquipmentPType(id: number): Promise<boolean> {
      const res = await Req(`api/equipment/pt/${id}`, {
        method: 'delete'
      });
      if (!res) return false;

      this.removeEquipmentPType(id);
      return Boolean(res);
    },
    async updateEquipmentPType(
      data: UpdateEquipmentTypeDtoType
    ): Promise<void> {
      const res = await Req(`api/equipment/pt/update`, {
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

      showMessage('', 'Подтип обновлен успешно', 's');

      const Ptype = this._equipmentSubtype.find(
        subtype => subtype.id === data.id
      );

      if (Ptype) Ptype.name = data.name;
    },
    async getOneEquipmentPType(id: number): Promise<ModelEquipmentPType> {
      const res = await Req(`api/equipment/pt/${id}`);
      if (!res) return null;

      this.allEquipments(res);
      return res;
    },
    async getOneEquipmentType(id: number): Promise<ModelEquipmentType> {
      const res = await Req(`api/equipment/type/${id}`);
      if (!res) return null;

      return res;
    },
    async getAllEquipmentPType(): Promise<void> {
      const res = await Req(`api/equipment/pt/`);
      if (!res) return null;

      this.pushAllEquipmentsPT(res);
    },
    async createEquipment(
      data: CreateEquipmentDtoType
    ): Promise<ModelEquipment> {
      const res = await Req(`api/equipment/eq`, {
        method: 'post',
        body: data
      });
      if (!res) return null;

      return res;
    },
    async fetchOneEquipment(id: number): Promise<ModelEquipment> {
      const result = await Reqi(`api/equipment/eq/${id}`);
      this.addOneEquipment(result);
      return result;
    },
    async getEquipmentsByTypeOperation(typeOperationId: number) {
      const result = await Reqi(
        `api/equipment/by-type-operation/${typeOperationId}`
      );
      return result;
    },
    async fetchAllEquipment(light = false): Promise<ModelEquipment[]> {
      const res = await Req(`api/equipment/eq/all/${light}`);
      if (!res) return null;

      this.pushAllEquipment(res);
      return res;
    },
    async fetchAllEquipmentArchive(
      data: IGetArchiveEntities
    ): Promise<ModelEquipment[]> {
      const res = await Req(`api/equipment/eq/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      this.pushAllEquipment(res);
      return res;
    },
    async updateEquipment(
      data: UpdateEquipmentDtoType
    ): Promise<ModelEquipment> {
      const res = await Req(`api/equipment/eq/update`, {
        method: 'post',
        body: data
      });

      if (!res) return null;

      return res;
    },
    async banEquipment(id: number): Promise<void> {
      const res = await Req(`api/equipment/ban/${id}`, {
        method: 'delete'
      });
      if (!res) {
        showMessage(
          'Ошибка',
          'К сожалению, на сервер оборудоавние не дошло, мы работаем над исправлением',
          'e'
        );
        return null;
      }
      this.hideEquipment(id);
      this.fetchAllEquipmentType();
      this._equipment = null;
      showMessage('Успешно', 'Оборудование успешно перенесено в архив', 's');
    },

    clearEquipment() {
      this._equipments = [];
      this._equipmentsCount = 0;
    },
    clearEquipmentType() {
      this._equipmentType = [];
      this._equipmentTypeCount = 0;
    },
    clearEquipmentSubtype() {
      this._equipmentSubtype = [];
      this._equipmentSubtypeCount = 0;
    },
    pushAllEquipmentPagination(data) {
      this._equipments = this._equipments.concat(data.rows);
      this._equipmentsCount = data.count;
    },
    pushAllEquipmentTypePagination(data) {
      this._equipmentType = this._equipmentType.concat(data.rows);
    },
    pushAllEquipmentSubtypePagination(data) {
      this._equipmentSubtype = this._equipmentSubtype.concat(data.rows);
    },
    setAllEquipmentPagination(data) {
      this._equipments = data.rows;
      this._equipmentsCount = data.count;
    },
    setAllEquipmentTypePagination(data) {
      this._equipmentType = data.rows;
      this._equipmentTypeCount = data.count;
    },
    setAllEquipmentSubtypePagination(data) {
      this._equipmentSubtype = data.rows;
      this._equipmentSubtypeCount = data.count;
    },
    hideEquipment(id) {
      this._equipments = this._equipments.filter(eq => eq.id != id);
    },
    addOneEquipment(eq) {
      this._equipment = eq;
    },
    allEquipments(data) {
      this._equipments = data.equipments.filter(eq => !eq.ban);
    },
    addAllEquipmentType(equipments) {
      this._equipmentType = equipments;
    },
    addOneEquipmentType(equipments) {
      this._equipmentType.push(equipments);
    },
    removeEquipmentTyp(id: number): void {
      this._equipmentType = this._equipmentType.filter(eq => eq.id != id);
    },
    removeEquipmentPType(id: number): void {
      this._equipmentSubtype = this._equipmentSubtype.filter(
        eq => eq.id !== id
      );
    },
    mutationCreateEquipmentPT(equipmentsPT) {
      if (!this._equipmentSubtype) this._equipmentSubtype = [];
      this._equipmentSubtype.push(equipmentsPT);
    },
    filterAllPTEquipment(equipmentT) {
      if (!equipmentT.equipmentsPT) this._equipmentSubtype = [];
      if (!equipmentT.equipments) {
        this._equipments = [];
      } else {
        this._equipments = equipmentT.equipments.filter(el => !el.ban);
      }
      this._equipmentSubtype = equipmentT.equipmentsPT;
    },

    pushAllEquipmentsPT(data): void {
      this._equipmentSubtype = data;
    },
    pushAllEquipment(data): void {
      this._equipments = data;
    },
    searchTypeEq(eq) {
      if (!this._searchTypeEq.length) this._searchTypeEq = this._equipmentType;

      this._equipmentType = this._searchTypeEq;
      if (!eq) return;

      this._equipmentType = this._equipmentType.filter(
        t => t.name.slice(0, eq.length).toLowerCase() == eq.toLowerCase()
      );
    },
    searchPTypeEq(eq) {
      if (!this._searchPTypeEq.length)
        this._searchPTypeEq = this._equipmentSubtype;

      this._equipmentSubtype = this._searchPTypeEq;
      if (!eq) return;

      this._equipmentSubtype = this._equipmentSubtype.filter(
        t => t.name.slice(0, eq.length).toLowerCase() == eq.toLowerCase()
      );
    },
    searchEq(eq) {
      if (!this._searchEq.length) this._searchEq = this._equipments;

      this._equipments = this._searchEq;
      if (!eq) return;

      this._equipments = this._equipments.filter(
        t => t.name.slice(0, eq.length).toLowerCase() == eq.toLowerCase()
      );
    },
    clearCascheEquipment() {
      this._equipments = [];
      this._equipmentType = [];
      this._equipmentSubtype = [];
    }
  }
});
