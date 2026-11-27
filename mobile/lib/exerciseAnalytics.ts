import type { DistanceUnit, TrackingType } from '../data/exercises';
import type { WorkoutRecord } from '../store/historySlice';
import type { LoggedSet } from '../store/sessionSlice';
import {
  computePaceSeconds,
  formatDuration,
  formatNumber,
  getBestSet,
} from './exerciseTracking';

export type MetricKey =
  | 'maxWeight'
  | 'volume'
  | 'estimated1RM'
  | 'maxReps'
  | 'totalReps'
  | 'maxExtraWeight'
  | 'longestTime'
  | 'totalTime'
  | 'longestDistance'
  | 'fastestPace'
  | 'totalDistance';

export type RangeKey = '1M' | '3M' | '1Y' | 'ALL';

export type MetricOption = {
  key: MetricKey;
  label: string;
  description: string;
  unit: string;
  isDuration?: boolean;
  lowerIsBetter?: boolean;
};

export type ExerciseSessionPoint = {
  id: string;
  startedAt: number;
  metrics: Record<MetricKey, number>;
  bestSet: LoggedSet;
  setCount: number;
  sets: LoggedSet[];
};

export const METRIC_OPTIONS: MetricOption[] = [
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

export function getMetricOptions(
  trackingType: TrackingType,
  distanceUnit: DistanceUnit = 'km',
  hasWeightedSets = false,
): MetricOption[] {
  switch (trackingType) {
    case 'weight_reps':
      return METRIC_OPTIONS;
    case 'reps_only': {
      const opts: MetricOption[] = [
        {
          key: 'maxReps',
          label: 'Max Reps',
          description: 'Most reps in a single set',
          unit: 'reps',
        },
        {
          key: 'totalReps',
          label: 'Total Reps',
          description: 'Total reps completed in session',
          unit: 'reps',
        },
      ];
      if (hasWeightedSets) {
        opts.push({
          key: 'maxExtraWeight',
          label: 'Max Extra Weight',
          description: 'Heaviest added weight used',
          unit: 'kg',
        });
      }
      return opts;
    }
    case 'duration':
      return [
        {
          key: 'longestTime',
          label: 'Longest Time',
          description: 'Longest single hold or interval',
          unit: '',
          isDuration: true,
        },
        {
          key: 'totalTime',
          label: 'Total Time',
          description: 'Combined time across all sets',
          unit: '',
          isDuration: true,
        },
      ];
    case 'distance_time':
      return [
        {
          key: 'longestDistance',
          label: 'Longest Distance',
          description: 'Longest single distance logged',
          unit: distanceUnit,
        },
        {
          key: 'fastestPace',
          label: 'Fastest Pace',
          description:
            distanceUnit === 'm'
              ? 'Fastest pace per 100m'
              : 'Fastest pace per km',
          unit: distanceUnit === 'm' ? '/100m' : '/km',
          isDuration: true,
          lowerIsBetter: true,
        },
        {
          key: 'totalDistance',
          label: 'Total Distance',
          description: 'Combined distance across all sets',
          unit: distanceUnit,
        },
      ];
  }
}

export const RANGE_OPTIONS: RangeKey[] = ['1M', '3M', '1Y', 'ALL'];

const DAY_MS = 86400000;

export function getMetricValue(
  point: ExerciseSessionPoint,
  metric: MetricKey,
): number {
  return point.metrics[metric] ?? 0;
}

export function formatMetricValue(
  value: number,
  metricMeta?: Pick<MetricOption, 'isDuration'>,
): string {
  if (metricMeta?.isDuration) {
    return formatDuration(value);
  }
  return formatNumber(value);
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
  metricMeta?: Pick<MetricOption, 'unit' | 'isDuration' | 'lowerIsBetter'>,
): { text: string; tone: 'positive' | 'negative' | 'neutral' } {
  if (previous === undefined) {
    return { text: 'Baseline session', tone: 'neutral' };
  }
  const diff = Math.round((current - previous) * 10) / 10;
  const unitSuffix = metricMeta?.unit ? ` ${metricMeta.unit}` : '';
  if (diff === 0) {
    return {
      text: metricMeta?.isDuration
        ? `— 00:00${unitSuffix} (0.0%)`
        : `— 0${unitSuffix} (0.0%)`,
      tone: 'neutral',
    };
  }
  const pct = previous > 0 ? Math.abs((diff / previous) * 100).toFixed(1) : '0.0';
  const sign = diff > 0 ? '+' : '-';
  const arrow = diff > 0 ? '↑' : '↓';
  const formattedAbs = metricMeta?.isDuration
    ? formatDuration(Math.abs(diff))
    : formatNumber(Math.abs(diff));
  const improved = metricMeta?.lowerIsBetter ? diff < 0 : diff > 0;
  return {
    text: `${arrow} ${sign}${formattedAbs}${unitSuffix} (${sign}${pct}%)`,
    tone: improved ? 'positive' : 'negative',
  };
}

export function getExerciseSessions(
  history: WorkoutRecord[],
  exerciseName: string,
  trackingType: TrackingType = 'weight_reps',
  distanceUnit: DistanceUnit = 'km',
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
    let maxReps = 0;
    let totalReps = 0;
    let maxExtraWeight = 0;
    let longestTime = 0;
    let totalTime = 0;
    let longestDistance = 0;
    let totalDistance = 0;
    let fastestPace = Infinity;

    for (const set of match.sets) {
      const w = set.weight ?? 0;
      const r = set.reps ?? 0;
      const dSec = set.durationSec ?? 0;
      const dist = set.distance ?? 0;

      if (w > maxWeight) maxWeight = w;
      if (w > maxExtraWeight) maxExtraWeight = w;
      volume += w * r;
      if (r > 0 && w > 0) {
        const e1rm = r === 1 ? w : w * (1 + r / 30);
        if (e1rm > estimated1RM) estimated1RM = e1rm;
      }

      if (r > maxReps) maxReps = r;
      totalReps += r;

      if (dSec > longestTime) longestTime = dSec;
      totalTime += dSec;

      if (dist > longestDistance) longestDistance = dist;
      totalDistance += dist;

      const pace = computePaceSeconds(dSec, dist, distanceUnit);
      if (pace > 0 && pace < fastestPace) {
        fastestPace = pace;
      }
    }

    const bestSet =
      getBestSet(match.sets, trackingType, distanceUnit) ?? match.sets[0];

    points.push({
      id: record.id,
      startedAt: record.startedAt,
      metrics: {
        maxWeight: Math.round(maxWeight * 10) / 10,
        volume: Math.round(volume),
        estimated1RM: Math.round(estimated1RM * 10) / 10,
        maxReps,
        totalReps,
        maxExtraWeight: Math.round(maxExtraWeight * 10) / 10,
        longestTime: Math.round(longestTime),
        totalTime: Math.round(totalTime),
        longestDistance: Math.round(longestDistance * 100) / 100,
        fastestPace: fastestPace === Infinity ? 0 : Math.round(fastestPace),
        totalDistance: Math.round(totalDistance * 100) / 100,
      },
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
