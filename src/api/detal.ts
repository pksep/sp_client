import serverApi from '@/utils/api/server-api';
import {
  GetDetalDeficitDtoType,
  IResponseRowsPagination,
  ModelDetalDeficit
} from '@pksep/zod-shared';

const useDetal = () => {
  /**
   * Возвращает родительские ПЗ по id детали
   * @param id
   * @returns
   */
  const fetchGetRelativesProductionTask = async (id: number) => {
    const res = await serverApi.get(`/detal/relatives/production/task/${id}`, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает список дефицитов деталей
   * @param data
   * @returns
   */
  const fetchDetalDeficit = async (
    data: GetDetalDeficitDtoType
  ): Promise<IResponseRowsPagination<ModelDetalDeficit> | null> => {
    const res = await serverApi.post(`/detal/deficits`, data, {
      parsed: true
    });

    return res;
  };

  return { fetchGetRelativesProductionTask, fetchDetalDeficit };
};

export default useDetal;
