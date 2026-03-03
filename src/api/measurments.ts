import serverApi from '@/utils/api/server-api';
import { ModelEdizm } from '@pksep/zod-shared';

const useMesaruments = () => {
  const getAllMesaruments = async (): Promise<ModelEdizm[]> => {
    const result = serverApi.get('/settings/edizm', {
      parsed: true
    });

    return result;
  };

  return {
    getAllMesaruments
  };
};

export default useMesaruments;
