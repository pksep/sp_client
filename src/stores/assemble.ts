import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';

import {
  ActionEntityTypes,
  AssembleKitPaginateDtoZodType,
  AssemblyPaginateDtoZodType,
  assemblyWaybillType,
  CreateAssembleKitDtoType,
  GetAssembleByOperationPaginationDtoZodType,
  GetAssembleComingDtoZodType,
  GetAssemblePaginationDtoZodType,
  GetAssembleScladPaginationDtoZodType,
  GetDeepDeficitObjectDtoZodType,
  IDeepDeficitResponce,
  IPaginationReturnData,
  IzdType,
  ModelAssemble,
  ModelAssembleKit,
  ModelComment,
  precentWorksAsOperation,
  returnKolvoCreateWorking,
  sortProductionItems,
  UpdateAssembleKitDtoZodType
} from '@pksep/zod-shared';

export const useAssembleStore = defineStore('assemble', {
  state: () => ({
    _assembles: [],
    _filterAssembl: [],
    _filterAssReadiness: [],
    _assembleCount: 0,
    _complectIds: []
  }),
  getters: {
    getAssembles: state => state._assembles,
    getAssemblesCount: state => state._assembleCount,
    getComplectIds: state => state._complectIds
  },
  actions: {
    async fetchAssembleByIdLight(id: number): Promise<ModelAssemble | boolean> {
      const res = await Req(`api/assemble/light/${id}`);

      return res;
    },
    async fethcGetDeepDeficit(
      data: GetDeepDeficitObjectDtoZodType
    ): Promise<IDeepDeficitResponce> {
      const res = await Req(`api/assemble/deficit/deep`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });

      if (!res) return null;

      return res;
    },
    async getAssembleKitById(id: number): Promise<ModelAssembleKit> {
      const res = await Req(`api/assemble/complectkit/${id}`);

      if (!res) return null;

      return res;
    },
    async fetchAssembleComing(
      data: GetAssembleComingDtoZodType
    ): Promise<IPaginationReturnData<ModelAssemble>> {
      const res = await Req(`api/assemble/coming/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });
      if (!res) return null;

      this.allAssemblePagination(res);

      this._assembles = sortProductionItems<ModelAssemble>({
        itemToSort: this._assembles,
        shipmentPath: [['shipment']],
        entityPath: []
      });
    },

    async fetchAssemblePagination(
      data: GetAssemblePaginationDtoZodType
    ): Promise<boolean | void> {
      const res = await Req(`api/assemble/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });
      if (!res) return null;

      if (data.page === 0) {
        this.setAssemblePagination(res);
      } else {
        this.allAssemblePagination(res);
      }

      return res;
    },

    async fetchAssembleScladPagination(
      data: GetAssembleScladPaginationDtoZodType
    ): Promise<boolean | void> {
      const res = await Req(`api/assemble/sclad/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });
      if (!res) return null;

      const result: Promise<IPaginationReturnData<ModelAssemble>> = res;

      if (data.page === 0) {
        this.setAssemblePagination(result);
      } else {
        this.allAssemblePagination(result);
      }

      this._assembles = sortProductionItems<ModelAssemble>({
        itemToSort: this._assembles,
        shipmentPath: [['shipment']],
        entityPath: [['cbed'], ['product']]
      });
    },
    async fetchAssemblePlan(
      data: AssemblyPaginateDtoZodType
    ): Promise<void | boolean> {
      const res = await Req(`api/assemble/asstoplan`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });

      if (!res) return null;

      const result: Promise<IPaginationReturnData<ModelAssemble>> = res;

      this.allAssemble(result);
    },

    /**
     * Получаем сборку по ID
     * @param {*} id
     * @returns
     */
    async fetchAssembleById(id: number): Promise<ModelAssemble> {
      const result = await Reqi(`api/assemble/${id}`);
      return result;
    },
    async fetchAssemblyDelete(id: number): Promise<ModelAssemble> {
      const res = await Req(`api/assemble/${id}`, {
        method: 'delete'
      });
      if (!res) return null;

      this.deleteAssemble(id);
      return res;
    },
    async fetchCombackAssemble(id: number): Promise<number> {
      const res = await Req(`api/assemble/comback/${id}`, {
        method: 'put'
      });
      if (!res) return null;

      this.deleteAssemble(id);
      return res;
    },

    async fetchAllAssembleTypeOperationPagination(
      data: GetAssembleByOperationPaginationDtoZodType
    ): Promise<IPaginationReturnData<ModelAssemble>> {
      const result = await Reqi(`api/assemble/pagination/operation`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (result) this.allAssemblePagination(result);

      this._assembles = sortProductionItems<ModelAssemble>({
        itemToSort: this._assembles,
        shipmentPath: [['shipment']],
        entityPath: [['entity']]
      });

      return result;
    },
    async fetchAssembleWaybil(
      assembleId: number
    ): Promise<assemblyWaybillType> {
      const result = await Reqi(`api/assemble/waybill/${assembleId}`);
      if (!result) return null;
      return result as assemblyWaybillType;
    },
    async fetchCreateAssembleKit(
      data: CreateAssembleKitDtoType
    ): Promise<ModelAssembleKit | void> {
      const res = await Req(`api/assemble/complectkit/create`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ ...data })
      });

      if (!res?.data) return null;

      return res?.data;
    },
    /**
     * @param {*} data : {
     *  offset: number
     *  status: string
     *  searchStr: string | null
     *  sortKitCount: string,
     *  responsibleId: number,
     *  assemblyId: number
     *  isShowDeactivate:boolean
     * }
     * @returns
     */
    async fetchGetAssembleKit(
      data: AssembleKitPaginateDtoZodType
    ): Promise<void> {
      const res: IPaginationReturnData<ModelAssembleKit> = await Req(
        `api/assemble/complectkit/getall/`,
        {
          method: 'post',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        }
      );

      if (!res) return null;

      this.allAssemble(res);
    },
    async fetchСountDisactiveKits(type: IzdType | 'all'): Promise<number> {
      const res = await Req(`api/assemble/complectkit/disactive/count/${type}`);
      if (!res) return null;

      return res;
    },
    async fetchСountActiveKitsById(id: number, type: IzdType): Promise<number> {
      const res = await Req(
        `api/assemble/complectkit/active/count/${id}/${type}`
      );
      if (!res) return null;

      return res;
    },

    /**
     *
     * @param {*} data : {
     *  status: string
     *  dateRande: { start: date, end: date }
     *  searchStr: string | null
     *  sortKitCount: string
     *  responsible_user: number
     * }
     * @returns
     */

    /**
     * @todo удалить. нигде не используется
     * @date 17.05.2024
     */
    async countAssembleKit(
      data = {
        status: 'Собрано',
        dateRange: {
          start: new Date(),
          end: new Date()
        },
        searchStr: null,
        responsible_user: 0
      }
    ) {
      const res = await Req(`api/assemble/count_kit/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },
    /**
     * получает сборку с учетом фильтрации по родителю
     */
    async fetchAssemblyByParent(data: GetAssembleByRelativeDto) {
      const res = await Req(`api/assemble/relative`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      this.setFIlterAssembly();
      this.allAssemble(res);
      return res;
    },

    async fetchAssembleKitByAssId(
      assembly_id: number
    ): Promise<ModelAssembleKit[] | never> {
      const result = await Reqi(
        `api/assemble/complectkit/getbyassembly/${assembly_id}`
      );
      return result;
    },
    async fetchUpdateAssembleKitResponsible(data: {
      id: number;
      userId: number;
    }): Promise<void> {
      const res = await Req(
        `api/assemble/complectkit/update_responsible/${data.id}/${data.userId}`
      );
      if (!res) return null;

      this.kitUpdateResponsible(res);
    },

    async fetchUpdateAssembleKit(
      data: UpdateAssembleKitDtoZodType
    ): Promise<boolean> {
      const res = await Req(`api/assemble/complectkit/update`, {
        method: 'put',
        body: data
      });

      if (!res?.data) return null;

      this.kitUpdateResponsible(res.data);
      return true;
    },
    async fetchAsseblyByIzdId({ id, typeIzd }): Promise<ModelAssemble> {
      return await Reqi(`api/assemble/byizd/${id}/${typeIzd}`);
    },
    async fetchAsseblyByIzdIdLight({ id, typeIzd }): Promise<ModelAssemble> {
      return await Reqi(`api/assemble/byizd/light/${id}/${typeIzd}`);
    },
    async fetchAssemblyKitUncomplect({
      kitId,
      uncomplectQuntity
    }): Promise<boolean> {
      const res = await Req(
        `api/assemble/uncomplect/${kitId}/${uncomplectQuntity}`,
        {
          method: 'delete'
        }
      );
      if (!res) return null;

      this.changeAssemblyKit(res);
      return true;
    },
    async fetchAssemblyKitBan(kitId: number): Promise<boolean> {
      const res = await Req(`api/assemble/complect/ban/${kitId}`, {
        method: 'delete'
      });

      return Boolean(res);
    },

    /**
     * Получаем excel таблицу Сборки в blob
     * @returns
     */
    async fetchExportExcelAssembly(): Promise<Blob> {
      const res = await Req(`api/assemble/upload_to_excel`);
      if (!res) return null;
      const blob = await res.blob();

      return blob;
    },
    /**
     * @params izdId : number
     * @params izdType : 'cbed' | 'product'
     * @return {
     *  collected : number,
     *  submitted: number
     * }}
     */
    async countValueKitByObj({ izdId, izdType }): Promise<{
      collected: number;
      submitted: number;
    } | null> {
      const result = await Reqi(
        `api/assemble/count_value_by_obj/${izdId}/${izdType}`
      );

      return result;
    },
    async getKitsByParents(entityId: number, entityType: ActionEntityTypes) {
      const result = await Reqi(
        `api/assemble/kits-by-parents/${entityId}/${entityType}`
      );

      return result;
    },
    clearAssemble() {
      this._assembles = [];
      this._assembleCount = 0;
    },
    updateProcessAssemble(newAssemble: any): void {
      const assembly = this._assembles.find(
        entity => entity.id === newAssemble.id
      );
      if (!assembly) return;
      const kits = assembly?.assembly_kits?.slice(0);
      Object.assign(assembly, newAssemble);
      assembly.precentCreated = precentWorksAsOperation(newAssemble);

      assembly.assembly_kits = kits;

      if (assembly?.current) {
        const updatedOperations = newAssemble.tech_process.operations.find(
          operation => assembly.current.id === operation.id
        );

        assembly.current = {
          ...updatedOperations,
          createCount: returnKolvoCreateWorking(updatedOperations.marks, false)
        };
      }
    },
    updateOneAssembleMark(mark) {
      this._assembles = this._assembles.map(assemble => {
        if (assemble.id === mark.assemble_id) {
          let currentOperation = {
            ...assemble.current,
            marks: assemble.current.marks.map(currentMark => {
              return currentMark.id === mark.id ? mark : currentMark;
            })
          };

          currentOperation = {
            ...currentOperation,
            createCount: returnKolvoCreateWorking(currentOperation.marks, false)
          };

          return {
            ...assemble,
            current: currentOperation
          };
        } else {
          return assemble;
        }
      });
    },
    setAssemblePagination(res) {
      this._assembles = res.rows;
      this._assembleCount = res.rows.length ? res.count : 0;
      this._complectIds = res.complect || [];
    },
    allAssemblePagination(res) {
      this._assembles = this._assembles.concat(res.rows);
      this._assembleCount = res.rows.length ? Infinity : 0;
    },
    allAssemble(result, sortReadiness?: string) {
      const arr = [];
      this._assembleCount = result.rows.length
        ? result.count
        : this._assembles.length;

      for (const ass of result?.rows ? result.rows : result) {
        ass.tech_process = [];
        if ((ass.cbed && ass.cbed?.techProcesses) || []) {
          ass.tech_process = ass.cbed?.techProcesses || [];
        }
        /**
         * @TODO Удалить, и перенести подсчет на бэк в collected  и collected
         */
        if (sortReadiness === 'yes' && ass.collected < 0) continue;
        if (sortReadiness === 'no' && ass.collected > 0) continue;
        if (this._assembles.some(assemble => assemble.id === ass.id)) continue;
        arr.push(ass);
      }

      this._assembles = this._assembles.concat(arr);
    },
    deleteAssemble(id) {
      this._assembles = this._assembles.filter(ass => ass.id != id);
    },

    breackFIlterAssembl() {
      if (this._filterAssembl.length) this._assembles = this._filterAssembl;
    },

    kitUpdateResponsible(updKit) {
      for (const item of this._assembles) {
        if (item.id !== updKit?.assemble_id) continue;

        item.assembly_kits = item.assembly_kits.map(kit => {
          if (kit.id === updKit.id) return updKit;
          return kit;
        });
      }
    },
    changeAssemblyKit(kit) {
      if (kit.ban)
        this._assembles = this._assembles.filter(el => el?.kit?.id !== kit.id);
      else {
        for (const item of this._assembles) {
          if (item?.kit?.id === kit.id)
            item.kit.kolvo_collected = kit.kolvo_collected;
        }
      }
    },
    addMarksForAssembly(newMarks) {
      for (const item of this._assembles) {
        if (item.id === newMarks.assemble_id) {
          item.current.createCount += newMarks.kol;
          item.current.marks.push(newMarks);
        }
      }
    },
    updateAssembleComment(newComment: ModelComment, id: number) {
      for (const item of this._assembles) {
        if (item.id === id) {
          item.comment = newComment;
        }
      }
    }
  }
});
