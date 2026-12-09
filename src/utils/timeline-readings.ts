import type { TimelineReading, TimelineWindow } from '@/api/reports-timeline';

export interface DisplayReading extends TimelineReading {
  changedAt: number | null;
  archived?: boolean;
}

export function replayTimeline(
  window: TimelineWindow,
  cursor: number
): DisplayReading[] {
  const readings = new Map<number, DisplayReading>();
  const frameIds = new Set<number>();
  let sampleIndex = 0;

  function applySamplesThrough(time: number): void {
    while (sampleIndex < window.legacySamples.length) {
      const sample = window.legacySamples[sampleIndex];
      if (Date.parse(sample.recordedAt) > time) break;
      sampleIndex++;
      if (sample.value === null) continue;

      readings.set(sample.variableId, {
        id: sample.variableId,
        name: sample.variableName,
        unit: sample.measurementUnit,
        isSystem: readings.get(sample.variableId)?.isSystem,
        value: sample.value,
        changedAt: null,
        archived: true
      });
    }
  }

  for (const frame of window.frames) {
    const at = Date.parse(frame.recordedAt);
    if (at > cursor) break;
    applySamplesThrough(at);

    if (frame.checkpoint) {
      const present = new Set(frame.changes.map(change => change.id));
      for (const id of frameIds) {
        if (!present.has(id)) {
          readings.delete(id);
          frameIds.delete(id);
        }
      }
    }

    for (const change of frame.changes) {
      if ('removed' in change) {
        readings.delete(change.id);
        frameIds.delete(change.id);
        continue;
      }

      frameIds.add(change.id);
      const previous = readings.get(change.id);
      const changed =
        previous?.value != null &&
        change.value != null &&
        change.value !== previous.value;
      readings.set(change.id, {
        ...change,
        value: change.value ?? previous?.value ?? null,
        changedAt: changed ? at : previous?.changedAt ?? null,
        archived: change.value === null && previous?.archived
      });
    }
  }

  applySamplesThrough(cursor);

  return [...readings.values()];
}
