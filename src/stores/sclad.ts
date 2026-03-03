import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import {
  ModelRevision,
  IResponseRowsPagination,
  GetRemainsDtoZodType,
  EntityTypes,
  DtoNeedsByParentZodType,
  GetRevisionHistoryDtoZodType,
  ModelRemain
} from '@pksep/zod-shared';

export const useScladStore = defineStore('sclad', {
  state: () => ({
    _remains: [],
    _remainsCount: 0,
    _revision: [],
    _revisionCount: 0
  }),
  getters: {
    getRevisions: state => state._revision,
    getRevisionCount: state => state._revisionCount,
    getRemains: state => state._remains,
    getRemainsCount: state => state._remainsCount
  },
  actions: {
    async fetchComplitAssembly(data) {
      const res = await Req(`api/sclad/complitass/${data.id}/${data.type_izd}`);

      return res;
    },
    async fetchRemains(entityType: EntityTypes) {
      const result = await Reqi(`api/sclad/remains/${entityType}`);
      if (!result) return false;

      const productStore = useProductStore();
      const cbedStore = useCbedStore();
      const materialStore = useMaterialStore();
      const detalStore = useDetalStore();

      if (entityType === EntityTypes.detal) detalStore.setDetalMutation(result);
      else if (entityType === EntityTypes.product)
        productStore.addAllProduct(result);
      else if (entityType === EntityTypes.cbed) cbedStore.addAllCbed(result);
      else if (entityType === EntityTypes.material)
        materialStore.pushAllMaterials(result);

      return result;
    },
    async fetchRemainsPagination(
      dto: GetRemainsDtoZodType
    ): Promise<IResponseRowsPagination<ModelRemain> | null> {
      const result = await Reqi(`api/sclad/remains`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dto)
      });

      if (!result) return null;
      if (dto.page === 0) {
        this.setRemaimsPagination(result);
      } else {
        this.addRemaimsPagination(result);
      }
      return result;
    },
    async putRemains(
      data: GetRemainsDtoZodType
    ): Promise<IResponseRowsPagination<ModelRevision> | false> {
      const res = await Req(`api/sclad/remains`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      this.setRevision(res);
      return res;
    },
    async fetchHistoryRevision(
      data: GetRevisionHistoryDtoZodType
    ): Promise<IResponseRowsPagination<ModelRevision> | false> {
      const res = await Req(`api/sclad/revision/`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return false;

      if (data.page === 0) {
        this.setRevisionHistory(res);
      } else {
        this.addRevisionHistory(res);
      }
      return res;
    },
    /**
     * Потребность по родителям
     * @param {*} {
     *    type: string; cbed | detal
     *    id: number;
     * }
     * @returns
     */
    async fetchNeedsByParents({ type, id }) {
      const res = await Reqi(`api/sclad/needs_by_parents/${type}/${id}`);
      return res;
    },
    /**
     * Потребность по родителю
     * @param {*} data: {
     *    type: string; cbed | detal
     *    id: number;
     *    parent_id: number;
     *    parent_type: cbed | detal
     * }
     * @returns
     */
    async fetchNeedsByParent(data: DtoNeedsByParentZodType) {
      const res = await Reqi(`api/sclad/needs_by_parent/`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },

    clearRevision() {
      this._revisionCount = 0;
      this._revision = [];
    },
    clearRemains() {
      this._remains = [];
      this._remainsCount = 0;
    },
    addRemaimsPagination(res) {
      this._remains = this._remains.concat(res.rows);
      this._remainsCount = res.rows.length ? res.count : 0;
    },
    setRemaimsPagination(res) {
      this._remains = res.rows;
      this._remainsCount = res.count;
    },
    addRevisionHistory(res) {
      this._revision = this._revision.concat(res.rows);
      this._revisionCount = res.rows.length ? res.count : 0;
    },
    setRevisionHistory(res) {
      this._revision = res.rows;
      this._revisionCount = res.count;
    },
    setRevision(new_revision) {
      this._revision = new_revision.rows;
      this._revisionCount = new_revision.count;
    }
  }
});
