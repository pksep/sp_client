import serverApi from '@/utils/api/server-api';
import {
  ITypeOperationInWork,
  ModelOperation,
  ModelTypeOperation,
  StockOrderType
} from '@pksep/zod-shared';

const useOperation = () => {
  /**
   * Возвращает массив типов операций
   * @param light
   * @returns
   */
  const getAllTypeOperations = async (
    light = false
  ): Promise<ModelTypeOperation[]> => {
    const res = await serverApi.get(`/operation/typeoperation/${light}`, {
      parsed: true
    });

    return res;
  };

  /**
   * Возвращает операцию по id
   * @param id
   * @returns
   */
  const fetchOneOperationById = async (id: number): Promise<ModelOperation> => {
    const res = await serverApi.get(`/operation/operation/get/${id}`, {
      parsed: true
    });

    return res;
  };

  /**
   * Создает новую операцию и возвращает ее
   * @param data
   * @returns
   */
  const createOperation = async (
    data: FormData
  ): Promise<ModelOperation | null> => {
    const result = await serverApi.post(`/operation/operation`, data, {
      parsed: true
    });

    return result;
  };

  /**
   * Обновляет операцию
   * @param data
   * @returns
   */
  const updateOperation = async (
    data: FormData
  ): Promise<ModelOperation | null> => {
    const result = await serverApi.post(`/operation/operation/update`, data, {
      parsed: true
    });

    return result;
  };

  /**
   * Перемещает операцию в архив
   */
  const fetchBanOperation = async (id: number): Promise<void> => {
    const res = await serverApi.delete(`/operation/operation/${id}`, {
      parsed: true
    });

    return res;
  };

  /**
   * Возвращает типы операции по типу работ (металлообработка | сборка)
   * @param type
   */
  const fetchGetAllTypeOperationsStatic = async (
    type: StockOrderType
  ): Promise<ITypeOperationInWork[]> => {
    const res = await serverApi.get(`/operation/typeoperation/static/${type}`, {
      parsed: true
    });

    return res;
  };

  return {
    getAllTypeOperations,
    updateOperation,
    createOperation,
    fetchOneOperationById,
    fetchBanOperation,
    fetchGetAllTypeOperationsStatic
  };
};

export default useOperation;
