import serverApi from '@/utils/api/server-api';
import {
  GetResultWorkingPaginationDto,
  IPaginationReturnData,
  ModelMarks
} from '@pksep/zod-shared';

const useMarks = () => {
  const fetchResultWorkMarks = async (
    data: GetResultWorkingPaginationDto
  ): Promise<IPaginationReturnData<ModelMarks> & { resultTime: number }> => {
    const result = await serverApi.post('/marks/resultworks/', data, {
      parsed: true
    });

    return result;
  };

  return {
    fetchResultWorkMarks
  };
};

export default useMarks;
