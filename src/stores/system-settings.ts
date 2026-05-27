import serverApi from '@/utils/api/server-api';
import { defineStore } from 'pinia';

export type WorkMode = 'manual' | 'auto';

export interface ISystemSettings {
  id: number;
  bathCylinderCount: number;
  bathCylinderDiameter: number;
  rodCylinderCount: number;
  rodCylinderDiameter: number;
  workMode: WorkMode | null;
}

export const isWorkMode = (value: unknown): value is WorkMode =>
  value === 'manual' || value === 'auto';

export const useSystemSettingsStore = defineStore('systemSettings', {
  state: () => ({
    _settings: null as ISystemSettings | null,
    _isLoading: false
  }),
  getters: {
    getSettings: state => state._settings,
    getWorkMode: state => state._settings?.workMode || null
  },
  actions: {
    async fetchCurrent(options: { force?: boolean } = {}) {
      if (this._settings && !options.force) return this._settings;

      this._isLoading = true;
      try {
        const settings = await serverApi.get('/system-settings', {
          parsed: true
        });

        this._settings = settings;
        return settings;
      } finally {
        this._isLoading = false;
      }
    },

    async updateWorkMode(workMode: WorkMode | null) {
      const settings = await serverApi.put(
        '/system-settings',
        { workMode },
        { parsed: true }
      );

      this._settings = settings;
      return settings;
    }
  }
});
