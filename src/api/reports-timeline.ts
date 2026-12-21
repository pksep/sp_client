import type { IActionHistoryRecord } from '@/api/action-history';
import type {
  IProductionJournalRecord,
  ProductionJournalMode
} from '@/api/journals';
import { NotFoundError } from '@pksep/reqi';
import serverApi from '@/utils/api/server-api';

export class TimelineHistoryUnavailable extends Error {}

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

export interface TimelineTrack extends TimelineVariable {
  note?: string;
  marks: TimelineMark[];
  lastAt: number;
  firstValue?: number | null;
  lastValue?: number | null;
  lastValueAt?: number | null;
  previousChangeAt?: number | null;
  createdAt?: string;
  changes?: number;
}

export interface TimelinePoint {
  variableId: number;
  at: string;
  value: number | null;
  previous: number | null;
  connected: boolean;
}

export interface TimelineHistory {
  deferredPoints?: boolean;
  points: TimelinePoint[];
  events: IProductionJournalRecord[];
  actions: IActionHistoryRecord[];
  messages: Array<TimelineAlarm & { severity: string }>;
  changes: Array<{
    variableId: number;
    name: string;
    previous: number;
    value: number;
    at: string;
  }>;
  hasMore: boolean;
}

export interface TimelineActivity {
  alarms?: number[];
  runs?: TimelineRun[];
  from: string;
  variables: TimelineTrack[];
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
  signal: AbortSignal,
  page?: number,
  extra?: Record<string, string>
): Promise<T> {
  const params = new URLSearchParams({
    to: new Date(query.to).toISOString(),
    ...extra
  });
  if (page !== undefined) {
    params.set('page', String(page));
  }
  if (query.from !== undefined)
    params.set('from', new Date(query.from).toISOString());
  if (query.mode !== 'all') params.set('mode', query.mode);
  if (query.userId) params.set('userId', query.userId);

  const response = await serverApi.get(`/reports/timeline${path}?${params}`, {
    request: { signal }
  });
  if (path === '/history' && response.status === 404) throw new TimelineHistoryUnavailable();
  if (!response.ok) throw new Error('Не удалось загрузить отчёт');

  return response.json();
}

export function fetchTimelineActivity(
  query: Omit<TimelineQuery, 'from'> & { from?: number },
  signal: AbortSignal
): Promise<TimelineActivity> {
  return request('/activity', query, signal);
}

export async function fetchTimelineHistory(
  query: TimelineQuery,
  page: number,
  signal: AbortSignal,
  eventsOnly = false
): Promise<TimelineHistory> {
  try {
    return await request<TimelineHistory>('/history', query, signal, page, { series: eventsOnly ? 'events' : 'trend' });
  } catch (error) {
    if (error instanceof NotFoundError) throw new TimelineHistoryUnavailable();
    throw error;
  }
}

export function fetchReadingPoints(
  query: TimelineQuery, ids: number[], page: number, signal: AbortSignal
): Promise<{ points: TimelinePoint[]; hasMore: boolean }> {
  return request('/points', query, signal, page, { ids: ids.join(',') });
}

export function fetchTimelineWindow(
  query: TimelineQuery,
  signal: AbortSignal
): Promise<TimelineWindow> {
  return request('/window', query, signal);
}
