import type { Plan } from '../data/plans';
import type { Exercise } from '../data/exercises';
import type { WorkoutRecord } from '../store/historySlice';

export type SearchItem =
  | { kind: 'plan'; plan: Plan }
  | { kind: 'exercise'; exercise: Exercise }
  | { kind: 'workout'; workout: WorkoutRecord };

const searchTextCache = new WeakMap<SearchItem, string>();

// The text a query is matched against, lowercased and cached per item.
function getSearchText(item: SearchItem): string {
  const cached = searchTextCache.get(item);
  if (cached !== undefined) return cached;

  let text: string;
  if (item.kind === 'plan') {
    text = item.plan.name.toLowerCase();
  } else if (item.kind === 'workout') {
    const names = item.workout.exercises.map((e) => e.name);
    text = [item.workout.planName ?? 'Freestyle Workout', ...names]
      .join(' ')
      .toLowerCase();
  } else {
    const { name, muscle, secondary } = item.exercise;
    text = [name, muscle, ...secondary].join(' ').toLowerCase();
  }

  searchTextCache.set(item, text);
  return text;
}

function getRelevanceScore(item: SearchItem, q: string): number {
  if (!q) return 0;

  if (item.kind === 'plan') {
    const name = item.plan.name.toLowerCase();
    if (name === q) return 100;
    if (name.startsWith(q)) return 85;
    return 60;
  }

  if (item.kind === 'workout') {
    return 50;
  }

  const name = item.exercise.name.toLowerCase();
  const primary = item.exercise.muscle.toLowerCase();
  const secondary = item.exercise.secondary.map((s) => s.toLowerCase());

  if (name === q) return 100;
  if (name.startsWith(q)) return 90;
  // Primary muscle exact/prefix match ranks above secondary muscle matches
  if (primary === q || primary.startsWith(q)) return 80;
  if (name.includes(` ${q}`)) return 75;
  if (name.includes(q)) return 65;
  if (primary.includes(q)) return 55;
  if (secondary.some((s) => s === q || s.startsWith(q))) return 40;
  return 20;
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
  const filtered = items.filter(
    (item) => matchesChip(item, chip) && getSearchText(item).includes(q),
  );

  if (!q) return filtered;

  return filtered
    .map((item, idx) => ({ item, idx, score: getRelevanceScore(item, q) }))
    .sort((a, b) => b.score - a.score || a.idx - b.idx)
    .map((entry) => entry.item);
}
