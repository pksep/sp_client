import { describe, expect, test } from 'bun:test';
import { replayTimeline } from '../src/utils/timeline-readings.ts';
import {
  overviewSeries,
  readingSeries
} from '../src/utils/report-timeline-chart.ts';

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

describe('Графики отчёта', () => {
  test('показывает короткое изменение и обрыв связи в момент записи', () => {
    const source = {
      ...window,
      frames: [
        window.frames[0],
        { ...window.frames[1], recordedAt: iso(250) },
        { ...window.frames[0], recordedAt: iso(850) }
      ]
    };
    const { data } = readingSeries(
      source,
      variable.id,
      variable.name,
      time,
      time + 20_000
    );
    const values = new Map(data);

    expect(values.get(time + 250)).toBe(42);
    expect(values.get(time + 849)).toBe(42);
    expect(values.get(time + 850)).toBe(0);
    expect(values.get(time + 15_850)).toBe(0);
    expect(values.get(time + 15_851)).toBeNull();
  });

  test('учитывает сеанс с предыдущих суток и точное время выхода', () => {
    const source = {
      bucketMs: 600_000,
      buckets: [{ bucket: 0, variables: 3, actions: 1 }],
      sessions: [
        { startedAt: iso(-1000), endedAt: iso(900) },
        { startedAt: iso(300), endedAt: null }
      ]
    };
    const [changes, actions, sessions] = overviewSeries(
      source,
      time,
      time + 10_000
    );

    expect(changes.data[0]).toEqual([time, 3]);
    expect(actions.data[0]).toEqual([time, 1]);
    expect(sessions.data).toEqual([
      [time, 1],
      [time + 300, 2],
      [time + 900, 1],
      [time + 10_000, 1]
    ]);
  });
});
