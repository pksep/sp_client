import { describe, expect, test } from 'bun:test';
import { replayTimeline } from '../src/utils/timeline-readings.ts';

const variable = { id: 1, name: 'Давление', unit: 'number' };
const time = Date.parse('2026-12-03T08:05:00.000Z');
const iso = offset => new Date(time + offset).toISOString();

const window = {
  variables: [variable],
  events: [],
  actions: [],
  extraEvents: 0,
  maxReadingAgeMs: 15_000,
  legacySamples: [],
  frames: [
    {
      recordedAt: iso(0),
      checkpoint: true,
      changes: [{ ...variable, value: 0 }],
      changeCount: 0
    },
    {
      recordedAt: iso(2000),
      checkpoint: false,
      changes: [{ ...variable, value: 42 }],
      changeCount: 1
    },
    { recordedAt: iso(8000), checkpoint: false, changes: [], changeCount: 0 },
    {
      recordedAt: iso(10_000),
      checkpoint: false,
      changes: [{ id: 1, removed: true }],
      changeCount: 0
    },
    {
      recordedAt: iso(40_000),
      checkpoint: true,
      changes: [{ ...variable, value: 13 }],
      changeCount: 0
    }
  ]
};

describe('Воспроизведение показаний', () => {
  test('сохраняет нулевое значение до изменения и отмечает момент его записи', () => {
    expect(replayTimeline(window, time + 1999)[0]?.value).toBe(0);
    expect(replayTimeline(window, time + 2000)[0]).toMatchObject({
      value: 42,
      changedAt: time + 2000
    });
    expect(replayTimeline(window, time + 9000)[0]?.value).toBe(42);
  });

  test('учитывает удаление и восстанавливает показания только после новой записи', () => {
    expect(replayTimeline(window, time + 11_000)).toEqual([]);
    expect(replayTimeline(window, time + 30_000)[0]?.value).toBeNull();
    expect(replayTimeline(window, time + 40_000)[0]).toMatchObject({
      value: 13,
      changedAt: null
    });
  });
});
