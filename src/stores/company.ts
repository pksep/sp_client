import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';
import {
  IPaginationReturnData,
  CompaniesPaginationDtoZodType,
  CreateCompanyDtoZodType,
  ModelCompany,
  UpdateCompanyDtoZodType
} from '@pksep/zod-shared';

export const useCompanyStore = defineStore('company', {
  state: () => ({
    _companies: [] as ModelCompany[],
    _companiesCount: 0,
    _oneCompany: null as ModelCompany | null
  }),
  getters: {
    allCompanies: (state): ModelCompany[] => state._companies,
    allCompaniesCount: (state): number => state._companiesCount,
    getOneCompany: (state): ModelCompany => state._oneCompany
  },
  actions: {
    async fetchAllCompaniesPagination(
      data: Partial<CompaniesPaginationDtoZodType>
    ) {
      const res = await Req(`api/companies/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data,
          searchString: data?.searchString ? data?.searchString.trim() : ''
        })
      });
      if (!res) return null;

      if (!data.page) {
        this.clearCompanyPagination();
      }

      this.addCompanyPagination(res);

      return true;
    },
    async fetchOneCompany(id: number): Promise<boolean> {
      const res = await Reqi(`api/companies/${id}`);
      if (!res) return false;

      this._oneCompany = res;
      return true;
    },
    async fetchIncludesCompany(
      id: number,
      includes: string[]
    ): Promise<boolean> {
      const res = await Req(`api/companies/include`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id,
          includes
        })
      });
      if (!res) return false;

      this._oneCompany = {
        ...this._oneCompany,
        ...res
      };

      return true;
    },
    async addCompany(company: CreateCompanyDtoZodType): Promise<boolean> {
      const res = await Req(`api/companies`, {
        method: 'post',
        body: JSON.stringify(company),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!res) {
        showMessage('', 'Произошла ошибка при создании компания', 'e');
        return false;
      }

      showMessage('Успешно', 'Компания успешно создан', 's');

      this._companies.push(res);

      return true;
    },
    async updateCompany(company: UpdateCompanyDtoZodType): Promise<boolean> {
      const res = await Req(`api/companies`, {
        method: 'put',
        body: JSON.stringify(company),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!res) {
        showMessage('', 'Произошла ошибка при обновлении компания', 'e');
        return false;
      }

      showMessage('Успешно', 'Компания успешно обновлён', 's');

      this._companies = this._companies.map(c => (c.id === res?.id ? res : c));
      this._oneCompany = null;

      return true;
    },
    async deleteCompanyById(id: number): Promise<boolean> {
      const res = await Req(`api/companies/${id}`, {
        method: 'delete'
      });
      if (!res) {
        showMessage('', 'Произошла ошибка при удалении компания', 'e');
        return false;
      }

      showMessage('Успешно', 'Компания успешно удалён', 's');

      this._companies = this._companies.filter(c => c.id !== id);
      this._oneCompany = null;
      return true;
    },
    async bulkDeleteCompaniesById(ids: number[]): Promise<boolean> {
      const res = await Req(`api/companies/bulk/${ids.toString()}`, {
        method: 'delete'
      });
      if (!res) {
        showMessage('', 'Произошла ошибка при удалении компания', 'e');
        return false;
      }

      showMessage('Успешно', 'Компании успешно удалены', 's');

      this._companies = this._companies.filter(c => !ids.includes(c.id));
      this._oneCompany = null;
      return true;
    },

    addCompanyPagination(result: IPaginationReturnData<ModelCompany>) {
      this._companies = this._companies.concat(result.rows);
      this._companiesCount = result.rows.length ? result.count : 0;
    },
    clearCompanyPagination() {
      this._companies = [];
      this._companiesCount = 0;
    }
  }
});
