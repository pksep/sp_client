import type { IActionHistoryRecord } from '@/api/action-history';
import type {
  IProductionJournalRecord,
  ProductionJournalMode
} from '@/api/journals';
import PATH_TO_SERVER from '@/utils/path';

export interface TimelineVariable {
  id: number;
  name: string;
  unit: string;
}

export interface TimelineReading extends TimelineVariable {
  value: number | null;
}

export interface TimelineFrame {
  recordedAt: string;
  checkpoint: boolean;
  changes: Array<TimelineReading | { id: number; removed: true }>;
  changeCount: number;
}

export interface TimelineSession {
  id: number;
  userId: number;
  name: string;
  mode: ProductionJournalMode | 'login';
  startedAt: string;
  endedAt: string | null;
  closedReason: 'left' | 'interrupted' | 'expired' | null;
}

export interface TimelineOverview {
  bucketMs: number;
  buckets: Array<{ bucket: number; variables: number; actions: number }>;
  sessions: TimelineSession[];
}

export interface TimelineWindow {
  variables: TimelineVariable[];
  frames: TimelineFrame[];
  legacySamples: Array<{
    variableId: number;
    variableName: string;
    measurementUnit: string;
    recordedAt: string;
    value: number | null;
  }>;
  events: IProductionJournalRecord[];
  actions: IActionHistoryRecord[];
  extraEvents: number;
  maxReadingAgeMs: number;
}

export interface TimelineQuery {
  from: number;
  to: number;
  mode: ProductionJournalMode | 'all';
  userId: string;
}

async function request<T>(
  path: string,
  query: TimelineQuery,
  signal: AbortSignal
): Promise<T> {
  const params = new URLSearchParams({
    from: new Date(query.from).toISOString(),
    to: new Date(query.to).toISOString()
  });
  if (query.mode !== 'all') params.set('mode', query.mode);
  if (query.userId) params.set('userId', query.userId);

  const response = await fetch(
    `${PATH_TO_SERVER}api/reports/timeline${path}?${params}`,
    {
      credentials: 'include',
      signal
    }
  );
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  return response.json();
}

export function fetchTimelineOverview(
  query: TimelineQuery,
  signal: AbortSignal
): Promise<TimelineOverview> {
  return request('', query, signal);
}

export function fetchTimelineWindow(
  query: TimelineQuery,
  signal: AbortSignal
): Promise<TimelineWindow> {
  return request('/window', query, signal);
}
