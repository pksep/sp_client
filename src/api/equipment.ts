import serverApi from '@/utils/api/server-api';
import {
  EquipmentPaginationDtoType,
  IPaginationReturnData,
  ModelEquipment
} from '@pksep/zod-shared';

const useEquipment = () => {
  /**
   * Возвращает все оборудования
   * @param light
   * @returns
   */
  const fetchAllEquipment = async (
    light: boolean = false
  ): Promise<ModelEquipment[]> => {
    const response = serverApi.get(`/equipment/eq/all/${light}`, {
      parsed: true
    });

    return response;
  };

  /**
   * Возвращает оборудования с пагинацией
   * @param data
   * @returns
   */
  const fetchEquipmentPaginate = async (
    data: EquipmentPaginationDtoType
  ): Promise<IPaginationReturnData<ModelEquipment>> => {
    const response = serverApi.post(`/equipment/pagination/equipment`, data, {
      parsed: true
    });

    return response;
  };

  return { fetchAllEquipment, fetchEquipmentPaginate };
};

export default useEquipment;
