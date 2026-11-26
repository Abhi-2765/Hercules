export function formatLastUsed(iso: string | null): string {
  if (!iso) return 'Not used yet';
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return 'Last used today';
  if (days === 1) return 'Last used yesterday';
  if (days < 7) return `Last used ${days} days ago`;
  const date = new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  return `Last used ${date}`;
}

export function formatExerciseCount(count: number): string {
  return `${count} exercise${count === 1 ? '' : 's'}`;
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}