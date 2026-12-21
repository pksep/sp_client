import { defineStore } from 'pinia';
import { shallowRef } from 'vue';
import type { LiveMessage } from '@/api/live-monitor';

export interface MonitorMessageTarget {
  id: string;
  at: number;
  onShown?: () => void;
}

export function newestFirst(a: LiveMessage, b: LiveMessage): number {
  return Date.parse(b.createdAt) - Date.parse(a.createdAt);
}

// Журнал текущего окна живёт до перезагрузки или смены пользователя.
// Снятие уведомления и переход на другую страницу его не очищают.
export const useMonitorMessages = defineStore('monitor-messages', () => {
  const rows = shallowRef<LiveMessage[]>([]);
  const pendingMessage = shallowRef<MonitorMessageTarget>();
  const seen = new Set<string>();
  let nextId = 0;
  let cursor: string | undefined;

  function append(batch: LiveMessage[]): void {
    const incoming = batch.filter(row => {
      const key = row.source + ':' + row.id;
      if (seen.has(key)) return false;
      seen.add(key);

      return true;
    });

    if (incoming.length)
      rows.value = [...incoming, ...rows.value].sort(newestFirst);
  }

  function record(
    title: string,
    description: string,
    severity: 'warning' | 'error' = 'error'
  ): void {
    append([
      {
        id: String(++nextId),
        createdAt: new Date().toISOString(),
        source: 'client',
        title,
        description,
        severity
      }
    ]);
  }

  function reset(): void {
    pendingMessage.value = undefined;
    rows.value = [];
    seen.clear();
    cursor = undefined;
  }

  function readCursor(): string | undefined {
    return cursor;
  }

  function accept(batch: LiveMessage[], next: string): void {
    cursor = next;
    append(batch);
  }

  return { rows, pendingMessage, record, append, reset, readCursor, accept };
});
