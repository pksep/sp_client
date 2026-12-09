import type { IActionHistoryRecord } from '@/api/action-history';
import type {
  IProductionJournalRecord,
  ProductionJournalMode
} from '@/api/journals';
import serverApi from '@/utils/api/server-api';

export interface TimelineVariable {
  id: number;
  name: string;
  unit: string;
  isSystem?: boolean | null;
}

export interface TimelineReading extends TimelineVariable {
  value: number | null;
}

export interface TimelineFrame {
  seed?: boolean;
  recordedAt: string;
  checkpoint: boolean;
  changes: Array<TimelineReading | { id: number; removed: true }>;
  changeCount: number;
}

export interface TimelineSession {
  id: number;
  userId: number;
  name: string;
  initial?: string | null;
  mode: ProductionJournalMode | 'login';
  startedAt: string;
  endedAt: string | null;
  closedReason: 'left' | 'interrupted' | 'expired' | null;
}

export type TimelineMark = [number, number];

export interface TimelineRun {
  id: number;
  cycleName: string;
  sessionId: number | null;
  startedAt: string;
  endedAt: string | null;
}

export interface TimelineAlarm {
  id: string;
  source: 'manual' | 'auto' | 'system';
  createdAt: string;
  title: string;
  description: string;
  sessionId: number | null;
}

export interface TimelineWrite extends Omit<TimelineVariable, 'id'> {
  variableId: number;
  at: string;
  previous: number | null;
  value: number;
  raw: boolean;
}

export interface TimelineActivity {
  alarms?: number[];
  runs?: TimelineRun[];
  from: string;
  variables: Array<
    TimelineVariable & { marks: TimelineMark[]; lastAt: number }
  >;
  events: TimelineMark[];
  sessions: TimelineSession[];
}

export interface TimelineWindow {
  alarms?: TimelineAlarm[];
  writes?: TimelineWrite[];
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
  query: Omit<TimelineQuery, 'from'> & { from?: number },
  signal: AbortSignal
): Promise<T> {
  const params = new URLSearchParams({
    to: new Date(query.to).toISOString()
  });
  if (query.from !== undefined)
    params.set('from', new Date(query.from).toISOString());
  if (query.mode !== 'all') params.set('mode', query.mode);
  if (query.userId) params.set('userId', query.userId);

  const response = await serverApi.get(`/reports/timeline${path}?${params}`, {
    request: { signal }
  });
  if (!response.ok) throw new Error('Не удалось загрузить отчёт');

  return response.json();
}

export function fetchTimelineActivity(
  query: Omit<TimelineQuery, 'from'> & { from?: number },
  signal: AbortSignal
): Promise<TimelineActivity> {
  return request('/activity', query, signal);
}

export function fetchTimelineWindow(
  query: TimelineQuery,
  signal: AbortSignal
): Promise<TimelineWindow> {
  return request('/window', query, signal);
}
