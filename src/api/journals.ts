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
  const fetchJournal = async (
    mode: ProductionJournalMode,
    params: IProductionJournalQuery = {}
  ): Promise<IProductionJournalResponse> => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.set(key, String(value));
      }
    });

    const suffix = query.size ? `?${query.toString()}` : '';
    return (await serverApi.get(`/journals/${mode}${suffix}`, {
      parsed: true
    })) as IProductionJournalResponse;
  };

  const recordModeEntry = async (
    mode: ProductionJournalMode
  ): Promise<void> => {
    await serverApi.post(`/journals/${mode}/entry`, {}, { parsed: true });
  };

  return { fetchJournal, recordModeEntry };
};

export default useJournalsApi;
