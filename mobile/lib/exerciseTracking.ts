import type {
  DistanceUnit,
  Exercise,
  TrackingType,
} from '../data/exercises';
import type { LoggedSet } from '../store/sessionSlice';

export type ExerciseTrackingInfo = {
  trackingType: TrackingType;
  distanceUnit: DistanceUnit;
};

export const TRACKING_TYPE_OPTIONS: {
  key: TrackingType;
  label: string;
  hint: string;
}[] = [
  { key: 'weight_reps', label: 'Weight + reps', hint: 'kg, reps' },
  { key: 'reps_only', label: 'Reps only', hint: 'reps (+ optional kg)' },
  { key: 'duration', label: 'Duration', hint: 'time (mm:ss)' },
  { key: 'distance_time', label: 'Distance + time', hint: 'km or m, mm:ss' },
];

export function resolveExerciseTracking(
  exerciseName: string,
  allExercises: Exercise[],
  override?: { trackingType?: TrackingType; distanceUnit?: DistanceUnit },
): ExerciseTrackingInfo {
  if (override?.trackingType) {
    return {
      trackingType: override.trackingType,
      distanceUnit: override.distanceUnit ?? 'km',
    };
  }
  const target = exerciseName.trim().toLowerCase();
  const match = allExercises.find(
    (e) => e.name.trim().toLowerCase() === target,
  );
  return {
    trackingType: match?.trackingType ?? 'weight_reps',
    distanceUnit: match?.distanceUnit ?? 'km',
  };
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computePaceSeconds(
  durationSec: number,
  distance: number,
  unit: DistanceUnit,
): number {
  if (distance <= 0 || durationSec <= 0) return 0;
  return unit === 'm'
    ? (durationSec / distance) * 100
    : durationSec / distance;
}

export type WeightUnit = 'kg' | 'lb';

const LB_PER_KG = 2.20462262;

export function toDisplayWeight(kg: number, unit: WeightUnit = 'kg'): number {
  const val = unit === 'lb' ? kg * LB_PER_KG : kg;
  return Math.round(val * 10) / 10;
}

export function toStorageKg(val: number, unit: WeightUnit = 'kg'): number {
  const kg = unit === 'lb' ? val / LB_PER_KG : val;
  return Math.round(kg * 100) / 100;
}

export function formatNumber(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  if (Number.isInteger(rounded)) {
    return rounded.toLocaleString('en-US');
  }
  return rounded.toFixed(1);
}

export function formatSetSummary(
  set: LoggedSet,
  trackingType: TrackingType,
  distanceUnit: DistanceUnit = 'km',
  unit: WeightUnit = 'kg',
): string {
  switch (trackingType) {
    case 'weight_reps':
      return `${formatNumber(toDisplayWeight(set.weight ?? 0, unit))} ${unit} × ${set.reps ?? 0}`;
    case 'reps_only': {
      const base = `${set.reps ?? 0} reps`;
      return set.weight && set.weight > 0
        ? `${base} (+${formatNumber(toDisplayWeight(set.weight, unit))} ${unit})`
        : base;
    }
    case 'duration':
      return formatDuration(set.durationSec ?? 0);
    case 'distance_time':
      return `${formatNumber(set.distance ?? 0)} ${distanceUnit} · ${formatDuration(set.durationSec ?? 0)}`;
  }
}

export function getBestSet(
  sets: LoggedSet[],
  trackingType: TrackingType,
  distanceUnit: DistanceUnit = 'km',
): LoggedSet | undefined {
  if (sets.length === 0) return undefined;
  let best = sets[0];

  for (let i = 1; i < sets.length; i++) {
    const s = sets[i];
    if (trackingType === 'weight_reps') {
      const sw = s.weight ?? 0;
      const bw = best.weight ?? 0;
      if (sw > bw || (sw === bw && (s.reps ?? 0) > (best.reps ?? 0))) {
        best = s;
      }
    } else if (trackingType === 'reps_only') {
      const sw = s.weight ?? 0;
      const bw = best.weight ?? 0;
      const sr = s.reps ?? 0;
      const br = best.reps ?? 0;
      if (sr > br || (sr === br && sw > bw)) {
        best = s;
      }
    } else if (trackingType === 'duration') {
      if ((s.durationSec ?? 0) > (best.durationSec ?? 0)) {
        best = s;
      }
    } else if (trackingType === 'distance_time') {
      const sd = s.distance ?? 0;
      const bd = best.distance ?? 0;
      if (
        sd > bd ||
        (sd === bd &&
          computePaceSeconds(s.durationSec ?? 0, sd, distanceUnit) <
            computePaceSeconds(best.durationSec ?? 0, bd, distanceUnit))
      ) {
        best = s;
      }
    }
  }

  return best;
}
