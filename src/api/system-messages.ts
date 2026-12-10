import serverApi from '@/utils/api/server-api';
import {
  attachServerSession,
  checkServerSession
} from '@/utils/api/server-session';
import PATH_TO_SERVER from '@/utils/path';
import type { OperationCompareOperator } from '@/stores/interfaces/operation';

export const severityLabels = {
  info: 'Информация',
  warning: 'Предупреждение',
  emergency: 'Авария',
  success: 'Успешно'
} as const;
export type Severity = keyof typeof severityLabels;

export interface MonitoringEvent {
  id: string;
  createdAt: string;
  severity: 'warning' | 'emergency';
  source: 'system' | 'auto' | 'manual';
  title: string;
  description: string;
}

export interface MonitoringPage {
  rows: MonitoringEvent[];
  next: string | null;
}

export async function loadMonitoring(
  params: URLSearchParams,
  signal: AbortSignal
): Promise<MonitoringPage> {
  const response = await serverApi.get(
    '/system-messages/monitoring?' + params,
    { request: { signal } }
  );
  if (!response.ok) throw new Error('Не удалось загрузить мониторинг');

  return response.json();
}
export type MessageTrigger =
  | { kind: 'event'; event: string }
  | {
      kind: 'condition';
      leftId: number;
      operator: OperationCompareOperator;
      right:
        | { kind: 'number'; value: number }
        | { kind: 'variable'; id: number };
    };

export interface MessageDraft {
  title: string;
  description: string;
  severity: Severity;
  trigger: MessageTrigger;
  operationId?: number | null;
}
export interface MessageRule extends MessageDraft {
  id: number;
}

export interface MessageSettings {
  rules: MessageRule[];
  events: Record<string, string>;
  operations: { id: number; name: string; description: string | null }[];
}

export async function getMessageSettings(): Promise<MessageSettings> {
  return (await serverApi.get('/system-messages')).json();
}

export async function saveMessage(
  draft: MessageDraft,
  id?: number
): Promise<MessageRule> {
  const response =
    id === undefined
      ? await serverApi.post('/system-messages', draft)
      : await serverApi.put('/system-messages/' + id, draft);
  return response.json();
}

export async function deleteMessage(id: number): Promise<void> {
  await serverApi.delete('/system-messages/' + id);
}

export interface PopupMessage
  extends Pick<MessageDraft, 'severity' | 'description' | 'title'> {
  id: string;
  createdAt: string | null;
  isRead: boolean;
}

interface MessageBatch {
  cursor: string;
  messages: PopupMessage[];
  history?: PopupMessage[];
}

export async function markSystemMessageRead(id: string): Promise<void> {
  await serverApi.put('/system-messages/feed/' + id + '/read', {});
}

export async function loadSystemMessageHistory(
  signal: AbortSignal
): Promise<PopupMessage[]> {
  const batch = await readBatch(signal);

  return batch.history ?? [];
}

async function readBatch(
  signal: AbortSignal,
  after?: string
): Promise<MessageBatch> {
  const url = new URL('api/system-messages/feed', PATH_TO_SERVER);
  if (after) url.searchParams.set('after', after);
  const request = attachServerSession(
    new Request(url, { credentials: 'include', cache: 'no-store', signal })
  );
  const response = await checkServerSession(await fetch(request));

  if (after && response.status === 400) return readBatch(signal);
  if (!response.ok) throw new Error('Не удалось загрузить системные сообщения');
  const batch: MessageBatch = await response.json();
  if (!batch.cursor || !Array.isArray(batch.messages))
    throw new Error('Некорректный ответ сервера');

  return batch;
}

export async function listenForMessages(
  signal: AbortSignal,
  display: (popup: PopupMessage) => void,
  applyHistory: (items: PopupMessage[]) => void
): Promise<void> {
  let cursor: string | undefined;
  while (!signal.aborted) {
    try {
      const batch = await readBatch(signal, cursor);
      if (signal.aborted) return;
      if (batch.history) applyHistory(batch.history);
      for (const message of batch.messages) display(message);
      cursor = batch.cursor;
    } catch {
      if (signal.aborted) return;
      await new Promise<void>(resolve => window.setTimeout(resolve, 2000));
    }
  }
}
