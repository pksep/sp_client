import serverApi from '@/utils/api/server-api';
import type { IJournalUser } from './journals';

export type AutomaticChartRunStatus =
  | 'running'
  | 'paused'
  | 'completed'
  | 'stopped'
  | 'error';

export interface IAutomaticChartSchedule {
  id: number;
  name: string;
  variableId: number | null;
  variableName: string;
  measurementUnit: string;
}

export interface IAutomaticChartHistoryRecord {
  id: number;
  cycleId: number | null;
  cycleName: string;
  userId: number | null;
  status: AutomaticChartRunStatus;
  schedules: IAutomaticChartSchedule[];
  startedAt: string;
  endedAt: string | null;
  sampleCount: number;
  user?: IJournalUser | null;
}

export interface IAutomaticChartHistoryQuery {
  page?: number;
  limit?: number;
  cycleId?: number;
  userId?: number;
  dateFrom?: string;
  dateTo?: string;
}

export interface IAutomaticChartHistoryResponse {
  rows: IAutomaticChartHistoryRecord[];
  count: number;
  page: number;
  limit: number;
}

const buildQuery = (params: IAutomaticChartHistoryQuery): string => {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  });

  return query.size ? `?${query.toString()}` : '';
};

const useAutomaticChartHistoryApi = (): {
  fetchHistory: (
    params?: IAutomaticChartHistoryQuery
  ) => Promise<IAutomaticChartHistoryResponse>;
  exportHistory: (runId: number) => Promise<Blob>;
  exportSession: (sessionId: number) => Promise<Blob>;
} => {
  const fetchHistory = async (
    params: IAutomaticChartHistoryQuery = {}
  ): Promise<IAutomaticChartHistoryResponse> => {
    return (await serverApi.get(
      `/automatic-chart-history${buildQuery(params)}`,
      { parsed: true }
    )) as IAutomaticChartHistoryResponse;
  };

  const exportHistory = async (runId: number): Promise<Blob> => {
    const response = await serverApi.get(
      `/automatic-chart-history/${runId}/export`
    );

    if (!(response instanceof Response)) {
      throw new Error('Сервер вернул некорректный файл экспорта');
    }

    return response.blob();
  };

  const exportSession = async (sessionId: number): Promise<Blob> => {
    const response = await serverApi.get(
      `/automatic-chart-history/sessions/${sessionId}/export`
    );

    if (!(response instanceof Response)) {
      throw new Error('Сервер вернул некорректный файл экспорта');
    }

    return response.blob();
  };

  return { fetchHistory, exportHistory, exportSession };
};

export default useAutomaticChartHistoryApi;
