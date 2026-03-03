import { defineStore } from 'pinia';
import Req, { IReqOptions, Reqi } from '@/utils/req';
import {
  CreateMaterialDtoZodType,
  CreateSubtypeMaterialDtoZodType,
  GetMaterialIncludeDtoZodType,
  GetMaterialsPaginateDtoZodType,
  GetMaterialsProviderPaginateDtoZodType,
  IGetArchiveEntities,
  IPaginationReturnData,
  ModelMaterial,
  ModelSubtypeMaterial,
  ModelTypeMaterial,
  UpCreateTypeMaterialDtoZodType
} from '@pksep/zod-shared';

export const useMaterialStore = defineStore('material', {
  state: () => ({
    _setOneTypeM: {},
    _materialTypes: [], // тип
    _instansTypeMaterial: [],
    _subtypeMaterials: [], // под тип
    _instansSubtypeMaterial: [],

    _materialTypesProvider: [], // тип
    _subtypeMaterialsProvider: [], // под тип
    _materialsProvider: [], // материалы
    _materialsProviderCount: 0,
    _subtypeMaterialsProviderCount: 0,
    _materialProviderTypesCount: 0,

    _tmp_attention: [],

    _materials: [], // материалы
    _materialsCount: 0,
    _subtypeMaterialsCount: 0,
    _materialTypesCount: 0,
    _oneMaterial: null,
    _linkId: 0,

    _stateMaterialTime: [],
    _stateSubtypeMaterialTime: [],

    _searchTypeMaterial: [],
    _searchSubtypeMaterials: [],
    _searchMaterial: [],

    _date_is: '<'
  }),
  getters: {
    allTypeMaterialsProvider: state => state._materialTypesProvider,
    allSubTypeMaterialProvider: state => state._subtypeMaterialsProvider,
    getAllMaterialsProvider: state => state._materialsProvider,
    getMaterialProviderCount: state => state._materialsProviderCount,
    getMaterialTypesProviderCount: state => state._materialProviderTypesCount,
    getSubtypeMaterialsProviderCount: state =>
      state._subtypeMaterialsProviderCount,
    allTypeMaterials: state => state._materialTypes,
    allSubTypeMaterial: state => state._subtypeMaterials,
    getAllMaterials: state => state._materials,
    getMaterialCount: state => state._materialsCount,
    getMaterialTypesCount: state => state._materialTypesCount,
    getSubtypeMaterialsCount: state => state._subtypeMaterialsCount,
    getOneMaterial: state => state._oneMaterial,
    getLinkId: state => state._linkId
  },
  actions: {
    async checkNameUniq(name: string): Promise<number> {
      const res = await Req(`api/material/name/check`, {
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
    async getAllTypeMaterial(): Promise<ModelTypeMaterial> {
      const res = await Req(`api/material/type-material`);
      if (!res) return null;

      await this.getTypeMaterial(res);
      return res;
    },
    async checkNameExisting(data): Promise<number> {
      const res = await Req(`api/material/name/unique`, {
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
    /**
     * Функция получает с бекенда список типов материалов по фильтрам.
     * @param {*} data = {
     * page: Number,
     * instans: Number,
     * searchString: String,
     * subtypeMaterialId: Number,
     * typeMaterialId: Number,
     * filterByAttention: Boolean,
     * filterByTime: Boolean
     * }
     * @returns {count: Number, rows: Array}
     */
    async fetchAllTypeMaterialPagination(
      data: Omit<
        GetMaterialsPaginateDtoZodType,
        | 'filterByTime'
        | 'filterByAttention'
        | 'typeMaterialId'
        | 'subtypeMaterialId'
        | 'searchString'
      > & {
        subTypeId?: number;
        typeId?: number;
        searchString?: string | null | undefined;
        subtypeMaterialId?: number | null | undefined;
        typeMaterialId?: number | null | undefined;
        filterByAttention?: boolean | undefined;
        filterByTime?: boolean | undefined;
      }
    ): Promise<IPaginationReturnData<ModelTypeMaterial>> {
      data.subtypeMaterialId = data.subTypeId;
      data.typeMaterialId = data.typeId;
      delete data.subTypeId;
      delete data.typeId;
      const res = await Req(`api/material/pagination/type-material`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      if (data.page === 0) {
        await this.setAllMaterialsTypePagination(res);
      } else {
        await this.pushAllMaterialsTypePagination(res);
      }
      return res;
    },
    async getOneTypeMaterial(_id: number): Promise<ModelTypeMaterial> {
      const res = await Req(`api/material/materials/one/${_id}`);
      if (!res) return null;

      return res;
    },
    async getAllSubtypeMaterial(
      instans = 'all'
    ): Promise<ModelSubtypeMaterial> {
      const res = await Req(`api/material/subtype-material/${instans}`);
      if (!res) return null;

      await this.filterMaterialBySubtype(res);
      return res;
    },
    /**
     * Функция получает с бекенда список подтипов материалов по фильтрам.
     * @param {*} data = {
     * page: Number,
     * instans: Number,
     * searchString: String,
     * subtypeMaterialId: Number,
     * typeMaterialId: Number,
     * filterByAttention: Boolean,
     * filterByTime: Boolean
     * }
     * @returns {count: Number, rows: Array}
     */
    async fetchAllSubtypeMaterialPagination(
      data: Omit<
        GetMaterialsPaginateDtoZodType,
        | 'filterByTime'
        | 'filterByAttention'
        | 'typeMaterialId'
        | 'subtypeMaterialId'
        | 'searchString'
      > & {
        subTypeId?: number;
        typeId?: number;
        searchString?: string | null | undefined;
        subtypeMaterialId?: number | null | undefined;
        typeMaterialId?: number | null | undefined;
        filterByAttention?: boolean | undefined;
        filterByTime?: boolean | undefined;
      }
    ): Promise<IPaginationReturnData<ModelSubtypeMaterial>> {
      data.subtypeMaterialId = data.subTypeId;
      data.typeMaterialId = data.typeId;
      delete data.subTypeId;
      delete data.typeId;
      const res = await Req(`api/material/pagination/subtype-materials`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      if (data.page === 0) {
        await this.setAllMaterialsSubtypePagination(res);
      } else {
        await this.pushAllMaterialsSubtypePagination(res);
      }
      return res;
    },
    async createMaterialType(
      materialTypes: UpCreateTypeMaterialDtoZodType
    ): Promise<void> {
      const res = await Req(`api/material/type-material`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(materialTypes)
      });

      if (!res) return null;

      this.addTypeMaterial(res);
    },
    async createSubType(
      subtype: CreateSubtypeMaterialDtoZodType
    ): Promise<void> {
      const res = await Req(`api/material/subtype`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...subtype
        })
      });

      if (!res) return null;

      this.pushNewSubtype(res);
    },
    async removeMaterialType(id: number): Promise<void> {
      const res = await Req(`api/material/type-material/${id}`, {
        method: 'delete'
      });
      if (!res) return null;

      this.deleteMaterialType(id);
    },
    async updateTypeMaterial(
      typeMaterial: UpCreateTypeMaterialDtoZodType
    ): Promise<void> {
      const res = await Req(`api/material/type-material/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...typeMaterial
        })
      });
      if (!res) return null;

      this.pushNewMaterialType(res);
    },
    async updateSubtypeMaterial(
      materialSubtype: CreateSubtypeMaterialDtoZodType & { parentId: number }
    ) {
      const res = await Req(`api/material/subtype/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...materialSubtype
        })
      });

      if (!res) return null;

      this.pushNewSubtypeMaterial({
        result: res,
        subtypeMatId: materialSubtype.parentId
      });
    },
    async deleteSubtype(id: number): Promise<void> {
      const res = await Req(`api/material/subtype/${id}`, {
        method: 'delete'
      });

      if (!res) return null;

      this.deleteSubtypeMaterial(id);
    },
    async getOneSubType(id: number): Promise<ModelSubtypeMaterial> {
      const result = await Reqi(`api/material/typematerialid/${id}`);
      if (!result) return null;

      this.setOneTypeMaterialMytation(result);
      this.addOneSubtypeMaterialType(result);
      return result;
    },
    async createNewMaterial(
      data: CreateMaterialDtoZodType
    ): Promise<ModelMaterial> {
      const res = await Req(`api/material/material/`, {
        method: 'post',
        body: data
      });
      if (!res) return null;

      return await res;
    },
    async bannedMaterial(id: number): Promise<boolean> {
      const res = await Req(`api/material/ban/${id}`, {
        method: 'delete'
      });
      if (!res) return null;

      this.filterBannedMaterial(id);
      this.getAllTypeMaterial();
      return true;
    },
    /**
     *
     * @param {id: Number, light: true || false} data
     * @returns
     */
    async fetchGetOneMaterial(
      data: {
        id: number;
        light: boolean;
      },
      options?: IReqOptions
    ): Promise<ModelMaterial> {
      const result = await Reqi(
        `api/material/material/get/${data.id}/${data.light}`,

        {
          signal: options?.signal
        }
      );
      if (!result) return null;

      this.addOneMaterial(result);
      return result;
    },

    /**
     * Функция получает с бекенда список материалов по фильтрам.
     * @param {*} data = {
     * page: Number,
     * instans: Number,
     * searchString: String,
     * subtypeMaterialId: Number,
     * typeMaterialId: Number,
     * filterByAttention: Boolean,
     * filterByTime: Boolean
     * }
     * @returns {count: Number, rows: Array}
     */
    async fetchGetAllMaterialsPagination(
      data: Omit<
        GetMaterialsPaginateDtoZodType,
        | 'filterByTime'
        | 'filterByAttention'
        | 'typeMaterialId'
        | 'subtypeMaterialId'
        | 'searchString'
      > & {
        subTypeId?: number;
        typeId?: number;
        searchString?: string | null | undefined;
        subtypeMaterialId?: number | null | undefined;
        typeMaterialId?: number | null | undefined;
        filterByAttention?: boolean | undefined;
        filterByTime?: boolean | undefined;
      }
    ): Promise<IPaginationReturnData<ModelMaterial>> {
      data.subtypeMaterialId = data.subTypeId;
      data.typeMaterialId = data.typeId;
      delete data.subTypeId;
      delete data.typeId;
      const res = await Req(`api/material/material/pagination`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (!res) return null;

      if (data.page === 0) {
        this.setAllMaterialsPagination(res);
        this.addOneMaterial(null);
      } else {
        this.pushAllMaterialsPagination(res);
      }
      return res;
    },

    async fetchGetAllMaterialsProviderPagination(
      data: GetMaterialsProviderPaginateDtoZodType
    ): Promise<IPaginationReturnData<ModelMaterial>> {
      const res = await Req(`api/material/pagination/materials-provider`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!res) return null;

      if (data?.providerId) {
        this.pushAllMaterialsProvidersPagination(res);
      } else {
        this.pushAllMaterialsPagination(res);
      }
    },

    async fetchGetAllMaterialsTypeProviderPagination(
      data: GetMaterialsProviderPaginateDtoZodType
    ): Promise<IPaginationReturnData<ModelTypeMaterial>> {
      const res = await Req(`api/material/pagination/typematerials-provider`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!res) return null;

      if (data?.providerId) {
        this.pushAllMaterialsTypeProviderPagination(res);
      } else {
        this.pushAllMaterialsTypePagination(res);
      }
    },
    async fetchGetAllMaterialsSubtypeProviderPagination(
      data: GetMaterialsProviderPaginateDtoZodType
    ): Promise<IPaginationReturnData<ModelSubtypeMaterial>> {
      const res = await Req(
        `api/material/pagination/subtypematerials-provider`,
        {
          method: 'POST',
          body: JSON.stringify(data),
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          }
        }
      );
      if (!res) return null;

      if (data?.providerId) {
        this.pushAllMaterialsSubtypeProviderPagination(res);
      } else {
        this.pushAllMaterialsSubtypePagination(res);
      }
    },

    async fetchGetArchiveMaterials(
      data: IGetArchiveEntities
    ): Promise<ModelMaterial[]> {
      const res = await Req(`api/material/material/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      this.pushAllMaterials(res);
      return res;
    },
    async fetchMaterialsNoLight() {
      this.pushAllMaterials([]);
      return [];
    },

    /**
     *
     * @param {*} data {
     *  id: Number
     *  includes: Array<['documents', 'cbed']>
     * }
     * @returns {
     *  Array<['...']>,
     *  id: Number,
     * }
     */
    async getIncludeForMaterial(
      data: GetMaterialIncludeDtoZodType
    ): Promise<ModelMaterial> {
      return await Reqi(`api/material/material/include`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
    },
    clearSubtypeMaterial() {
      this._subtypeMaterials = [];
    },
    clearMaterial() {
      this._materials = [];
    },
    clearTypeMaterial() {
      this._materialTypes = [];
    },
    clearSubtypeMaterialProvider() {
      this._subtypeMaterialsProvider = [];
    },
    clearMaterialProvider() {
      this._materialsProvider = [];
    },
    clearTypeMaterialProvider() {
      this._materialTypesProvider = [];
    },
    sortAllForeficitMaterial(result) {
      for (const item of this._subtypeMaterials) {
        const materials = [];
        for (const inx in item.materials) {
          for (const mat of result) {
            if (mat.id == item.materials[inx].id) materials.push(mat);
          }
        }
        item.materials = materials;
      }

      for (const item of this._materialTypes) {
        const materials = [];
        for (const item2 of item.materials) {
          for (const mat of result) {
            if (mat.id == item2.id) materials.push(mat);
          }
        }
        item.materials = materials;

        for (const inx in item.subtypeMaterials) {
          for (const pt of this._subtypeMaterials) {
            if (pt.id == item.subtypeMaterials[inx].id)
              item.subtypeMaterials[inx] = pt;
          }
        }
      }

      this._materials = result;
    },
    getInstansMaterial(instans) {
      this._searchMaterial = [];
      this._searchSubtypeMaterials = [];
      this._searchTypeMaterial = [];

      this._materials = [];
      if (instans == 0) {
        this._materialTypes = this._instansTypeMaterial;
        this._subtypeMaterials = this._instansSubtypeMaterial;
        this._materialTypes.forEach(el => {
          el.materials.forEach(e => {
            this._materials.push(e);
          });
        });
        this._linkId = 0;
        return 0;
      }
      if (this._instansTypeMaterial.length == 0)
        this._instansTypeMaterial = this._materialTypes;
      if (this._instansSubtypeMaterial.length == 0)
        this._instansSubtypeMaterial = this._subtypeMaterials;

      this._linkId = instans;
      this._materialTypes = this._instansTypeMaterial.filter(
        mat => mat.instance_type == instans
      );
      this._subtypeMaterials = this._instansSubtypeMaterial.filter(
        mat => mat.instance_type == instans
      );
      this._materialTypes.forEach(el => {
        el.materials.forEach(e => {
          this._materials.push(e);
        });
      });
    },
    addTypeMaterial(newMaterialType) {
      this._materialTypes.push(newMaterialType);
    },
    getTypeMaterial(materisls) {
      this._materialTypes = materisls;
    },

    pushAllMaterialsSubtypeProviderPagination(data) {
      this._subtypeMaterialsProvider = this._subtypeMaterialsProvider.concat(
        data.rows
      );
      this._subtypeMaterialsProviderCount = data.rows.length ? data.count : 0;
    },
    pushAllMaterialsTypeProviderPagination(data) {
      this._materialTypesProvider = this._materialTypesProvider.concat(
        data.rows
      );
      this._materialProviderTypesCount = data.rows.length ? data.count : 0;
    },
    pushAllMaterialsProvidersPagination(data) {
      this._materialsProvider = this._materialsProvider.concat(data.rows);
      this._materialsProviderCount = data.rows.length ? data.count : 0;
    },

    pushAllMaterialsSubtypePagination(data) {
      this._subtypeMaterials = this._subtypeMaterials.concat(data.rows);
    },
    pushAllMaterialsTypePagination(data) {
      this._materialTypes = this._materialTypes.concat(data.rows);
    },
    pushAllMaterialsPagination(data) {
      this._materials = this._materials.concat(data.rows);
      this._materialsCount = data.count;
    },

    setAllMaterialsSubtypePagination(data) {
      this._subtypeMaterials = data.rows;
      this._subtypeMaterialsCount =
        data.count === 0 ? data.rows.length : data.count;
    },
    setAllMaterialsTypePagination(data) {
      this._materialTypes = data.rows;
      this._materialTypesCount = data.count;
    },
    setAllMaterialsPagination(data) {
      this._materials = data.rows;
      this._materialsCount = data.count;
    },

    pushNewMaterialType(newMaterialType) {
      this._materialTypes = this._materialTypes.filter(
        mat => mat.id != newMaterialType.id
      );
      this._materialTypes.push(newMaterialType);
    },
    filterMaterialBySubtype(subtypeMaterials) {
      this._subtypeMaterials = subtypeMaterials;
    },

    deleteMaterialType(id) {
      this._materialTypes = this._materialTypes.filter(typ => typ.id != id);
    },
    deleteSubtypeMaterial(id) {
      this._subtypeMaterials = this._subtypeMaterials.filter(
        typ => typ.id != id
      );
    },
    pushNewSubtypeMaterial(data) {
      this._subtypeMaterials = this._subtypeMaterials.filter(
        typ => typ.id != data.result.id
      );
      this._subtypeMaterials.push(data.result);
      this._materialTypes.forEach(res => {
        if (data.subtypeMatId == res.id) {
          res.subtypeMaterials = res.subtypeMaterials.filter(
            subtypeMaterial => subtypeMaterial.id != data.result.id
          );
          res.subtypeMaterials.push(data.result);
        }
      });
    },
    pushNewSubtype(data) {
      this._subtypeMaterials.push(data);
    },
    addOneSubtypeMaterialType(typMaterial) {
      this._materials = typMaterial.materials.filter(mat => !mat.ban);
      if (!typMaterial.materials || !this._setOneTypeM?.materials) return false;

      try {
        const new_arr = [];

        for (const item of this._setOneTypeM.materials) {
          let check = false;
          for (const item_two of typMaterial.materials) {
            if (item_two.id == item.id) check = true;
          }
          if (check && !item.ban) {
            new_arr.push(item);
            check = false;
          }
        }
        return (this._materials = new_arr);
      } catch (err) {
        console.error(err);
      }
    },
    addOneMaterial(material) {
      this._oneMaterial = material;
    },
    filterBannedMaterial(id) {
      this._materials = this._materials.filter(material => material.id != id);
    },

    filterByNameMaterial(mat) {
      this._materials = mat.materials;
    },

    filterByNameMaterialById({ materials }) {
      if (!materials && !materials?.length) return [];
      if (!this._searchMaterial.length) this._searchMaterial = this._materials;
      const new_arr = this._searchMaterial.map(e => {
        for (const podm of materials) {
          if (podm.id == e.id) return e;
        }
      });
      this._materials = new_arr.filter(e => e);
    },
    pushAllMaterials(data) {
      this._materials = data;
    },
    searchMaterialMutation(tm) {
      if (!this._searchMaterial.length) this._searchMaterial = this._materials;

      this._materials = this._searchMaterial;
      if (!tm) return;
      this._materials = this._materials.filter(
        t => t.name?.toLowerCase().indexOf(tm.toLowerCase(), 0) != -1
      );
    },
    clearCascheMaterial() {
      this._materialTypes = [];
      this._instansTypeMaterial = [];
      this._subtypeMaterials = [];
      this._instansSubtypeMaterial = [];
      this._materials = [];
      this._stateMaterialTime = [];
      this._oneMaterial = null;
    },
    /**
     *
     * @param {{status: 'order', val}} params
     */
    filterMaterialStatus(params) {
      if (this._stateMaterialTime.length == 0)
        this._stateMaterialTime = this._materials;

      this._materials = this._stateMaterialTime;
      if (params.status == 'all') return null;

      if (params.val == 'yes')
        this._materials = this._stateMaterialTime.filter(
          m => m.delivery_ordered > 0
        );
      if (params.val == 'no')
        this._materials = this._stateMaterialTime.filter(
          m => m.delivery_ordered <= 0
        );

      if (params.val == 'def') {
        this._materials = this._stateMaterialTime.filter(
          m => m.quantity - m.min_remaining + m.shipments_kolvo < 0
        );
        this._materials.sort(
          (a, b) =>
            a.quantity -
            (a.min_remaining + a.shipments_kolvo) -
            (b.quantity - (b.min_remaining + b.shipments_kolvo))
        );
      }
      if (params.val == 'ship') {
        this._materials = this._stateMaterialTime.filter(
          m => m.shipments_kolvo > 0
        );
        this._materials.sort((a, b) => b.shipments_kolvo - a.shipments_kolvo);
      }

      if (params.val == 'all_def') {
        this._materials = this._stateMaterialTime.filter(
          m => m.quantity - m.min_remaining + m.shipments_kolvo < 0
        );

        this._materials = this._stateMaterialTime.filter(
          m => m.shipments_kolvo > 0
        );
        this._materials.sort((a, b) => b.shipments_kolvo - a.shipments_kolvo);
      }
    },
    setOneTypeMaterialMytation(materialTypes) {
      this._setOneTypeM = materialTypes;
    },

    unsetSortMaterial() {
      if (this._stateMaterialTime.length)
        this._materials = this._stateMaterialTime;
      this._stateMaterialTime = [];
    },
    filterMaterialBySpetification(materialArr) {
      const filtersMaterials = [];
      for (const item of this._materials) {
        for (const id of materialArr) {
          if (item.id == id) filtersMaterials.push(item);
        }
      }

      this._materials = filtersMaterials;
    }
  }
});
