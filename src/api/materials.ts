import serverApi from '@/utils/api/server-api';
import {
  IResponseRowsPagination,
  ModelMaterial,
  GetMaterialDeficitDto
} from '@pksep/zod-shared';

const useMaterials = () => {
  /**
   * Возвращает дефицит по материалам
   * @param dto
   * @returns
   */
  const fetchDeficitMaterial = async (
    dto: GetMaterialDeficitDto
  ): Promise<IResponseRowsPagination<ModelMaterial>> => {
    const result = await serverApi.post('/material/deficits', dto, {
      parsed: true
    });

    return result;
  };

  /**
   * Возвращает материал с заказами покупателей и заказами склада
   * @param id
   * @returns
   */
  const fetchShipmentAndOrders = async (id: number): Promise<ModelMaterial> => {
    const result = await serverApi.get(`/material/shipments/${id}`, {
      parsed: true
    });
    return result;
  };

  /**
   * Возвращает материал по id
   * @param id id материала
   * @param light флаг на указание получения со всеми моделями
   * @returns
   */
  const fetchMaterialById = async (
    id: number,
    light: boolean = true
  ): Promise<ModelMaterial> => {
    const result = await serverApi.get(
      `/material/material/get/${id}/${light}`,
      {
        parsed: true
      }
    );
    return result;
  };

  /**
   * Возвращает родительские ПЗ по id материала
   * @param id
   * @returns
   */
  const fetchGetRelativesProductionTask = async (id: number) => {
    const res = await serverApi.get(
      `/material/relatives/production/task/${id}`,
      {
        parsed: true
      }
    );
    return res;
  };

  return {
    fetchDeficitMaterial,
    fetchShipmentAndOrders,
    fetchMaterialById,
    fetchGetRelativesProductionTask
  };
};

export default useMaterials;
