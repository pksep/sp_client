import { Reqi } from '@/utils/req';
import {
  ActionsByParamDtoZodType,
  ActionWithParsedTextType,
  IActionText,
  IPaginationReturnData,
  ModelActions
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

export const useActionsStore = defineStore('actions', {
  state: () => ({
    _actions: [] as (ActionWithParsedTextType & { action: IActionText })[],
    _actionsCount: 0 as number
  }),
  getters: {
    getActions: state => state._actions,
    getActionsCount: state => state._actionsCount
  },
  actions: {
    /**
     *
     * @param {*} data: {
     *    type_object?: string,
     *    id_object?: string,
     *    responsible_id?: number,
     *    offset: number,
     * }
     * @returns
     */
    async fetchActionsByObject(
      data: ActionsByParamDtoZodType
    ): Promise<IPaginationReturnData<ActionWithParsedTextType>> {
      const res = await Reqi(`api/actions/get-by-params`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (res) {
        if (data.offset === 0) {
          this.setActionsPagination(res);
        } else {
          this.addActionsPagination(res);
        }
      }

      return res;
    },
    async fetchActionWithChilds(id: number): Promise<ModelActions> {
      const res = await Reqi(`api/actions-chain/childs/${id}`);

      return res;
    },
    addActionsPagination(result: IPaginationReturnData<ModelActions>): void {
      this._actions = this._actions.concat(result.rows);
      this._actionsCount = result.rows.length ? result.count : 0;
    },
    setActionsPagination(result: IPaginationReturnData<ModelActions>) {
      this._actions = result.rows;
      this._actionsCount = result.rows.length ? result.count : 0;
    },
    clearAllActions(): void {
      this._actions = [];
      this._actionsCount = 0;
    }
  }
});
