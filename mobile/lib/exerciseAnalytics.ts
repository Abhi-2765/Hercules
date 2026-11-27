import type { WorkoutRecord } from '../store/historySlice';
import type { LoggedSet } from '../store/sessionSlice';

export type MetricKey = 'maxWeight' | 'volume' | 'estimated1RM';
export type RangeKey = '1M' | '3M' | '1Y' | 'ALL';

export type ExerciseSessionPoint = {
  id: string;
  startedAt: number;
  maxWeight: number;
  volume: number;
  estimated1RM: number;
  bestSet: { weight: number; reps: number };
  setCount: number;
  sets: LoggedSet[];
};

export const METRIC_OPTIONS: {
  key: MetricKey;
  label: string;
  description: string;
  unit: string;
}[] = [
  {
    key: 'maxWeight',
    label: 'Max Weight',
    description: 'Heaviest weight you lifted',
    unit: 'kg',
  },
  {
    key: 'volume',
    label: 'Volume',
    description: 'Total weight moved (weight × reps)',
    unit: 'kg',
  },
  {
    key: 'estimated1RM',
    label: 'Estimated 1RM',
    description: 'Estimated max for 1 rep',
    unit: 'kg',
  },
];

export const RANGE_OPTIONS: RangeKey[] = ['1M', '3M', '1Y', 'ALL'];

const DAY_MS = 86400000;

export function getMetricValue(point: ExerciseSessionPoint, metric: MetricKey): number {
  return point[metric];
}

export function formatMetricValue(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  if (Number.isInteger(rounded)) {
    return rounded.toLocaleString('en-US');
  }
  return rounded.toFixed(1);
}

export function formatShortDate(ts: number): string {
  return new Date(ts).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatAxisDate(ts: number): string {
  const d = new Date(ts);
  const day = d.getDate();
  const month = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  return `${day} ${month}`;
}

export function formatDelta(
  current: number,
  previous?: number,
): { text: string; tone: 'positive' | 'negative' | 'neutral' } {
  if (previous === undefined) {
    return { text: 'Baseline session', tone: 'neutral' };
  }
  const diff = Math.round((current - previous) * 10) / 10;
  if (diff === 0) {
    return { text: '— 0 kg (0.0%)', tone: 'neutral' };
  }
  const pct = previous > 0 ? Math.abs((diff / previous) * 100).toFixed(1) : '0.0';
  const sign = diff > 0 ? '+' : '-';
  const arrow = diff > 0 ? '↑' : '↓';
  return {
    text: `${arrow} ${sign}${formatMetricValue(Math.abs(diff))} kg (${sign}${pct}%)`,
    tone: diff > 0 ? 'positive' : 'negative',
  };
}

export function getExerciseSessions(
  history: WorkoutRecord[],
  exerciseName: string,
): ExerciseSessionPoint[] {
  const target = exerciseName.trim().toLowerCase();
  const points: ExerciseSessionPoint[] = [];

  for (const record of history) {
    const match = record.exercises.find(
      (ex) => ex.name.trim().toLowerCase() === target && ex.sets.length > 0,
    );
    if (!match) continue;

    let maxWeight = 0;
    let volume = 0;
    let estimated1RM = 0;
    let bestSet = match.sets[0];

    for (const set of match.sets) {
      if (set.weight > maxWeight) maxWeight = set.weight;
      volume += set.weight * set.reps;
      const e1rm = set.reps === 1 ? set.weight : set.weight * (1 + set.reps / 30);
      if (e1rm > estimated1RM) estimated1RM = e1rm;

      if (
        set.weight > bestSet.weight ||
        (set.weight === bestSet.weight && set.reps > bestSet.reps)
      ) {
        bestSet = set;
      }
    }

    points.push({
      id: record.id,
      startedAt: record.startedAt,
      maxWeight: Math.round(maxWeight * 10) / 10,
      volume: Math.round(volume),
      estimated1RM: Math.round(estimated1RM * 10) / 10,
      bestSet,
      setCount: match.sets.length,
      sets: match.sets,
    });
  }

  return points.sort((a, b) => a.startedAt - b.startedAt);
}

export function filterByRange(
  sessions: ExerciseSessionPoint[],
  range: RangeKey,
  now = Date.now(),
): ExerciseSessionPoint[] {
  if (range === 'ALL') return sessions;
  const days = range === '1M' ? 30 : range === '3M' ? 90 : 365;
  const cutoff = now - days * DAY_MS;
  return sessions.filter((s) => s.startedAt >= cutoff);
}
