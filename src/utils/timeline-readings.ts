import type {
  TimelineFrame,
  TimelineReading,
  TimelineWindow,
  TimelineWrite
} from '@/api/reports-timeline';

import type { ReadingPoint } from './report-series';

export interface DisplayReading extends TimelineReading {
  changedAt: number | null;
  changes: number;
  previousValue: number | null;
  lastValue: number | null;
  lastAt: number | null;
  archived?: boolean;
  unavailable?: boolean;
}

type Entry =
  | { at: number; frame: TimelineFrame }
  | { at: number; write: TimelineWrite }
  | { at: number; sample: TimelineWindow['legacySamples'][number] };

export function replayTimeline(
  window: TimelineWindow,
  cursor: number,
  from = Math.floor(cursor / 60_000) * 60_000,
  onReading?: (id: number, point: ReadingPoint) => void
): DisplayReading[] {
  const readings = new Map<number, DisplayReading>();
  const activeFrameValues = new Map<number, TimelineReading>();
  const sampledTransitions = new Map<number, number>();
  const entries: Entry[] = [
    ...window.legacySamples.map(sample => ({
      at: Date.parse(sample.recordedAt),
      sample
    })),
    ...window.frames.map(frame => ({
      at: Date.parse(frame.recordedAt),
      frame
    })),
    ...(window.writes ?? []).map(write => ({ at: Date.parse(write.at), write }))
  ].sort((a, b) => a.at - b.at);

  function observe(
    input: TimelineReading,
    at: number,
    archived: boolean,
    write?: TimelineWrite
  ): void {
    const old = readings.get(input.id);
    const continuous =
      old?.value != null &&
      old.lastAt != null &&
      at - old.lastAt <= window.maxReadingAgeMs;
    const before = write ? write.previous : continuous ? old.value : null;
    const changed =
      before != null && input.value != null && before !== input.value;
    const alreadyObserved = write && !write.raw && continuous &&
      old.value === input.value && sampledTransitions.get(input.id) === before;
    if (alreadyObserved) sampledTransitions.delete(input.id);
    if (!write && changed) sampledTransitions.set(input.id, before);
    const countChange = at >= from && changed && !alreadyObserved;
    const changes = (old?.changes ?? 0) + (countChange ? 1 : 0);
    if (!write?.raw && at >= from) {
      onReading?.(input.id, {
        at,
        value: input.value,
        previous: before,
        connected: continuous
      });
    }

    readings.set(input.id, {
      ...input,
      isSystem: input.isSystem ?? old?.isSystem,
      value: write?.raw ? old?.value ?? null : input.value,
      archived: write?.raw ? old?.archived : archived,
      lastValue: write?.raw
        ? old?.lastValue ?? null
        : input.value ?? old?.lastValue ?? null,
      lastAt: input.value === null || write?.raw ? old?.lastAt ?? null : at,
      previousValue: old?.changes
        ? old.previousValue
        : countChange && !write?.raw
          ? before
          : old?.lastValue ?? null,
      changedAt: changed ? at : old?.changedAt ?? null,
      unavailable: write?.raw ? old?.unavailable : input.value === null,
      changes
    });
  }

  let sampleTime: number | undefined;
  for (const entry of entries) {
    const { at } = entry;
    if (at > cursor) break;
    if (sampleTime !== at) {
      sampleTime = at;
      sampledTransitions.clear();
    }
    if ('sample' in entry) {
      const s = entry.sample;
      if (s.value === null) continue;

      observe(
        {
          id: s.variableId,
          name: s.variableName,
          unit: s.measurementUnit,
          value: s.value
        },
        at,
        true
      );
    } else if ('write' in entry) {
      const w = entry.write;
      observe(
        {
          id: w.variableId,
          name: w.name,
          unit: w.unit,
          isSystem: w.isSystem,
          value: w.value
        },
        at,
        false,
        w
      );
    } else {
      const frame = entry.frame;
      const touched = new Set(frame.changes.map(change => change.id));
      for (const [id, lastPoll] of activeFrameValues) {
        if (frame.seed || touched.has(id)) continue;
        if (frame.checkpoint) {
          readings.delete(id);
          activeFrameValues.delete(id);
        } else {
          observe(lastPoll, at, false);
        }
      }
      for (const change of frame.changes) {
        if ('removed' in change) {
          readings.delete(change.id);
          activeFrameValues.delete(change.id);
        } else {
          observe(change, at, false);
          if (!frame.seed) activeFrameValues.set(change.id, change);
        }
      }
    }
  }
  for (const r of readings.values()) {
    if (r.lastAt !== null && cursor - r.lastAt > window.maxReadingAgeMs)
      r.value = null;
  }
  return [...readings.values()];
}
