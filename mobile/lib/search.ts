import type { Plan } from '../data/plans';
import type { Exercise } from '../data/exercises';

export type SearchItem =
  | { kind: 'plan'; plan: Plan }
  | { kind: 'exercise'; exercise: Exercise };

// The text a query is matched against, lowercased.
function getSearchText(item: SearchItem): string {
  if (item.kind === 'plan') {
    return item.plan.name.toLowerCase();
  }
  const { name, muscle, secondary } = item.exercise;
  return [name, muscle, ...secondary].join(' ').toLowerCase();
}

function matchesChip(item: SearchItem, chip: string): boolean {
  if (chip === 'all') return true;
  if (chip === 'plans') return item.kind === 'plan';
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