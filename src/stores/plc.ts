import { defineStore } from 'pinia';
import type { IPlc } from '@/stores/interfaces/plc';

interface PlcState {
  _plcs: IPlc[];
}

export const usePlcStore = defineStore('plc', {
  state: (): PlcState => ({
    _plcs: []
  }),

  getters: {
    allPlcs: state => state._plcs,
    getPlcById:
      state =>
      (id: number): IPlc | undefined =>
        state._plcs.find(plc => plc.id === id)
  },

  actions: {
    setPlcs(plcs: IPlc[]): void {
      this._plcs = plcs.map(plc => ({ ...plc }));
    },

    upsertPlc(plc: IPlc): void {
      const index = this._plcs.findIndex(item => item.id === plc.id);

      if (index === -1) {
        this._plcs.unshift({ ...plc });
        return;
      }

      this._plcs[index] = { ...plc };
    },

    deletePlc(plcId: number): void {
      this._plcs = this._plcs.filter(plc => plc.id !== plcId);
    }
  }
});
