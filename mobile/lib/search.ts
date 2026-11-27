import type { Plan } from '../data/plans';
import type { Exercise } from '../data/exercises';
import type { WorkoutRecord } from '../store/historySlice';

export type SearchItem =
  | { kind: 'plan'; plan: Plan }
  | { kind: 'exercise'; exercise: Exercise }
  | { kind: 'workout'; workout: WorkoutRecord };

// The text a query is matched against, lowercased.
function getSearchText(item: SearchItem): string {
  if (item.kind === 'plan') {
    return item.plan.name.toLowerCase();
  }
  if (item.kind === 'workout') {
    const names = item.workout.exercises.map((e) => e.name);
    return [item.workout.planName ?? 'Freestyle Workout', ...names]
      .join(' ')
      .toLowerCase();
  }
  const { name, muscle, secondary } = item.exercise;
  return [name, muscle, ...secondary].join(' ').toLowerCase();
}

function matchesChip(item: SearchItem, chip: string): boolean {
  if (chip === 'all') return true;
  if (chip === 'plans') return item.kind === 'plan' || item.kind === 'workout';
  if (chip === 'exercises') return item.kind === 'exercise';
  // anything else is a muscle name, e.g. 'chest'
  return item.kind === 'exercise' && item.exercise.muscle === chip;
}

export function filterItems(
  items: SearchItem[],
  query: string,
  chip: string,
): SearchItem[] {
  const q = query.trim().toLowerCase();
  return items.filter(
    (item) => matchesChip(item, chip) && getSearchText(item).includes(q),
  );
}