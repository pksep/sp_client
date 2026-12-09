import { shallowRef, watch, type Ref, type ShallowRef } from 'vue';
import {
  fetchTimelineHistory,
  type TimelineHistory
} from '@/api/reports-timeline';
import { showMessage } from '@/utils';

type HistoryRows = Omit<TimelineHistory, 'hasMore'>;

function emptyHistory(): HistoryRows {
  return { events: [], actions: [], messages: [], changes: [], points: [] };
}

export function useTimelineHistory(
  from: Ref<number>,
  to: Ref<number>,
  userId: () => string
): {
  history: ShallowRef<HistoryRows>;
  refreshHistory: () => Promise<void>;
  ready: ShallowRef<boolean>;
} {
  const ready = shallowRef(false);
  const history = shallowRef(emptyHistory());
  let controller: AbortController;
  let loadedUntil = 0;
  let loading = false;
  let reportedError = false;

  async function refreshHistory(): Promise<void> {
    const request = controller;
    const end = Math.min(to.value, Date.now() + 1);
    if (loading || request.signal.aborted) return;
    if (loadedUntil >= end) {
      ready.value = true;
      return;
    }

    // A reading can be committed shortly after its recorded timestamp.
    const start = Math.max(from.value, loadedUntil - 15_000);
    const query = {
      from: start,
      to: end,
      mode: 'all' as const,
      userId: userId()
    };
    const batch = emptyHistory();
    const previous = history.value;
    function publish(): void {
      history.value = {
        events: previous.events
          .filter(item => Date.parse(item.createdAt) < start)
          .concat(batch.events),
        actions: previous.actions
          .filter(item => Date.parse(item.createdAt) < start)
          .concat(batch.actions),
        messages: previous.messages
          .filter(item => Date.parse(item.createdAt) < start)
          .concat(batch.messages),
        points: previous.points
          .filter(item => Date.parse(item.at) < start)
          .concat(batch.points),
        changes: previous.changes
          .filter(item => Date.parse(item.at) < start)
          .concat(batch.changes)
      };
    }

    loading = true;
    try {
      for (let page = 1; ; page++) {
        const data = await fetchTimelineHistory(query, page, request.signal);
        if (request.signal.aborted) return;
        batch.events.push(...data.events);
        batch.actions.push(...data.actions);
        batch.points.push(...(data.points ?? []));
        batch.messages.push(...data.messages);
        batch.changes.push(...data.changes);
        if (!data.hasMore) {
          publish();
          break;
        }
        if (
          page === 1 &&
          !previous.events.length &&
          !previous.actions.length &&
          !previous.messages.length &&
          !previous.changes.length &&
          !previous.points.length
        )
          publish();
      }

      loadedUntil = end;
      ready.value = true;
      reportedError = false;
    } catch {
      if (!request.signal.aborted && !reportedError) {
        ready.value = false;
        reportedError = true;
        showMessage('', 'Не удалось загрузить события за период', 'e');
      }
    } finally {
      if (controller === request) loading = false;
    }
  }

  watch(
    [from, to, userId],
    (_, __, onCleanup): void => {
      const request = new AbortController();
      controller = request;
      onCleanup(() => request.abort());
      loadedUntil = from.value;
      history.value = emptyHistory();
      ready.value = false;
      loading = false;
      reportedError = false;
      void refreshHistory();
    },
    { immediate: true }
  );

  return { history, refreshHistory, ready };
}
