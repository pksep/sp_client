import { GetIncludeCbedDto } from '@/stores/dto/cbed.dto';
import serverApi from '@/utils/api/server-api';
import {
  GetDeficitDtoZodType,
  GetOneCbedDtoZodType,
  IResponseRowsPagination,
  ModelCbed
} from '@pksep/zod-shared';

const useCbed = () => {
  const fetchPaginateDeficit = async (
    data: GetDeficitDtoZodType
  ): Promise<IResponseRowsPagination<ModelCbed>> => {
    const result = await serverApi.post(`/cbed/deficits`, data, {
      parsed: true
    });

    return result;
  };

  /**
   * Возвращает родительские ПЗ по id сборки
   * @param id
   * @returns
   */
  const fetchGetRelativesProductionTask = async (id: number) => {
    const res = await serverApi.get(`/cbed/relatives/production/task/${id}`, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает cbed по id
   * @param data
   * @returns
   */
  const fetchById = async (data: GetOneCbedDtoZodType): Promise<ModelCbed> => {
    const res = await serverApi.post(
      `/cbed/one/`,
      {
        ...data,
        id: data.id,
        modelsInclude: JSON.stringify(data?.modelsInclude || []),
        attributes: JSON.stringify(data?.attributes || [])
      },
      {
        parsed: true
      }
    );
    return res;
  };

  const fetchIncludesCbed = async (
    data: GetIncludeCbedDto
  ): Promise<ModelCbed> => {
    const response = await serverApi.post(`/cbed/getinclude/${data.id}`, data, {
      parsed: true
    });

    return response;
  };

  return {
    fetchPaginateDeficit,
    fetchGetRelativesProductionTask,
    fetchById,
    fetchIncludesCbed
  };
};

export default useCbed;
