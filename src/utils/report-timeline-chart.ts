import type { TimelineActivity, TimelineMark } from '@/api/reports-timeline';

export interface TimelineLane {
  name: string;
  color: string;
  marks: TimelineMark[];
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
      earlier ? { ...item, marks: [...earlier.marks, ...item.marks] } : item
    );
  }
  const sessions = new Map(history.sessions.map(item => [item.id, item]));
  for (const session of today.sessions) sessions.set(session.id, session);

  return {
    from: history.from,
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
  until: number
): TimelineLane[] {
  const sessions: TimelineMark[] = [];
  const events: TimelineMark[] = [...(activity?.events ?? [])];
  for (const session of activity?.sessions ?? []) {
    const start = Date.parse(session.startedAt);
    const end = session.endedAt ? Date.parse(session.endedAt) : until;
    if (start > until || end < from) continue;
    sessions.push([Math.max(from, start), Math.min(until, end)]);
    if (start >= from) events.push([start, start]);
    if (session.endedAt && end >= from && end <= until) events.push([end, end]);
  }

  const tracks = (activity?.variables ?? [])
    .filter(variable => variable.marks.length)
    .sort(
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
    { name: 'Сеансы', color: '#218453', marks: sessions },
    { name: 'События', color: '#b86a12', marks: events },
    ...tracks.map(track => ({
      name: duplicates.has(track.name)
        ? track.name + ' №' + track.id
        : track.name,
      color: '#3775cd',
      marks: track.marks
    }))
  ];
}
