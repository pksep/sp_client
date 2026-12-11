import { describe, expect, test } from 'bun:test';
import { replayTimeline } from '../src/utils/timeline-readings.ts';
import {
  activityLanes,
  mergeTimelineActivity,
  markBounds,
  timeOnMark,
  timeOnSession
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
    expect(replayTimeline(window, time + 30_000)).toEqual([]);
    expect(replayTimeline(window, time + 40_000)[0]).toMatchObject({
      value: 13,
      changedAt: null
    });
  });
  test('отличает последнее известное показание от текущего после перерыва', () => {
    const source = {
      ...window,
      frames: [
        window.frames[0],
        { ...window.frames[1], recordedAt: iso(250) },
        { ...window.frames[0], recordedAt: iso(850) }
      ]
    };
    const valueAt = offset => replayTimeline(source, time + offset)[0]?.value;

    expect(valueAt(250)).toBe(42);
    expect(valueAt(849)).toBe(42);
    expect(valueAt(850)).toBe(0);
    expect(valueAt(15_850)).toBe(0);
    expect(replayTimeline(source, time + 86_400_000)[0]).toMatchObject({
      value: null,
      lastValue: 0,
      lastAt: time + 850
    });
  });

  test('пропускает пустые показания и учитывает время архивного замера', () => {
    const sample = offset => ({
      recordedAt: iso(offset),
      variableId: variable.id,
      variableName: variable.name,
      measurementUnit: variable.unit,
      value: 12
    });
    const source = {
      ...window,
      legacySamples: [sample(-100_000), sample(90_000)],
      frames: [
        window.frames[0],
        {
          ...window.frames[0],
          recordedAt: iso(60_000),
          changes: [{ ...variable, value: null }]
        }
      ]
    };
    expect(replayTimeline(source, time - 110_000)).toEqual([]);
    expect(replayTimeline(source, time - 1)[0]).toMatchObject({
      value: null,
      lastValue: 12,
      lastAt: time - 100_000,
      archived: true
    });
    expect(replayTimeline(source, time + 80_000)[0]).toMatchObject({
      value: null,
      unavailable: true,
      lastValue: 0,
      lastAt: time
    });
    expect(replayTimeline(source, time + 100_000)[0]).toMatchObject({
      value: 12,
      archived: true
    });
  });
});

test('две границы импульса между опросами видны на момент аварии и после неё', () => {
  const write = (offset, previous, value) => ({
    variableId: 1,
    name: variable.name,
    unit: variable.unit,
    at: iso(offset),
    previous,
    value,
    raw: false
  });
  const source = {
    ...window,
    frames: [window.frames[0], window.frames[2]],
    writes: [write(200, 0, 1), write(300, 1, 1), write(675, 1, 0)]
  };
  expect(replayTimeline(source, time + 199)[0]).toMatchObject({
    value: 0,
    changes: 0
  });
  expect(replayTimeline(source, time + 475)[0]).toMatchObject({
    previousValue: 0,
    value: 1,
    changes: 1
  });
  expect(replayTimeline(source, time + 8000)[0]).toMatchObject({
    previousValue: 0,
    value: 0,
    changes: 2
  });
  const singleWrite = { ...source, writes: [write(200, 0, 1)] };
  expect(replayTimeline(singleWrite, time + 8000)[0]).toMatchObject({
    value: 0,
    changes: 2
  });
});

test('пустой архивный образец не отменяет свежее измерение', () => {
  const sample = { variableId: 1, variableName: variable.name, measurementUnit: variable.unit };
  const source = { ...window, frames: [], legacySamples: [
    { ...sample, recordedAt: iso(0), value: 12 },
    { ...sample, recordedAt: iso(2000), value: null }
  ] };
  expect(replayTimeline(source, time + 3000)[0]).toMatchObject({ value: 12, lastAt: time });
  expect(replayTimeline(source, time + 16000)[0].value).toBeNull();
});

test('учитывает новую запись после одинакового показания предыдущей минуты', () => {
  const source = { ...window, frames: [-3000, -2000].map((offset, index) => ({
    recordedAt: iso(offset), checkpoint: true, changes: [{ ...variable, value: index }]
  })), writes: [{ variableId: 1, name: variable.name, at: iso(200), previous: 0, value: 1, raw: false }] };
  expect(replayTimeline(source, time + 475)[0]).toMatchObject({ changes: 1, previousValue: 0, value: 1 });
});

test('выбирает отметку по окрашенным пикселям у правого края', () => {
  expect(timeOnMark([[994, 994]], 992, 9, 992, ([first, last]) => markBounds(first, last, 1000, 9))).toBe(994);
});

test('совпавшие по времени опрос и запись учитываются один раз только при одинаковом переходе', () => {
  const frames = window.frames.slice(0, 2);
  const write = { variableId: 1, name: variable.name, value: 42, at: iso(2000), raw: false };
  const changes = previous => replayTimeline({
    ...window, frames, writes: [{ ...write, previous }]
  }, time + 2000)[0].changes;

  expect(changes(0)).toBe(1);
  expect(changes(7)).toBe(2);
});

