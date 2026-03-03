import { IAttrFile } from '@/stores/interfaces/settings';
import loadFile from '@/utils/file/load-file';
import Req from '@/utils/req';
import { ModelInaction } from '@pksep/zod-shared';
import { defineStore } from 'pinia';

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    _db: [] as IAttrFile[]
  }),
  getters: {
    getDB: state => state._db
  },
  actions: {
    async fetchDB(): Promise<IAttrFile[]> {
      const res = await Req(`api/settings/db/`);
      if (res) {
        this.setDB(res);
        return res;
      }
    },

    async fetchAddDB() {
      return await Req(`api/settings/db/new/`);
    },
    async fetchDropDB(name_dump: string) {
      const res = await Req(`api/settings/db/${name_dump}`, {
        method: 'delete'
      });
      if (res) this.filterDB(name_dump);

      return res;
    },

    async fetchLoadDb(name_dump: string, isUpdateDb = true) {
      const res = await Req(`api/settings/db/load/${name_dump}/${isUpdateDb}`, {
        method: 'PUT'
      });
      if (!res) return false;
    },
    async fetchInactionHors(): Promise<ModelInaction | null> {
      const res = await Req(`api/settings/inaction/`);

      return res;
    },
    async fetchChangeInaction(hors: number): Promise<boolean> {
      const res = await Req(`api/settings/inaction/${hors}`, {
        method: 'put'
      });

      return Boolean(res);
    },

    async fetchDownloadDb(nameDb: string): Promise<boolean> {
      const res = await Req(`api/settings/db/download/${nameDb}`);
      if (!res) return false;

      const blob = await res.blob();
      loadFile(blob, nameDb);

      return true;
    },
    setDB(result) {
      this._db = result;
    },
    filterDB(name_dump: string) {
      this._db = this._db.filter(db => db.name != name_dump);
    }
  }
});
