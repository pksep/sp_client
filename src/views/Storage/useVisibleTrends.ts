import { onScopeDispose, shallowReactive, watch, type ObjectDirective } from 'vue';
import { fetchReadingPoints } from '@/api/reports-timeline';
import { groupReadingPoints, type ReadingPoint } from '@/utils/report-series';
import { showMessage } from '@/utils';

interface CachedTrend {
  until: number;
  finalized: boolean;
  points: ReadingPoint[];
}

export function useVisibleTrends(
  rangeKey: () => string,
  enabled: () => boolean,
  from: () => number,
  to: () => number,
  user: () => string
): {
  visible: Set<number>;
  observe: ObjectDirective<HTMLElement, number>;
  cache: Map<number, CachedTrend>;
  load: (ids: number[], until: number, consume?: () => void) => Promise<void>;
  trim: () => void;
} {
  const visible = shallowReactive(new Set<number>());
  const cache = shallowReactive(new Map<number, CachedTrend>());
  const idsByElement = new WeakMap<Element, number>();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const id = idsByElement.get(entry.target);
      if (id === undefined) continue;
      if (entry.isIntersecting) visible.add(id);
      else visible.delete(id);
    }
  }, { rootMargin: '96px' });
  const observe: ObjectDirective<HTMLElement, number> = {
    mounted(el, binding): void {
      idsByElement.set(el, binding.value);
      observer.observe(el);
    },
    unmounted(el, binding): void {
      idsByElement.delete(el);
      observer.unobserve(el);
      visible.delete(binding.value);
    }
  };
  let scope = new AbortController();
  let pending = Promise.resolve();
  let revision = 0;
  let reported = false;

  watch([rangeKey, enabled], (): void => {
    scope.abort();
    scope = new AbortController();
    cache.clear();
    pending = Promise.resolve();
    reported = false;
  }, { flush: 'sync' });

  async function fetchMissing(ids: number[], until: number, signal: AbortSignal): Promise<void> {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    const groups = new Map<number, number[]>();
    const finalized = Date.now() >= until + 15_000;
    for (const id of ids) {
      const saved = cache.get(id);
      if (saved && (saved.until > until || (saved.until === until && (saved.finalized || !finalized)))) continue;
      const start = Math.max(from(), (saved?.until ?? from()) - 15_000);
      if (start >= until) continue;
      const group = groups.get(start);
      if (group) group.push(id);
      else groups.set(start, [id]);
    }

    for (const [start, group] of groups) {
      for (let index = 0; index < group.length; index += 64) {
        const batch = group.slice(index, index + 64);
        const next = new Map<number, ReadingPoint[]>();
        for (let page = 1; ; page++) {
          const result = await fetchReadingPoints({ from: start, to: until, userId: user(), mode: 'all' }, batch, page, signal);
          if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
          for (const [id, points] of groupReadingPoints(result.points)) {
            const previous = next.get(id);
            if (previous) previous.push(...points);
            else next.set(id, points);
          }
          if (!result.hasMore) break;
        }
        for (const id of batch) {
          const previous = cache.get(id);
          const points = next.get(id) ?? [];
          cache.set(id, { until, finalized, points: previous ? previous.points.filter(p => p.at < start).concat(points) : points });
        }
      }
    }
  }

  function load(ids: number[], until: number, consume?: () => void): Promise<void> {
    const signal = scope.signal;
    const request = pending.then(async (): Promise<void> => {
      await fetchMissing(ids, until, signal);
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
      consume?.();
    });
    pending = request.catch((): void => {});

    return request;
  }

  function trim(): void {
    for (const id of cache.keys()) {
      if (cache.size <= Math.max(64, visible.size)) break;
      if (!visible.has(id)) cache.delete(id);
    }
  }

  watch([rangeKey, enabled, to, () => [...visible]], async (): Promise<void> => {
    const generation = ++revision;
    if (!enabled()) return;
    const signal = scope.signal;
    await pending;
    if (signal.aborted || generation !== revision) return;
    try {
      await load([...visible], to());
      if (!signal.aborted && generation === revision) trim();
      reported = false;
    } catch {
      if (!signal.aborted && !reported) {
        reported = true;
        showMessage('', 'Не удалось загрузить графики переменных', 'e');
      }
    }
  }, { flush: 'post', immediate: true });

  onScopeDispose((): void => {
    observer.disconnect();
    scope.abort();
  });

  return { visible, observe, cache, load, trim };
}
