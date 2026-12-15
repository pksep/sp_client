import { InternalServerError, NotFoundError } from '@pksep/reqi';
import serverApi from '@/utils/api/server-api';
import { workModeTabId } from '@/utils/work-mode-tab';

export type ProductionJournalMode = 'auto' | 'manual';
export type ReportMode = ProductionJournalMode | 'all';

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
  sessionId?: number | null;
  action: string;
  success: boolean;
  isEmergency?: boolean;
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
  closeAfter?: string | null;
  closedReason: 'left' | 'interrupted' | 'expired' | null;
  user?: IJournalUser | null;
  lastEmergency?: Pick<
    IProductionJournalRecord,
    'id' | 'action' | 'createdAt' | 'details'
  > | null;
  cycleNames?: string[];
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
  withSession?: boolean;
  unassignedEmergencies?: boolean;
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

export type IWorkModeSessionStatus = Pick<
  IWorkModeSession,
  'id' | 'endedAt' | 'closedReason' | 'lastEmergency' | 'cycleNames'
>;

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

  const fetchUserList = async (path: string): Promise<IJournalUser[]> => {
    const users = await serverApi.get<IJournalUser[]>(path, { parsed: true });
    if (!Array.isArray(users))
      throw new Error('Не удалось загрузить список сотрудников');

    return users;
  };

  const fetchReportUsers = async (): Promise<IJournalUser[]> => {
    try {
      return await fetchUserList('/users/list/report');
    } catch (error) {
      if (
        !(
          error instanceof NotFoundError || error instanceof InternalServerError
        )
      ) {
        throw error;
      }

      return fetchUserList('/users/list');
    }
  };

  const fetchJournal = async (
    mode: ReportMode,
    params: IProductionJournalQuery = {},
    signal?: AbortSignal
  ): Promise<IProductionJournalResponse> => {
    const suffix = buildQuery(params);
    return (await serverApi.get(
      `/journals/${mode === 'all' ? 'production' : mode}${suffix}`,
      {
        parsed: true,
        request: { signal }
      }
    )) as IProductionJournalResponse;
  };

  const recordModeEntry = async (
    mode: ProductionJournalMode,
    applyManualDefaults = false
  ): Promise<{ id: number; manualEntryKey?: string } | null> => {
    return (await serverApi.post(
      `/journals/${mode}/entry`,
      mode === 'manual' ? { applyManualDefaults } : {},
      { parsed: true }
    )) as { id: number; manualEntryKey?: string } | null;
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
    void serverApi
      .post(
        `/journals/${mode}/sessions/${sessionId}/exit?unloadTab=${workModeTabId}`,
        {},
        { requset: { keepalive: true } }
      )
      .catch(error => {
        console.error('Не удалось зафиксировать выход из режима', error);
      });
  };

  const fetchSessions = async (
    mode: ReportMode,
    params: IProductionJournalQuery = {},
    signal?: AbortSignal
  ): Promise<IWorkModeSessionsResponse> => {
    return (await serverApi.get(
      `/journals/${mode}/sessions${buildQuery(params)}`,
      { parsed: true, request: { signal } }
    )) as IWorkModeSessionsResponse;
  };

  const fetchSessionEvents = async (
    mode: ProductionJournalMode,
    sessionId: number,
    params: IProductionJournalQuery = {},
    signal?: AbortSignal
  ): Promise<IProductionJournalResponse> => {
    return (await serverApi.get(
      `/journals/${mode}/sessions/${sessionId}/events${buildQuery(params)}`,
      { parsed: true, request: { signal } }
    )) as IProductionJournalResponse;
  };

  const fetchSessionStatus = async (
    ids: number[]
  ): Promise<IWorkModeSessionStatus[]> => {
    const query = new URLSearchParams({ ids: ids.join(',') });

    const rows = await serverApi.get<IWorkModeSessionStatus[]>(
      `/journals/session-status?${query}`,
      {
        parsed: true
      }
    );

    if (!Array.isArray(rows)) {
      throw new Error('Не удалось получить состояние сеансов');
    }

    return rows;
  };

  return {
    fetchReportUsers,
    fetchJournal,
    fetchSessions,
    fetchSessionEvents,
    fetchSessionStatus,
    recordModeEntry,
    recordModeExit,
    recordModeExitOnUnload
  };
};

export default useJournalsApi;
