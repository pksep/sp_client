import Req, { Reqi } from '@/utils/req';
import {
  CheckNameInstrumentUniqueDtoZodType,
  CreateInstrumentDtoType,
  CreateNameInstrumentDtoType,
  CreatePTInstrumentDtoType,
  IGetArchiveEntities,
  InstansTypeInstrument,
  InstrumentPaginationDtoType,
  ModelInstrument,
  ModelNameInstrument,
  ModelPInstrument,
  UpdateNameInstrumentDtoType,
  UpdatePTInstrumentDtoType,
  UpdateTInstrumentDtoType
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';

export const useInstrumentStore = defineStore('instrument', {
  state: () => ({
    _InstrumentType: [],
    _subtypeIntstrument: [],
    _instrument: [],

    _subtypeInstrumentCount: 0,
    _instrumentCount: 0,
    _InstrumentTypeCount: 0,

    _nameInstrument: null,
    _tmpAttention: [],
    _instansTInstrument: [],
    _instansPTInstrument: [],
    _linkId: 0,
    _searchTypeInst: [],
    _searchPTypeInst: [],
    _searchNameInst: []
  }),
  getters: {
    allTypeInstrumentCount: state => state._InstrumentTypeCount,
    allSubtypeInstrumentCount: state => state._subtypeInstrumentCount,
    allInstrumentCount: state => state._instrumentCount,
    allTypeInstrument: state => state._InstrumentType,
    allSubtypeInstrument: state => state._subtypeIntstrument,
    allInstruments: state => state._instrument,
    getOneNameInstrument: state => state._nameInstrument,
    getLinkIdInstrument: state => state._linkId
  },
  actions: {
    async fetchAllInstrumentsType(): Promise<void> {
      const res = await Req(`api/instrument`);
      if (!res) return null;

      this.addAllTInstrument(res);
    },

    async checkNameUniq(name: string): Promise<number> {
      const res = await Req(`api/instrument/name/check`, {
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

    async checkNameExisting(
      data: CheckNameInstrumentUniqueDtoZodType
    ): Promise<number> {
      const res = await Req(`api/instrument/name/unique`, {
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
    async addNewTInstrument(data: CreateInstrumentDtoType): Promise<void> {
      const res = await Req(`api/instrument`, {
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

      this.fetchAllInstrumentsType();
      this.addOneTInstrument(res);
      showMessage('', 'Тип успешно создан', 's');
    },
    async updateTInstrument(data: UpdateTInstrumentDtoType): Promise<void> {
      const res = await Req(`api/instrument/update`, {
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

      this.fetchAllInstrumentsType();
      showMessage('', 'Тип успешно обновлен', 's');
    },
    async fetchAllTypeInstrumentPagination(
      data: InstrumentPaginationDtoType & { instans: InstansTypeInstrument }
    ): Promise<void> {
      data.instance_type = data.instans || 0;
      delete data.instans;
      const res = await Reqi(`api/instrument/type/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (data.page === 0) {
        this.setAllTypeInstrumentPagination(res);
      } else {
        this.pushAllTypeInstrumentPagination(res);
      }
    },
    async fetchAllSubtypeInstrumentPagination(
      data: InstrumentPaginationDtoType & { instans: InstansTypeInstrument }
    ): Promise<void> {
      data.instance_type = data.instans || 0;
      delete data.instans;
      const res = await Reqi(`api/instrument/subtype/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (data.page === 0) {
        this.setAllSubtypeInstrumentPagination(res);
      } else {
        this.pushAllSubtypeInstrumentPagination(res);
      }
    },
    async fetchAllInstrumentPagination(
      data: InstrumentPaginationDtoType & { instans: InstansTypeInstrument }
    ): Promise<void> {
      data.instance_type = data.instans || 0;
      delete data.instans;
      const res = await Reqi(`api/instrument/instrument/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (data.page === 0) {
        this.setAllInstrumentPagination(res);
        this.addOneNameInstrument(null);
      } else {
        this.pushAllInstrumentPagination(res);
      }
    },
    async addNewPTInstrument(data: CreatePTInstrumentDtoType): Promise<void> {
      const res = await Req(`api/instrument/pt`, {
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

      this.addOnePTInstrument(res);
      showMessage('', 'Подтип успешно создан', 's');
    },

    async updatePTInstryment(data: UpdatePTInstrumentDtoType): Promise<void> {
      const res = await Req(`api/instrument/pt/update`, {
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

      this.updatePTInstrument(res);
      this.fetchAllInstrumentsType();
      showMessage('', 'Подтип успешно обновлен', 's');
    },
    async getAllPTInstances(id: number): Promise<void> {
      const res = await Req(`api/instrument/pt/${id}`);
      if (!res) return null;

      this.getAllName(res);
    },

    async fetchAllInstrumentsSubtype(): Promise<void> {
      const res = await Req(`api/instrument/pt/`);
      if (!res) return null;

      this.pushPTInstrumentList(res);
    },
    async addNameInstrument(
      data: CreateNameInstrumentDtoType
    ): Promise<ModelNameInstrument> {
      const res = await Req(`api/instrument/nameinstrument`, {
        method: 'post',
        body: data
      });

      if (!res) return null;

      this.fetchAllInstrumentsType();
      this.fetchAllInstruments();
      return res;
    },
    async fetchOneNameInstrument(id: number): Promise<ModelNameInstrument> {
      const result = await Reqi(`api/instrument/name/${id}`);
      this.addOneNameInstrument(result);
      return result;
    },

    async getOneInstrumentType(_id: number): Promise<ModelInstrument> {
      const res = await Req(`api/instrument/type/${_id}`);
      if (!res) return null;

      return res;
    },
    async getOneInstrumentSubType(_id: number): Promise<ModelPInstrument> {
      const res = await Req(`api/instrument/pt/${_id}`);
      if (!res) return null;

      return res;
    },
    async updateNameInstrument(
      data: UpdateNameInstrumentDtoType
    ): Promise<ModelNameInstrument> {
      const res = await Req(`api/instrument/nameinstrument/update`, {
        method: 'post',
        body: data
      });

      if (!res) return null;
      return res;
    },
    async banNameInstrument(id: number): Promise<void> {
      const res = await Req(`api/instrument/ban/${id}`, {
        method: 'delete'
      });
      if (!res) return null;

      showMessage('Успешно', 'Инструмент успешно перенесён в архив', 's');
      this._nameInstrument = null;
      this.hideNameInstrument(id);
    },
    async fetchAllInstruments(): Promise<void> {
      const res = await Req(`api/instrument/nameinstrument`);

      if (!res) return null;

      this.pushAllNameInstrument(res);
    },
    async getAllNameInstrumentArchive(
      data: IGetArchiveEntities
    ): Promise<void> {
      const res = await Req(`api/instrument/nameinstrument/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return null;

      this.pushAllNameInstrument(res);
    },

    async banTInstrumen(id: number): Promise<ModelInstrument> {
      const res = await Req(`api/instrument/${id}`, {
        method: 'delete'
      });
      if (!res) return null;

      this.removeTInstrument(id);

      return res;
    },

    async banPTInstrumen(id: number): Promise<ModelPInstrument> {
      const res = await Req(`api/instrument/pt/${id}`, {
        method: 'delete'
      });
      if (!res) return null;

      this.removePTInstrument(id);

      return res;
    },
    pushAllNameInstrument(data) {
      this._instrument = data;
    },
    pushPTInstrumentList(data) {
      this._subtypeIntstrument = data;
    },
    pushAllInstrumentPagination(data) {
      this._instrument = this._instrument.concat(data.rows);
      this._instrumentCount = data.count;
    },
    pushAllTypeInstrumentPagination(data) {
      this._InstrumentType = this._InstrumentType.concat(data.rows);
    },
    pushAllSubtypeInstrumentPagination(data) {
      this._subtypeIntstrument = this._subtypeIntstrument.concat(data.rows);
    },
    setAllInstrumentPagination(data) {
      this._instrument = data.rows;
      this._instrumentCount = data.count;
    },
    setAllTypeInstrumentPagination(data) {
      this._InstrumentType = data.rows;
      this._InstrumentTypeCount = data.count;
    },
    setAllSubtypeInstrumentPagination(data) {
      this._subtypeIntstrument = data.rows;
      this._subtypeInstrumentCount = data.count;
    },
    clearTypeInstrument() {
      this._InstrumentType = [];
      this._InstrumentTypeCount = 0;
    },
    clearSubtypeInstrument() {
      this._subtypeIntstrument = [];
      this._subtypeInstrumentCount = 0;
    },
    clearInstrument() {
      this._instrument = [];
      this._InstrumentTypeCount = 0;
    },
    hideNameInstrument(id) {
      this._instrument = this._instrument.filter(inst => inst.id != id);
      // Найти родителя и удалиться из него
      this._InstrumentType.map(el => {
        el.nameInstruments = el.nameInstruments.filter(e => e.id != id);
      });
      this._instansTInstrument.map(el => {
        el.nameInstruments = el.nameInstruments.filter(e => e.id != id);
      });
      this._subtypeIntstrument.map(el => {
        el.nameInstrument = el.nameInstrument.filter(e => e.id != id);
      });
    },
    addOneNameInstrument(nameInstrument) {
      this._nameInstrument = nameInstrument;
    },
    getAllName(data) {
      this._instrument = data.nameInstrument.filter(
        nameInstrument => !nameInstrument.ban
      );
    },
    addAllTInstrument(instruments) {
      this._InstrumentType = instruments;
    },
    addOneTInstrument(instrument) {
      this._InstrumentType.push(instrument);
    },
    removeTInstrument(id) {
      this._InstrumentType = this._InstrumentType.filter(
        instr => instr.id != id
      );
    },
    addOnePTInstrument(PTInstrument) {
      if (!this._subtypeIntstrument) this._subtypeIntstrument = [];
      this._subtypeIntstrument.push(PTInstrument);
    },
    filterAllpInstrument(instrument) {
      if (!instrument.pInstruments) {
        this._subtypeIntstrument = [];
      } else {
        this._subtypeIntstrument = instrument.pInstruments;
      }
      if (!instrument.nameInstruments) {
        this._instrument = [];
      } else {
        this._instrument = instrument.nameInstruments.filter(el => !el.ban);
      }
    },
    removePTInstrument(id) {
      this._subtypeIntstrument = this._subtypeIntstrument.filter(
        pI => pI.id != id
      );
    },
    updatePTInstrument(result) {
      this._subtypeIntstrument = this._subtypeIntstrument.map(pt =>
        pt.id == result.id ? result : pt
      );
    },
    getInstansTools(instance_type) {
      this._searchTypeInst = [];
      this._searchPTypeInst = [];
      this._searchNameInst = [];

      if (instance_type == 0) {
        this._InstrumentType = this._instansTInstrument;
        this._subtypeIntstrument = this._instansPTInstrument;
        this._instrument = [];
        this._subtypeIntstrument.forEach(el => {
          el.nameInstrument.forEach(name => {
            if (!name.ban) this._instrument.push(name);
          });
        });
        this._linkId = 0;
        return 0;
      }
      if (this._instansTInstrument.length == 0)
        this._instansTInstrument = this._InstrumentType;
      if (this._instansPTInstrument.length == 0)
        this._instansPTInstrument = this._subtypeIntstrument;

      this._linkId = instance_type;

      this._InstrumentType = this._instansTInstrument.filter(
        inst => inst.instance_type == instance_type
      );
      if (
        this._instansPTInstrument.length &&
        this._instansPTInstrument[0].instruments.length
      ) {
        this._subtypeIntstrument = this._instansPTInstrument.filter(
          inst => inst.instruments[0].instance_type == instance_type
        );
      }

      this._instrument = [];
      this._subtypeIntstrument.forEach(el => {
        el.nameInstrument.forEach(name => {
          if (!name.ban) this._instrument.push(name);
        });
      });
    },
    searchTypeInst(inst) {
      if (!this._searchTypeInst.length)
        this._searchTypeInst = this._InstrumentType;

      this._InstrumentType = this._searchTypeInst;
      if (!inst) return;

      this._InstrumentType = this._InstrumentType.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    searchPTInst(inst) {
      if (!this._searchPTypeInst.length)
        this._searchPTypeInst = this._subtypeIntstrument;

      this._subtypeIntstrument = this._searchPTypeInst;
      if (!inst) return;

      this._subtypeIntstrument = this._subtypeIntstrument.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    searchNameInst(inst) {
      if (!this._searchNameInst.length) this._searchNameInst = this._instrument;

      this._instrument = this._searchNameInst;
      if (!inst) return;

      this._instrument = this._instrument.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    clearCascheInstrument() {
      this._instrument = [];
      this._InstrumentType = [];
      this._subtypeIntstrument = [];
    }
  }
});
