import serverApi from '@/utils/api/server-api';
import { TechProcessWithOptions } from '@pksep/zod-shared';

const useTechProcess = () => {
  /**
   * Возвращает техпроцесс по id
   * @param id
   * @returns
   */
  const fetchGetTechProcess = async (
    id: number
  ): Promise<TechProcessWithOptions> => {
    const response = await serverApi.get(`/tech-process/${id}`, {
      parsed: true
    });

    return response;
  };

  return {
    fetchGetTechProcess
  };
};

export default useTechProcess;
