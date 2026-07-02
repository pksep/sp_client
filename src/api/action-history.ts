import serverApi from '@/utils/api/server-api';

export interface IActionHistoryUser {
  id: number;
  login?: string;
  serviceNumber?: string;
  initial?: string;
}

export interface IActionHistoryRecord {
  id: number;
  responsibleId: number | null;
  eventType: string;
  entityType: string | null;
  entityId: number | null;
  action: Array<{ text: string; keys?: string[] }>;
  createdAt: string;
  responsible?: IActionHistoryUser | null;
}

export interface IActionHistoryQuery {
  page?: number;
  limit?: number;
  eventType?: string;
  entityType?: string;
  userId?: number;
  dateFrom?: string;
  dateTo?: string;
}

export interface IActionHistoryResponse {
  rows: IActionHistoryRecord[];
  count: number;
  page: number;
  limit: number;
}

const useActionHistoryApi = () => {
  const fetchActionHistory = async (
    params: IActionHistoryQuery = {}
  ): Promise<IActionHistoryResponse> => {
    return (await serverApi.post('/action-history/get-by-params', params, {
      parsed: true
    })) as IActionHistoryResponse;
  };

  return { fetchActionHistory };
};

export default useActionHistoryApi;
