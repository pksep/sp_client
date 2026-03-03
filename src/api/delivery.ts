import serverApi from '@/utils/api/server-api';
import { CreateDeliveriesDtoZodType, ModelDeliveries } from '@pksep/zod-shared';

const useDelivery = () => {
  /**
   * Создает новую доставку и возвращает ее
   * @param data
   * @returns
   */
  const fetchNewDeliveries = async (
    data: CreateDeliveriesDtoZodType
  ): Promise<ModelDeliveries | null> => {
    const res = await serverApi.post('/deliveries', data, {
      parsed: true,
      requset: {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      }
    });

    return res;
  };

  return {
    fetchNewDeliveries
  };
};

export default useDelivery;
