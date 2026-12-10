import { shallowRef, watch, type Ref, type ShallowRef } from 'vue';
import {
  fetchTimelineHistory,
  TimelineHistoryUnavailable,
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
  loadedUntil: ShallowRef<number>;
  minuteOnly: ShallowRef<boolean>;
} {
  const ready = shallowRef(false);
  const minuteOnly = shallowRef(false);
  const history = shallowRef(emptyHistory());
  let controller: AbortController;
  const loadedUntil = shallowRef(0);
  const overlapMs = 15_000;
  let finalized = false;
  let loading = false;
  let reportedError = false;

  async function refreshHistory(): Promise<void> {
    const request = controller;
    const now = Date.now();
    const end = Math.min(to.value, now + 1);
    if (loading || minuteOnly.value || request.signal.aborted) return;
    if (loadedUntil.value >= end && (finalized || now < end + overlapMs)) {
      ready.value = true;
      return;
    }

    // A reading can be committed shortly after its recorded timestamp.
    const start = Math.max(from.value, loadedUntil.value - overlapMs);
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

      loadedUntil.value = end;
      finalized = end === to.value && now >= end + overlapMs;
      ready.value = true;
      reportedError = false;
    } catch (error) {
      if (!request.signal.aborted && error instanceof TimelineHistoryUnavailable) {
        minuteOnly.value = true;
        return;
      }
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
      loadedUntil.value = from.value;
      finalized = false;
      history.value = emptyHistory();
      ready.value = false;
      loading = false;
      reportedError = false;
      void refreshHistory();
    },
    { immediate: true }
  );

  return { history, refreshHistory, ready, loadedUntil, minuteOnly };
}
