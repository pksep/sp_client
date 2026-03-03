import useStockOrder from '@/api/stock-order';
import Req, { Reqi } from '@/utils/req';
import {
  differencesShipments,
  GetStockOrderPaginationDto,
  IResponseRowsPagination,
  GetOneStockOrderDto,
  ModelStockOrder,
  AllStockOrderPaginationDtoZodType,
  CreateStockOrderDtoZodType,
  ModelStockOrderItem,
  UpdateStockOrderItemDtoZodType,
  IPaginationReturnData
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const defaultState = {
  _stockOrders: [],
  _stockOrdersCount: 0,
  _middlewareStockOrders: []
};

/**
 * stockOrder
 * Модель в БД
 * Содержит в себе Сборки или Металлообработки,
 * а также другую информацию по конкретному заказу.
 */
export const useStockOrderStore = defineStore('stock-order', {
  state: () => ({
    ...defaultState
  }),
  getters: {
    getStockOrders: state => state._stockOrders,
    getStockOrdersCount: state => state._stockOrdersCount
  },
  actions: {
    async fetchAllStockOrders(archive = false): Promise<void> {
      const res = await Reqi(`api/stock-order/all/${archive}`);

      if (res) this.addAllStockOrders(res);
    },
    async fetchAllStockOrdersWithPagination(
      data: AllStockOrderPaginationDtoZodType
    ): Promise<IPaginationReturnData<ModelStockOrder> | null> {
      const res = await Req(`api/stock-order/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      this.addAllStockOrdersPagination(res);
      return res;
    },
    async fetchAllStockOrdersToWayPagination(
      data: GetStockOrderPaginationDto
    ): Promise<IResponseRowsPagination<ModelStockOrder> | null> {
      const res = await Req(`api/stock-order/order/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res) return null;

      this.addAllStockOrdersPagination(res);

      return res;
    },

    // Необходим в store для orderFilters и таблиц связанных с этим фильтром
    async fetchAllStockOrdersPagination({
      archive = false,
      currentPage,
      searchString,
      modelsInclude
    }): Promise<void> {
      const res = await useStockOrder().fetchAllStockOrdersPagination({
        page: currentPage,
        searchString,
        isArchive: archive,
        modelsInclude
      });
      if (!res) return null;

      this.addAllStockOrders(res);
    },
    async fetchStockOrdersCount(): Promise<number> {
      const res = await Req(`api/stock-order/count/`);
      if (!res) return 0;

      return res;
    },
    async fetchBannedStockOrder(_id: number): Promise<ModelStockOrder> {
      return await Reqi(`api/stock-order/banned/${_id}`, {
        method: 'delete'
      });
    },
    /**
     * 
     * @param {*} data : {
     *  workers_complect: Array<{
     *    cbed_id: number,
     *    detal_id: number,
     *    my_kolvo: number,
     *    shipments_kolvo: number,
     *  }>
     *  workers_data: {
     *    date_order: string,
          number_order: string,
          description: string, 
          type: string
     *  }
     * }
     * @returns
     */
    async fetchCreateStockOrder(
      data: CreateStockOrderDtoZodType
    ): Promise<ModelStockOrder | null> {
      const res = await Req(`api/stock-order/`, {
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
    async fetchOneStockOrder(
      dto: GetOneStockOrderDto
    ): Promise<ModelStockOrder | null> {
      return await useStockOrder().fetchOneStockOrder(dto);
    },
    /**
     *
     * @param {
     *  id_object: number,
     *  type_object: 'cbed' | 'product' | 'detal'
     * }
     * @returns
     */
    async fetchStockOrderByObject({
      entityId,
      typeObject
    }): Promise<ModelStockOrderItem[]> {
      const res = await Req(
        `api/stock-order/by_obj_id/${entityId}/${typeObject}`
      );
      if (!res) return null;

      return res;
    },
    async fetchStockOrderItemDelete(entityId: number): Promise<boolean> {
      const res = await Req(`api/stock-order/items/${entityId}`, {
        method: 'delete'
      });

      return Boolean(res);
    },
    async getOneStockOrderItem(entityId: number): Promise<ModelStockOrderItem> {
      const res = await Req(`api/stock-order/item/${entityId}`);
      return res;
    },

    async fetchUpdateStockOrderItem(
      data: UpdateStockOrderItemDtoZodType
    ): Promise<ModelStockOrderItem> {
      return await Reqi(`api/stock-order/items`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },

    async fetchUpdateStockOrder(
      id: number,
      data: {
        description: string;
      }
    ): Promise<ModelStockOrder | null> {
      return await Reqi(`api/stock-order/update/${id}`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },

    async fetchGetStockOrderItemByStockOrerdId(
      stockOrderId: number
    ): Promise<ModelStockOrderItem[]> {
      return await Reqi(`api/stock-order/by-stock-order/${stockOrderId}`);
    },

    clearStockOrders() {
      this._stockOrdersCount = 0;
      this._stockOrders = [];
    },
    addAllStockOrdersPagination(stockOrders) {
      this._stockOrders = this._stockOrders.concat(stockOrders.rows);
      this._stockOrdersCount = stockOrders.rows.length ? stockOrders.count : 0;
    },
    addAllStockOrders(stockOrders) {
      if (stockOrders?.rows) {
        this._stockOrders = this._stockOrders.concat(
          differencesShipments(stockOrders.rows, 'date_order', false)
        );
        this._stockOrdersCount = stockOrders.rows.length
          ? stockOrders.count
          : 0;
      } else {
        this._stockOrders = differencesShipments(
          stockOrders,
          'date_order',
          false
        );
      }
    },

    deleteOneStockOrder(_id: number): void {
      this._stockOrders = this._stockOrders.filter(el => el.id != _id);
    }
  }
});
