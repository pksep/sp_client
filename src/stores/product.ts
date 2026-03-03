import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';
import { GetIncludeProductDto } from '@/stores/dto/product.dto';
import { myQuantityForDeficit } from '@/utils/deficits';
import {
  IzdType,
  IGetArchiveEntities,
  UpCreateProductDtoZodType,
  ProductRecursiveChildrenDtoZodType,
  ProductPaginationDtoZodType,
  GetOneProductDtoZodType,
  GetRemainsProductDtoZodType,
  RecursiveGraphParentType,
  IResponseRowsPagination,
  ModelProduct,
  IPaginationReturnData
} from '@pksep/zod-shared';
import { debounce } from 'lodash';
import serverApi from '@/utils/api/server-api';

const defaultState = {
  _product: [],
  _productCount: 0,
  _filterProduct: [],
  _select_product: null,
  _middleware_state: [],
  _productsWithOperationCount: 0,
  _tmpAttention: [],
  _tmpOperation: [],
  _tmpResponsible: []
};
let debouncedFetch = null;

export const useProductStore = defineStore('product', {
  state: () => ({
    ...defaultState
  }),
  getters: {
    productsWithOperations: state => state._productsWithOperationCount,
    allProduct: state => state._product,
    allProductsCount: state => state._productCount,
    getOneSelectProduct: state => state._select_product
  },
  actions: {
    async checkDesignationUniq(designation: string): Promise<number | boolean> {
      const res = await Req(`api/product/designation/check`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ designation: designation.trim() })
      });
      if (!res) return null;

      return res;
    },
    async createNewProduct(
      data: UpCreateProductDtoZodType
    ): Promise<ModelProduct> {
      const res = await Req(`api/product`, {
        method: 'post',
        body: data
      });

      if (!res?.data) return null;

      return res?.data;
    },
    /**
     *
     * @param {*} data
     * @example {includes: ['documents'], id}
     * @returns {documents: [], id}
     */
    async fetchIncludesProduct(
      data: GetIncludeProductDto
    ): Promise<ModelProduct> {
      const res = await Req(`api/product/getinclude/${data.id} `, {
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
    async getAllProduct(data?): Promise<ModelProduct[]> {
      const light = data?.light || false;
      const attributes = data?.attributes || '[]';

      const res = await Req(`api/product/all/${light}/${attributes}`);
      if (!res) return null;

      this.addAllProduct(res);
      return res;
    },

    async getAllProductArchive(
      data: IGetArchiveEntities
    ): Promise<ModelProduct[]> {
      const res = await Req(`api/product/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      this.addAllProduct(res);
      return res;
    },

    async getAllProductByIdLight(id: number): Promise<ModelProduct> {
      const res = await Req(`api/product/light/${id}`);
      if (!res) return null;

      return res;
    },
    async getProductRemains(
      data: GetRemainsProductDtoZodType
    ): Promise<IPaginationReturnData<ModelProduct>> {
      const res = await Req(`api/product/sclad/remains`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          page: data.page,
          searchString: data.searchString
        })
      });
      if (!res) return null;

      if (data.page === 0) {
        this.setProductsPagination(res);
      } else {
        this.addProductsPagination(res);
      }

      return res;
    },
    async getAllProductById(
      data: GetOneProductDtoZodType
    ): Promise<ModelProduct> {
      const res = await Reqi(`api/product/one`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: data.id,
          modelsInclude: JSON.stringify(data?.modelsInclude || [])
        })
      });
      if (!res) return null;

      return res;
    },
    /**
     *  Получаем тех процесс и отсортированные операции
     * @param {*} id
     * @returns { id: Number, techProcesses: { ..., operations: []} }
     */
    async getOneProductTechProcess(id: number) {
      const res = await Req(`api/product/tech_by_id_product/${id}`);

      return res;
    },

    async updateProduct(
      data: UpCreateProductDtoZodType
    ): Promise<ModelProduct> {
      const res = await Req(`api/product/update`, {
        method: 'post',
        body: data
      });

      if (!res) return null;

      const result = res?.data;

      this.updateProductMutation(result);

      return result;
    },
    async fetchDeleteProduct(id: number): Promise<ModelProduct> {
      const res = await Req(`api/product/${id}`, {
        method: 'DELETE'
      });
      if (!res) return null;

      showMessage('Успешно', 'Изделие успешно перенесено в архив', 's');

      this.deleteProductById(id);
      return res;
    },

    async fetchAllProductOperation(
      dto: ProductPaginationDtoZodType
    ): Promise<ModelProduct[]> {
      try {
        const res = await serverApi.post('/product/operation/include', dto, {
          parsed: true
        });

        this.setProductWithOperationCount(res?.length || 0);

        return res;
      } catch (error) {
        this.setProductWithOperationCount(0);
        console.error('Ошибка при получении данных', error);
        throw error;
      }
    },
    /**
     *
     * @param {*} data = {
     * 	product_id: number;
        is_appended_materials?: boolean;

        attributes?: string[];
        attributes_cbeds?: string[];
        attributes_detals?: string[];
        attributes_materials?: string[];

        includes?: any[];
        includes_cbeds?: any[];
        includes_detals?: any[];
        includes_materials?: any[];}
     * @returns
     */
    async getAllChildrensListProduct(
      data: ProductRecursiveChildrenDtoZodType
    ): Promise<RecursiveGraphParentType> {
      const res = await Reqi(`api/product/graph-childrens`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },

    async _getAllProductPagination(
      data: ProductPaginationDtoZodType,
      deleteOlds = false
    ): Promise<IPaginationReturnData<ModelProduct>> {
      const res = await Req(`api/product/pagination`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (deleteOlds || data.page === 0) {
        this.setProductsPagination(res);
      } else {
        this.addProductsPagination(res);
      }

      return res;
    },

    getAllProductPagination(data, deleteOlds = false) {
      if (!debouncedFetch) {
        debouncedFetch = debounce(this._getAllProductPagination, 300);
      }
      debouncedFetch(data, deleteOlds);
    },

    clearProduct() {
      this._productCount = 0;
      this._product = [];
    },
    addProductsPagination(res) {
      this._product = this._product.concat(res.rows);
      this._productCount = res.count;
    },
    setProductsPagination(res) {
      this._product = res.rows;
      this._productCount = res.count;
    },
    addAllProduct(products) {
      this._product = products;
    },
    setProductWithOperationCount(count: number): void {
      this._productsWithOperationCount = count;
    },
    addNewProducts(products): void {
      if (this._product && this._product.length) {
        this._product.push(...products);
      } else {
        this._product = products;
      }
    },
    updateProductMutation(result) {
      for (const inx in this._product) {
        if (this._product[inx].id == result.id) this._product[inx] = result;
      }
    },
    setOneProduct(product) {
      this._select_product = product;
    },
    deleteProductById(id) {
      this._product = this._product.filter(product => product.id != id);

      if (this._productCount) this._productCount--;
    },
    setProductById(id: number, product): void {
      const item = this._product.find(item => item.id === id);

      if (item) {
        Object.assign(item, product);
      }
    },

    reverseMidlevareProduct() {
      if (!this._middleware_state.length) return false;
      this._product = this._middleware_state;
      this._middleware_state = [];
    },
    addDeficit(result: IResponseRowsPagination<any>) {
      const updatedRows = result.rows.map(product => {
        return {
          ...product,
          my_kolvo: myQuantityForDeficit(product, IzdType.product)
        };
      });
      this._productCount = result.count;

      this.addNewProducts(updatedRows);
    }
  }
});
