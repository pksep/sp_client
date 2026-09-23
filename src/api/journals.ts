import serverApi from '@/utils/api/server-api';
import PATH_TO_SERVER from '@/utils/path';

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

export interface IWorkModeSession {
  id: number;
  userId: number;
  mode: ProductionJournalMode;
  startedAt: string;
  endedAt: string | null;
  lastSeenAt: string;
  closedReason: 'left' | 'interrupted' | null;
  user?: IJournalUser | null;
  chartRuns?: Array<{
    id: number;
    cycleId: number | null;
    cycleName: string;
  }>;
}

export interface IProductionJournalQuery {
  page?: number;
  limit?: number;
  userId?: number;
  dateFrom?: string;
  dateTo?: string;
  withoutSession?: boolean;
}

export interface IProductionJournalResponse {
  rows: IProductionJournalRecord[];
  count: number;
  page: number;
  limit: number;
}

export interface IWorkModeSessionsResponse {
  rows: IWorkModeSession[];
  count: number;
  page: number;
  limit: number;
}

const useJournalsApi = () => {
  const buildQuery = (params: IProductionJournalQuery): string => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.set(key, String(value));
      }
    });

    return query.size ? `?${query.toString()}` : '';
  };

  const fetchJournal = async (
    mode: ProductionJournalMode,
    params: IProductionJournalQuery = {}
  ): Promise<IProductionJournalResponse> => {
    const suffix = buildQuery(params);
    return (await serverApi.get(`/journals/${mode}${suffix}`, {
      parsed: true
    })) as IProductionJournalResponse;
  };

  const recordModeEntry = async (
    mode: ProductionJournalMode
  ): Promise<IWorkModeSession> => {
    return (await serverApi.post(
      `/journals/${mode}/entry`,
      {},
      { parsed: true }
    )) as IWorkModeSession;
  };

  const recordModeExit = async (
    mode: ProductionJournalMode,
    sessionId: number
  ): Promise<void> => {
    await serverApi.post(
      `/journals/${mode}/sessions/${sessionId}/exit`,
      {},
      { parsed: true }
    );
  };

  const recordModeExitOnUnload = (
    mode: ProductionJournalMode,
    sessionId: number
  ): void => {
    void fetch(
      `${PATH_TO_SERVER}api/journals/${mode}/sessions/${sessionId}/exit`,
      {
        method: 'POST',
        credentials: 'include',
        keepalive: true
      }
    ).catch(error => {
      console.error('Не удалось зафиксировать выход из режима', error);
    });
  };

  const heartbeatMode = async (
    mode: ProductionJournalMode,
    sessionId: number
  ): Promise<void> => {
    await serverApi.post(
      `/journals/${mode}/sessions/${sessionId}/heartbeat`,
      {},
      { parsed: true }
    );
  };

  const fetchSessions = async (
    mode: ProductionJournalMode,
    params: IProductionJournalQuery = {}
  ): Promise<IWorkModeSessionsResponse> => {
    return (await serverApi.get(
      `/journals/${mode}/sessions${buildQuery(params)}`,
      { parsed: true }
    )) as IWorkModeSessionsResponse;
  };

  const fetchSessionEvents = async (
    mode: ProductionJournalMode,
    sessionId: number,
    params: IProductionJournalQuery = {}
  ): Promise<IProductionJournalResponse> => {
    return (await serverApi.get(
      `/journals/${mode}/sessions/${sessionId}/events${buildQuery(params)}`,
      { parsed: true }
    )) as IProductionJournalResponse;
  };

  return {
    fetchJournal,
    fetchSessions,
    fetchSessionEvents,
    recordModeEntry,
    recordModeExit,
    recordModeExitOnUnload,
    heartbeatMode
  };
};

export default useJournalsApi;
