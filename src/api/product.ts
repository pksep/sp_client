import serverApi from '@/utils/api/server-api';
import {
  GetDeficitDtoZodType,
  GetIncludeDtoZodType,
  GetOneProductDtoZodType,
  IResponseRowsPagination,
  ModelProduct,
  ModelProductDeficit
} from '@pksep/zod-shared';

const useProduct = () => {
  /**
   * Возвращает один продукт с включенными сущностями
   * @param data
   * @returns
   */
  const fetchById = async (
    data: GetOneProductDtoZodType
  ): Promise<ModelProduct> => {
    const result = await serverApi.post(
      `/product/one/`,
      {
        id: data.id,
        modelsInclude: JSON.stringify(data?.modelsInclude || [])
      },
      {
        parsed: true
      }
    );

    return result;
  };

  /**
   * Возвращает все дефицитные позиции для Изделия
   * @returns
   */
  const fetchDeficit = async (
    data: GetDeficitDtoZodType
  ): Promise<IResponseRowsPagination<ModelProductDeficit>> => {
    const result = await serverApi.post(`/product/deficits`, data, {
      parsed: true
    });

    return result;
  };

  /**
   * Возвращает продукт с включенными параметрами
   * @param id
   * @param data
   * @returns
   */
  const fetchGetInclude = async (
    id: number,
    data: GetIncludeDtoZodType
  ): Promise<ModelProduct> => {
    const result = await serverApi.post(`/product/getinclude/${id}`, data, {
      parsed: true
    });

    return result;
  };

  return {
    fetchDeficit,
    fetchGetInclude,
    fetchById
  };
};

export default useProduct;
