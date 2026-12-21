import {
  computed,
  onBeforeUnmount,
  ref,
  shallowRef,
  watch,
  type Ref
} from 'vue';
import type { LiveMessage, LiveAction, UserEvent } from '@/api/live-monitor';
import { showMessage } from '@/utils';
import {
  appendRows,
  readMonitorPart,
  type Journal,
  type MonitorRange,
  type Page
} from './useMonitorHistory';

export type JournalRow = Partial<LiveAction> & Pick<UserEvent, 'key' | 'name'>;

interface Results {
  messages: Page<LiveMessage>;
  actions: Page<JournalRow>;
  events: Page<JournalRow>;
}

type SearchState = {
  text: Ref<string>;
  query: Readonly<Ref<string>>;
  results: Ref<Results | undefined>;
  busy: Ref<boolean>;
  failed: Ref<boolean>;
  retry: () => void;
  loadMore: (part: Journal) => Promise<void>;
};

export function useMonitorSearch(
  bounds: () => MonitorRange | undefined
): SearchState {
  const text = ref('');
  const query = computed(() => normalize(text.value.trim().slice(0, 160)));
  const results = shallowRef<Results>();
  const busy = ref(false);
  const failed = ref(false);
  const pages = { messages: 1, actions: 1, events: 1 };
  let controller: AbortController | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const pending = new Set<Journal>();

  function cancel(): void {
    clearTimeout(timer);
    controller?.abort();
    pending.clear();
    busy.value = false;
  }

  function failure(): void {
    failed.value = true;
    showMessage('', 'Не удалось загрузить результаты поиска по журналам', 'e');
  }

  async function loadMore(part: Journal): Promise<void> {
    const signal = controller?.signal;
    const range = bounds();
    const first = results.value?.[part];
    if (!signal || !range || !first?.more || pending.has(part)) return;

    pending.add(part);
    const page = pages[part] + 1;
    try {
      const next = await readMonitorPart<Page<LiveMessage | JournalRow>>(
        range,
        signal,
        part,
        page,
        undefined,
        query.value
      );
      if (signal.aborted || !results.value) return;

      results.value = {
        ...results.value,
        [part]: appendRows<LiveMessage | JournalRow>(first, next)
      };
      pages[part] = page;
    } catch {
      if (!signal.aborted) failure();
    } finally {
      if (!signal.aborted) pending.delete(part);
    }
  }

  async function load(range: MonitorRange, signal: AbortSignal): Promise<void> {
    try {
      const data = await readMonitorPart<Results>(
        range,
        signal,
        'search',
        1,
        undefined,
        query.value
      );
      if (signal.aborted) return;
      results.value = data;
    } catch {
      if (!signal.aborted) failure();
    } finally {
      if (!signal.aborted) busy.value = false;
    }
  }

  function retry(): void {
    cancel();
    failed.value = false;
    results.value = undefined;
    pages.messages = pages.actions = pages.events = 1;
    const range = bounds();
    if (!query.value || !range) return;

    controller = new AbortController();
    const { signal } = controller;
    busy.value = true;
    timer = setTimeout(() => void load(range, signal), 350);
  }

  watch([query, bounds], retry);
  onBeforeUnmount(cancel);

  return { text, query, results, busy, failed, retry, loadMore };
}

export function normalize(value: string): string {
  return value.toLowerCase().replace(/\u00a0|\u202f/g, ' ');
}
