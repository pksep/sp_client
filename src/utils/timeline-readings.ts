import type { TimelineReading, TimelineWindow } from '@/api/reports-timeline';

export const ARCHIVE_READING_MAX_AGE_MS = 1000;

export interface DisplayReading extends TimelineReading {
  changedAt: number | null;
  archived?: boolean;
}

export function replayTimeline(
  window: TimelineWindow,
  cursor: number
): DisplayReading[] {
  let readings = new Map<number, DisplayReading>();
  let lastFrameAt = -Infinity;
  let recorded = false;

  for (const frame of window.frames) {
    const at = Date.parse(frame.recordedAt);
    if (at > cursor) break;

    if (at - lastFrameAt > window.maxReadingAgeMs) {
      readings.clear();
      recorded = false;
    }

    const previous = readings;
    if (frame.checkpoint) {
      readings = new Map();
      recorded = true;
    }
    if (!recorded) continue;

    for (const change of frame.changes) {
      if ('removed' in change) {
        readings.delete(change.id);
        continue;
      }

      const prior = previous.get(change.id);
      const changedAt =
        prior?.value != null &&
        change.value !== null &&
        change.value !== prior.value
          ? at
          : prior?.changedAt ?? null;
      readings.set(change.id, { ...change, changedAt });
    }
    lastFrameAt = at;
  }

  if (cursor - lastFrameAt <= window.maxReadingAgeMs) {
    return [...readings.values()];
  }

  readings = new Map(
    window.variables.map(variable => [
      variable.id,
      { ...variable, value: null, changedAt: null }
    ])
  );
  for (const sample of window.legacySamples) {
    const at = Date.parse(sample.recordedAt);
    if (at > cursor) break;
    if (at < cursor - ARCHIVE_READING_MAX_AGE_MS || sample.value === null)
      continue;

    readings.set(sample.variableId, {
      id: sample.variableId,
      name: sample.variableName,
      unit: sample.measurementUnit,
      value: sample.value,
      changedAt: null,
      archived: true
    });
  }

  return [...readings.values()];
}
