import Req from '@/utils/req';
import { defineStore } from 'pinia';
import { debounce } from 'lodash';
import {
  AttachDocumentToEntityDtoType,
  CreateArrDocumentsDtoType,
  ModelDocuments,
  QueryPaginationDtoType,
  UnpinDocumentDtoType,
  UpdateDocumentDtoType
} from '@pksep/zod-shared';

let debouncedFetch = null;

export const useFilesStore = defineStore('files', {
  state: () => ({
    _filesByParams: [],
    _filesByParamCount: 0,
    _oneSelectedFile: null
  }),
  getters: {
    filesByParams: state => state._filesByParams,
    filesByParamsCount: state => state._filesByParamCount,
    getOneSelectedFile: state => state._oneSelectedFile
  },
  actions: {
    async _fetchFilesByParams(data: QueryPaginationDtoType): Promise<boolean> {
      const res = await Req(`api/documents/param`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return null;

      this.updateFilesByParam(res);
      return true;
    },

    fetchFilesByParams(data: QueryPaginationDtoType, deleteOlds = false) {
      if (!debouncedFetch) {
        debouncedFetch = debounce(this._fetchFilesByParams, 300);
      }
      return debouncedFetch(data, deleteOlds);
    },

    async checkNameUniq(name: string): Promise<number | boolean> {
      const res = await Req(`api/documents/name/check`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: name.trim() })
      });
      if (!res && !Number.isInteger(res)) return null;

      return res;
    },

    async pushDocuments(
      data: CreateArrDocumentsDtoType
    ): Promise<ModelDocuments[]> {
      const res = await Req(`api/documents/add`, {
        method: 'post',
        body: data as any
      });

      if (!res || res?.statusCode === 400) return null;

      return res;
    },

    async pushAvatar(data: FormData): Promise<{ id: string } | null> {
      const res = await Req(`api/s3/upload`, {
        method: 'post',
        body: data as any
      });

      if (!res) return null;
      return res;
    },

    async bannedFiles(data: { id: number; unpin?: boolean }) {
      const unpin = Boolean(data.unpin);
      const res = await Req(`api/documents/${data.id}/${unpin}`, {
        method: 'delete'
      });

      if (!res) return null;

      this.removeFileById(data.id);
      if (res.ban) {
        return { type: 's', message: 'Файл отправлен в архив' };
      }
      return { type: 's', message: 'Файл возвращен из архива' };
    },

    async fetchFileById(id: number, light = false): Promise<ModelDocuments> {
      const res = await Req(`api/documents/${id}/${light}`);

      if (!res) return null;

      this.setOneSelectedFile(res);
      return res;
    },

    async updateDataFile(data: UpdateDocumentDtoType): Promise<ModelDocuments> {
      const res = await Req(`api/documents/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return null;

      const index = this._filesByParams.findIndex(file => file.id === res.id);
      if (index !== -1) {
        this._filesByParams[index] = res;
      }
      return res;
    },

    /**
     * Прикрепляет файл к сущности по id сущности и id файла(-ов)
     * @param data
     */
    async attachFileByIdToEntity(
      data: AttachDocumentToEntityDtoType
    ): Promise<ModelDocuments[] | null> {
      const res = await Req(`api/documents/attach-to-entity/`, {
        headers: {
          'Content-Type': 'application/json'
        },
        method: 'PUT',
        body: JSON.stringify(data)
      });

      if (!res) return null;

      return res;
    },

    /**
     * Открепляет файл от сущности по id сущности и id файла(-ов)
     * @param data
     */
    async unpinFile(
      data: UnpinDocumentDtoType
    ): Promise<ModelDocuments[] | null> {
      const res = await Req(`api/documents/unpin-documents`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return null;

      return res;
    },

    clearAllFiles() {
      this._filesByParams = [];
    },

    updateFilesByParam(files) {
      this._filesByParams = this._filesByParams.concat(files.rows);
      this._filesByParamCount = files.count;
    },
    addFileByParam(files) {
      this._filesByParams = [...files, ...this._filesByParams];
    },
    removeFileById(id) {
      this._filesByParams = this._filesByParams.filter(file => file.id !== id);
      this._filesByParamCount = this._filesByParams.length;
    },
    setOneSelectedFile(file) {
      this._oneSelectedFile = file;
    },
    banOneSelectedFileById(id) {
      this._filesByParams = this._filesByParams.map(file =>
        file.id === id ? { ...file, ban: true } : file
      );
    }
  }
});
