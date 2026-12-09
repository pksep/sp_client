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
            firstValue: earlier.firstValue ?? item.firstValue,
            lastValue: item.lastValue ?? earlier.lastValue,
            lastValueAt: item.lastValueAt ?? earlier.lastValueAt,
            changes: (earlier.changes ?? 0) + (item.changes ?? 0),
            marks: [...earlier.marks, ...item.marks]
          }
        : item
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
export function timeOnMark(
  marks: TimelineMark[],
  at: number,
  minimumWidth: number
): number | undefined {
  let nearest: number | undefined;
  for (const [first, last] of marks) {
    if (
      at < first - minimumWidth / 6 ||
      at > Math.max(first + minimumWidth, last)
    )
      continue;
    const point = Math.abs(at - first) < Math.abs(at - last) ? first : last;
    if (nearest === undefined || Math.abs(point - at) < Math.abs(nearest - at))
      nearest = point;
  }

  return nearest;
}

export function activityLanes(
  activity: TimelineActivity | null,
  from: number,
  until: number,
  catalogue: TimelineVariable[] = []
): TimelineLane[] {
  function interval(started: string, ended: string | null): TimelineMark[] {
    const start = Math.max(from, Date.parse(started));
    const end = ended ? Math.min(until, Date.parse(ended)) : until;
    return end < start ? [] : [[start, end]];
  }

  const sessions = activity?.sessions ?? [];
  const modeLanes: TimelineLane[] = (['manual', 'auto'] as const).map(mode => ({
    name: mode === 'manual' ? 'Ручной режим' : 'Автоматический режим',
    color: mode === 'manual' ? '#218453' : '#7453a7',
    intervals: true,
    items: sessions
      .filter(s => s.mode === mode)
      .map(s => ({
        start: Date.parse(s.startedAt),
        end: s.endedAt ? Date.parse(s.endedAt) : until,
        label:
          s.name + ' · ' + (mode === 'manual' ? 'Ручной' : 'Автоматический'),
        sessionId: s.id
      })),
    marks: sessions
      .filter(s => s.mode === mode)
      .flatMap(s => interval(s.startedAt, s.endedAt))
  }));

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
    ...tracks.map(track => ({
      name: duplicates.has(track.name)
        ? track.name + ' №' + track.id
        : track.name,
      color: '#3775cd',
      marks: track.marks
    }))
  ];
}
