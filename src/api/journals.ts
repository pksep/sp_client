import serverApi from '@/utils/api/server-api';

export type ProductionJournalMode = 'auto' | 'manual';

export interface IJournalUser {
  id: number;
  login?: string;
  serviceNumber?: string;
  initial?: string;
}

export interface IProductionJournalRecord {
  id: number;
  journal: ProductionJournalMode;
  userId: number | null;
  action: string;
  success: boolean;
  details: Record<string, unknown> | null;
  createdAt: string;
  user?: IJournalUser | null;
}

export interface IProductionJournalQuery {
  page?: number;
  limit?: number;
  eventType?: string;
  userId?: number;
  dateFrom?: string;
  dateTo?: string;
}

export interface IProductionJournalResponse {
  rows: IProductionJournalRecord[];
  count: number;
  page: number;
  limit: number;
}

const useJournalsApi = () => {
  const fetchProductionJournal = async (
    params: IProductionJournalQuery = {}
  ): Promise<IProductionJournalResponse> => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.set(key, String(value));
      }
    });

    const suffix = query.size ? `?${query.toString()}` : '';
    return (await serverApi.get(`/journals/production${suffix}`, {
      parsed: true
    })) as IProductionJournalResponse;
  };

  return { fetchProductionJournal };
};

export default useJournalsApi;