test('разделяет перекрывающиеся сеансы и исключает невидимые из выбора', () => {
  const sessions = [[1,-1000,-1], [2,-500,900], [3,300,650]].map(([id,start,end]) => ({
    id, name: String(id), mode: 'manual', startedAt: iso(start), endedAt: iso(end)
  }));
  const manual = activityLanes({ sessions, variables: [] }, time, time + 1000)
    .filter(lane => lane.name === 'Ручной режим');
  expect(manual.map(lane => lane.items.map(item => item.sessionId))).toEqual([[2], [3]]);
  expect(manual[0].items[0].start).toBe(time);
});

test('выбирает ближайший сеанс под указателем внутри видимой отметки', () => {
  const lanes = [{ items: [
    { start: 5, end: 7, sessionId: 1 },
    { start: 8, end: 9, sessionId: 2 },
    { start: 16, end: 30, sessionId: 3 }
  ] }];
  const bounds = ([from, to]) => markBounds(from, to, 100, 9);

  expect(timeOnSession(lanes, 10, 10, bounds)).toBe(8);
  expect(timeOnSession(lanes, 16, 16, bounds)).toBe(16);
  expect(timeOnSession(lanes, 35, 35, bounds)).toBeUndefined();
});

describe('Дорожки суточного графика', () => {
  test('фильтрует только дорожки переменных и сохраняет номер одноимённого входа', () => {
    const catalogue = [{ id: 87, name: 'Вход А12' }, { id: 88, name: 'Вход А12' }];
    const activity = {
      sessions: [], events: [], variables: [{
        ...catalogue[1], firstValue: 0, lastValue: 0, changes: 2,
        marks: [[time + 100, time + 200]]
      }]
    };
    const all = activityLanes(activity, time, time + 1000, catalogue);
    const filtered = activityLanes(activity, time, time + 1000, catalogue, new Set([88]));

    expect(filtered).toEqual(all.filter(lane => lane.name !== 'Вход А12 №87'));
    expect(filtered.at(-1).name).toBe('Вход А12 №88');
    expect(activityLanes(activity, time, time + 1000, catalogue, new Set())).toEqual(all.slice(0, -2));
  });

  test('ограничивает сеансы периодом и рисует события и изменения отдельно', () => {
    const data = {
      variables: [
        { ...variable, marks: [[time + 500, time + 500]] },
        { id: 2, name: 'Без изменений', marks: [] }
      ],
      events: [[time + 100, time + 100]],
      sessions: [
        { mode: 'manual', startedAt: iso(-1000), endedAt: iso(900) },
        { mode: 'auto', startedAt: iso(300), endedAt: null }
      ]
    };
    const [manual, auto, runs, events, alarms, stable, changes] = activityLanes(
      data,
      time,
      time + 10000
    );
    expect(manual.marks).toEqual([[time, time + 900]]);
    expect(auto.marks).toEqual([[time + 300, time + 10000]]);
    expect(events.marks).toEqual([[time + 100, time + 100]]);
    expect(runs.marks).toEqual([]);
    expect(alarms.alarm).toBe(true);
    expect(changes.name).toBe('Давление');
    expect(changes.marks).toEqual([[time + 500, time + 500]]);
    expect(stable).toMatchObject({ name: 'Без изменений', marks: [] });
  });
});

test('попадание в короткую отметку фиксирует время реальной записи', () => {
  expect(timeOnMark([[100, 100]], 105, 9)).toBe(100);
  expect(
    timeOnMark(
      [
        [100, 105],
        [107, 107]
      ],
      108,
      9
    )
  ).toBe(107);
  expect(timeOnMark([[100, 101]], 150, 9)).toBeUndefined();
});

test('объединяет историю и сегодняшний день без повтора переходящего сеанса', () => {
  const session = { id: 7, startedAt: iso(-1000), endedAt: null };
  const first = {
    ...variable,
    firstValue: 3,
    lastValue: 0,
    lastValueAt: time - 100,
    changes: 1,
    marks: [[time - 100, time - 100]],
    lastAt: time - 100
  };
  const last = {
    ...variable,
    firstValue: 0,
    lastValue: 8,
    lastValueAt: time + 200,
    changes: 1,
    marks: [[time + 200, time + 200]],
    lastAt: time + 200
  };
  const archive = { ...first, id: 2, marks: [] };
  const before = {
    from: iso(-1000),
    variables: [first, archive],
    events: first.marks,
    sessions: [session]
  };
  const after = {
    from: iso(0),
    variables: [last],
    events: last.marks,
    sessions: [{ ...session, endedAt: iso(800) }]
  };

  const merged = mergeTimelineActivity(before, after);
  expect(merged.from).toBe(before.from);
  expect(merged.sessions).toEqual(after.sessions);
  expect(merged.variables).toEqual([
    {
      ...last,
      firstValue: 3,
      changes: 2,
      marks: [...first.marks, ...last.marks]
    },
    archive
  ]);
  expect(merged.events).toEqual([...first.marks, ...last.marks]);
  expect(before.variables[0].marks).toHaveLength(1);
});
