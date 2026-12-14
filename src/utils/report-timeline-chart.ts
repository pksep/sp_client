import type {
  TimelineActivity,
  TimelineMark,
  TimelineVariable
} from '@/api/reports-timeline';

export interface TimelineLane {
  name: string;
  color: string;
  marks: TimelineMark[];
  intervals?: boolean;
  alarm?: boolean;
  items?: Array<{
    start: number;
    end: number;
    label: string;
    sessionId?: number;
  }>;
}

export function mergeTimelineActivity(
  history: TimelineActivity,
  today: TimelineActivity
): TimelineActivity {
  const variables = new Map(history.variables.map(item => [item.id, item]));
  for (const item of today.variables) {
    const earlier = variables.get(item.id);
    variables.set(
      item.id,
      earlier
        ? {
            ...item,
            firstValue: earlier.firstValue,
            lastValue: item.lastValue ?? earlier.lastValue,
            lastValueAt: item.lastValueAt ?? earlier.lastValueAt,
            changes: (earlier.changes ?? 0) + (item.changes ?? 0),
            marks: [...earlier.marks, ...item.marks]
          }
        : { ...item, firstValue: null }
    );
  }
  const sessions = new Map(history.sessions.map(item => [item.id, item]));
  for (const session of today.sessions) sessions.set(session.id, session);

  return {
    from: history.from,
    alarms: [...new Set([...(history.alarms ?? []), ...(today.alarms ?? [])])],
    runs: [
      ...new Map(
        [...(history.runs ?? []), ...(today.runs ?? [])].map(run => [
          run.id,
          run
        ])
      ).values()
    ],
    variables: [...variables.values()],
    events: [...history.events, ...today.events],
    sessions: [...sessions.values()].sort(
      (a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt) || a.id - b.id
    )
  };
}

// A brief change can be narrower than a pixel. Clicking its visible mark selects a recorded timestamp.
export function markBounds(start: number, end: number, width: number, minimum: number): TimelineMark {
  const left = Math.min(width - minimum, Math.floor(start));

  return [left, Math.max(left + minimum, end)];
}

export function timeOnMark(
  marks: TimelineMark[],
  at: number,
  minimumWidth: number,
  pixel = at,
  bounds: (mark: TimelineMark) => TimelineMark | null = ([start, end]) =>
    markBounds(start, end, Infinity, minimumWidth)
): number | undefined {
  let nearest: number | undefined;
  for (const mark of marks) {
    const extent = bounds(mark);
    if (!extent || pixel < extent[0] || pixel >= extent[1]) continue;

    const [first, last] = mark;
    const point = Math.abs(at - first) < Math.abs(at - last) ? first : last;
    if (nearest === undefined || Math.abs(point - at) < Math.abs(nearest - at)) nearest = point;
  }

  return nearest;
}

export function timeOnSession(
  lanes: TimelineLane[],
  time: number,
  pixel: number,
  bounds: (mark: TimelineMark) => TimelineMark | null
): number | undefined {
  let nearest: number | undefined;
  for (const lane of lanes) {
    for (const item of lane.items ?? []) {
      if (item.sessionId === undefined) continue;

      const extent = bounds([item.start, item.end]);
      if (!extent || pixel < extent[0] || pixel >= extent[1]) continue;

      const last = Math.max(item.start, item.end - 1);
      const point = Math.max(item.start, Math.min(time, last));
      if (nearest === undefined || Math.abs(time - point) < Math.abs(time - nearest))
        nearest = point;
    }
  }

  return nearest;
}

export function activityLanes(
  activity: TimelineActivity | null,
  from: number,
  until: number,
  catalogue: TimelineVariable[] = [],
  visibleVariables?: ReadonlySet<number>
): TimelineLane[] {
  function interval(started: string, ended: string | null): TimelineMark[] {
    if (ended && Date.parse(started) < from && Date.parse(ended) <= from) return [];

    const start = Math.max(from, Date.parse(started));
    const end = ended ? Math.min(until, Date.parse(ended)) : until;
    return end < start ? [] : [[start, end]];
  }

  const sessions = activity?.sessions ?? [];
  const modeLanes = (['manual', 'auto'] as const).flatMap(mode => {
    const name = mode === 'manual' ? 'Ручной режим' : 'Автоматический режим';
    const makeLane = (): TimelineLane => ({
      name, color: mode === 'manual' ? '#218453' : '#7453a7',
      intervals: true, marks: [], items: []
    });
    const lanes = [makeLane()];
    for (const session of sessions.filter(item => item.mode === mode)
      .sort((left, right) => Date.parse(left.startedAt) - Date.parse(right.startedAt) || left.id - right.id)) {
      const [mark] = interval(session.startedAt, session.endedAt);
      if (!mark) continue;

      let lane = lanes.find(row => !row.marks.length || row.marks[row.marks.length - 1][1] <= mark[0]);
      if (!lane) {
        lane = makeLane();
        lanes.push(lane);
      }

      lane.marks.push(mark);
      lane.items?.push({
        start: mark[0], end: mark[1], label: session.name + ' · ' + name, sessionId: session.id
      });
    }

    return lanes;
  });

  const byId = new Map<number, TimelineVariable & { marks: TimelineMark[] }>(
    catalogue.map(variable => [variable.id, { ...variable, marks: [] }])
  );
  for (const track of activity?.variables ?? []) byId.set(track.id, track);

  const tracks = [...byId.values()].sort(
    (a, b) =>
      a.name.localeCompare(b.name, 'ru', { numeric: true }) || a.id - b.id
  );
  const names = new Set<string>();
  const duplicates = new Set<string>();
  for (const track of tracks) {
    if (names.has(track.name)) duplicates.add(track.name);
    names.add(track.name);
  }

  // Сохраняем номер одноимённых входов даже если на графике остался один из них.
  const shown = visibleVariables
    ? tracks.filter(track => visibleVariables.has(track.id))
    : tracks;

  return [
    ...modeLanes,
    {
      name: 'Циклы',
      color: '#476882',
      items: (activity?.runs ?? []).map(r => ({
        start: Date.parse(r.startedAt),
        end: r.endedAt ? Date.parse(r.endedAt) : until,
        label: r.cycleName + ' · №' + r.id
      })),
      intervals: true,
      marks: (activity?.runs ?? []).flatMap(r =>
        interval(r.startedAt, r.endedAt)
      )
    },
    { name: 'События', color: '#b86a12', marks: activity?.events ?? [] },
    {
      name: 'Аварии',
      alarm: true,
      color: '#c32738',
      marks: (activity?.alarms ?? []).map(at => [at, at])
    },
    ...shown.map(track => ({
      name: duplicates.has(track.name)
        ? track.name + ' №' + track.id
        : track.name,
      color: '#3775cd',
      marks: track.marks
    }))
  ];
}
