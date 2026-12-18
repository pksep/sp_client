import serverApi from '@/utils/api/server-api';
import type { DisplayReadingPoint } from '@/utils/report-series';
import type { MonitoringEvent, Severity } from './system-messages';

export type LiveMessage = Omit<MonitoringEvent, 'severity' | 'source'> & {
  source: MonitoringEvent['source'] | 'client';
  severity: Severity | 'error';
};

export interface LiveReading {
  changedAt?: number;
  createdAt?: string;
  id: number;
  name: string;
  note: string;
  unit: string;
  previous: number | null;
  current: number | null;
}

export const liveStatus = {
  idle: 'Ожидание',
  running: 'В работе',
  paused: 'Пауза',
  timeout: 'Время истекло',
  completed: 'Выполнено',
  stopped: 'Остановлено',
  emergency: 'Авария',
  error: 'Ошибка'
};

interface Progress {
  status: keyof typeof liveStatus;
  done?: number;
  total?: number;
  name: string;
}

export interface UserEvent {
  key: string;
  at: string;
  employee: string;
  name: string;
}

export interface LiveAction extends Progress {
  at?: string;
  employee?: string;
  mode?: 'auto' | 'manual';
  key: string;
  note: string;
  conditions: string[];
}

interface LiveCycle extends Progress {
  id: number;
  iteration?: number;
  iterations?: number | null;
  infinite?: boolean;
}

export interface LivePanel {
  id: number;
  mode: 'auto' | 'manual' | null;
  employee: string;
  cycle: LiveCycle | null;
  actions: LiveAction[];
  variables?: LiveReading[];
  outputs: LiveReading[];
  inputs: LiveReading[];
}

export interface LiveSeries {
  id: number;
  points: DisplayReadingPoint[];
}

interface LivePage {
  eventsVersion?: string;
  events?: UserEvent[];
  actions?: LiveAction[];
  variables?: LiveReading[];
  series?: LiveSeries;
  cursor: string;
  now: number;
  more: boolean;
  panels: LivePanel[];
  messages: LiveMessage[];
}

export async function readLiveMonitor(
  signal: AbortSignal,
  cursor?: string,
  variableId?: number,
  eventsVersion = 'initial'
): Promise<LivePage> {
  const query = new URLSearchParams({ eventsVersion });
  if (cursor) query.set('cursor', cursor);
  if (variableId !== undefined) query.set('variableId', String(variableId));

  const path =
    '/system-messages/live' + (query.size ? '?' + query.toString() : '');
  const response = await serverApi.get(path, { request: { signal } });
  if (!response.ok) throw new Error('Не удалось загрузить мониторинг');

  return response.json();
}
