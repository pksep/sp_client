import useMesaruments from '@/api/measurments';
import Req, { Reqi } from '@/utils/req';
import {
  CreateEdizmDtoZodType,
  ModelEdizm,
  ModelTypeEdizm,
  UpdateEdizmDtoZodType
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

export const useEdizmStore = defineStore('edizm', {
  state: () => ({
    _typeEdizm: [],
    _edizm: []
  }),
  getters: {
    allEdizm: state => state._edizm,
    allTypeEdizm: state => state._typeEdizm
  },
  actions: {
    async getAllEdizm(): Promise<ModelEdizm[]> {
      const edizm = await useMesaruments().getAllMesaruments();

      this.updateEdizm(edizm);

      return edizm;
    },

    async getAllTypeEdizm(): Promise<ModelTypeEdizm[]> {
      const eType = await Reqi(`api/settings/typeedizm`);

      this.updateTypeEdizm(eType);
      return eType;
    },

    async createEdizm(edizm: CreateEdizmDtoZodType): Promise<void> {
      const res = await Req(`api/settings/edizm`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: edizm.name,
          short_name: edizm.short_name,
          typeEdizmId: edizm.typeEdizmId
        })
      });
      if (!res) return null;

      this.addEdizm(res);
    },

    async removeEdizm(id: number) {
      const res = await Req(`api/settings/edizm/${id}`, {
        method: 'delete'
      });

      if (!res) return null;

      this.getAllEdizm();

      return res;
    },
    async fetchUpdateEdizm(ez: UpdateEdizmDtoZodType): Promise<void> {
      const res = await Req(`api/settings/edizm/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: ez.id,
          name: ez.name,
          short_name: ez.short_name
        })
      });
      if (!res) return null;

      this.updateEdizmOne(res);
    },
    updateTypeEdizm(edizm) {
      this._typeEdizm = edizm;
    },
    updateEdizm(edizm) {
      this._edizm = edizm;
    },
    addEdizm(edizm) {
      this._edizm.push(edizm);
    },
    updateEdizmOne(ez) {
      this._edizm.map(ediz => {
        if (ediz.id == ez.id) {
          ediz.name = ez.name;
          ediz.short_name = ez.short_name;
        }
      });
    }
  }
});
