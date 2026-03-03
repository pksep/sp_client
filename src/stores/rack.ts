import Req from '@/utils/req';
import {
  CreateRackDto,
  GetAllRacksDto,
  IPaginationReturnData,
  ModelRack,
  UpdateCellDto,
  UpdateRackDto
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';

export const useRackStore = defineStore('rack', {
  state: () => ({
    _allRacks: [],
    _allRacksCount: 0,
    _oneSelectedRack: null
  }),
  getters: {
    allRacks: state => state._allRacks,
    oneRack: state => state._oneSelectedRack,
    allRacksCount: state => state._allRacksCount
  },
  actions: {
    async createRack(data: CreateRackDto): Promise<ModelRack> {
      const res = await Req(`api/rack/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      return res;
    },

    async updateRack(data: UpdateRackDto): Promise<ModelRack> {
      const res = await Req(`api/rack/`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      return res;
    },

    /**
     * удаляет выбранные id из ячейки, отправленные в дто
     */
    async deleteDataByIds(data: UpdateCellDto): Promise<ModelRack> {
      const res = await Req(`api/rack/delete/cell`, {
        method: 'delete',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      return res;
    },

    /**
     * Присваивает данные для ячейки, отправленные в дто добавляя их к старым
     */
    async addDataToCell(data: UpdateCellDto): Promise<ModelRack> {
      const res = await Req(`api/rack/add/cell`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      return res;
    },

    /**
     * Присваивает данные для ячейки, отправленные в дто удаляя старые
     */
    async updateCell(data: UpdateRackDto): Promise<ModelRack> {
      const res = await Req(`api/rack/update/cell`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      return res;
    },

    async getAllRacks(
      data: GetAllRacksDto
    ): Promise<IPaginationReturnData<ModelRack>> {
      const res = await Req(`api/rack/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return null;

      this.setAllRack(res);
      return res;
    },

    async getOneRack(id: number): Promise<ModelRack | null> {
      const res = await Req(`api/rack/${id}`);

      if (!res) return null;

      this.setOneRack(res);
      return res;
    },

    async banRack(rackId: number): Promise<ModelRack> {
      const res = await Req(`api/rack/${rackId}`, {
        method: 'delete'
      });

      if (!res) return null;

      showMessage('Успешно', 'Стеллаж успешно перенесён в архив', 's');

      this.deleteOneRack(rackId);
      return res;
    },

    setAllRack(result) {
      this._allRacks = this._allRacks.concat(result.rows);
      this._allRacksCount = result.rows.length ? result.count : 0;
    },

    setOneRack(result) {
      this._oneSelectedRack = result;
    },

    deleteOneRack(rackIdToDelete) {
      this._allRacks = this._allRacks.filter(
        currentRack => currentRack.id !== rackIdToDelete
      );
    },

    clearRacks() {
      this._allRacks = [];
      this._allRacksCount = 0;
    }
  }
});
