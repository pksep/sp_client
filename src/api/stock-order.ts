import serverApi from '@/utils/api/server-api';
import {
  AllStockOrderPaginationDtoZodType,
  GetOneStockOrderDto,
  ModelStockOrder,
  ModelStockOrderItem,
  ShipmentsListPaginationResponseDto,
  UpdateStockOrderItemDtoZodType
} from '@pksep/zod-shared';

const useStockOrder = () => {
  /**
   * Возвращает один заказ по id
   * @param data
   * @returns
   */
  const fetchOneStockOrder = async (
    data: GetOneStockOrderDto
  ): Promise<ModelStockOrder> => {
    const res = await serverApi.post(`/stock-order/one`, data, {
      parsed: true
    });

    return res;
  };

  /**
   * Обновляет заказ склада и возвращает обновленный заказ
   * @param id
   * @param data
   * @returns
   */
  const fetchUpdateStockOrder = async (
    id: number,
    data: {
      description: string;
    }
  ): Promise<ModelStockOrder> => {
    const res = await serverApi.put(`/stock-order/update/${id}`, data, {
      parsed: true
    });

    return res;
  };

  /**
   * Обноавляет элемент заказа склада и возвращает обновленный элемент
   * @param data
   * @returns
   */
  const fetchUpdateStockOrderItem = async (
    data: UpdateStockOrderItemDtoZodType
  ): Promise<ModelStockOrderItem> => {
    const res = await serverApi.put(`/stock-order/items`, data, {
      parsed: true
    });

    return res;
  };

  /**
   * Возвращает все Рабочие зоны с пагинацией
   * @param data
   * @returns
   */
  const fetchAllStockOrdersPagination = async (
    data: AllStockOrderPaginationDtoZodType
  ): Promise<ShipmentsListPaginationResponseDto> => {
    const res = serverApi.post(
      `/stock-order/pagination/${data.isArchive || false}`,
      data,
      {
        parsed: true
      }
    );

    return res;
  };

  /**
   * Переносит в архив заказ склада по id
   * @param id
   * @returns
   */
  const fetchBannedStockOrder = async (
    id: number
  ): Promise<ModelStockOrder> => {
    const res = await serverApi.delete(`/stock-order/banned/${id}`, {
      parsed: true
    });

    return res;
  };

  /**
   * Переносит в архив элемент заказа склада по id
   * @param id
   * @returns
   */
  const fetchStockOrderItemDelete = async (
    id: number
  ): Promise<ModelStockOrderItem> => {
    const res = await serverApi.delete(`/stock-order/items/${id}`, {
      parsed: true
    });

    return res;
  };

  return {
    fetchAllStockOrdersPagination,
    fetchOneStockOrder,
    fetchBannedStockOrder,
    fetchStockOrderItemDelete,
    fetchUpdateStockOrderItem,
    fetchUpdateStockOrder
  };
};

export default useStockOrder;
