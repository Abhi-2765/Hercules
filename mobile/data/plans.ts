export type PlanExercise = {
  id: string;
  exerciseId: string;
  name: string;
  muscle: string;
};

export type Plan = {
  id: string;
  name: string;
  exerciseCount: number;
  lastUsedAt: string | null;
  exercises: PlanExercise[];
};

const daysAgo = (n: number) =>
  new Date(Date.now() - n * 86400000).toISOString();

export const samplePlans: Plan[] = [
  {
    id: '1',
    name: 'Heavy Push B',
    exerciseCount: 6,
    lastUsedAt: daysAgo(2),
    exercises: [
      { id: 'p1-1', exerciseId: 'e1', name: 'Barbell Bench Press', muscle: 'CHEST' },
      { id: 'p1-2', exerciseId: 'e2', name: 'Incline Dumbbell Press', muscle: 'UPPER CHEST' },
      { id: 'p1-3', exerciseId: 'e3', name: 'Standing Overhead Press', muscle: 'SHOULDERS' },
      { id: 'p1-4', exerciseId: 'e4', name: 'Lateral Cable Raise', muscle: 'DELTOIDS' },
      { id: 'p1-5', exerciseId: 'e5', name: 'Tricep Rope Pushdown', muscle: 'TRICEPS' },
      { id: 'p1-6', exerciseId: 'e6', name: 'Dips (Weighted)', muscle: 'CHEST & TRICEPS' },
    ],
  },
  {
    id: '2',
    name: 'Upper Body Hypertrophy',
    exerciseCount: 5,
    lastUsedAt: daysAgo(27),
    exercises: [
      { id: 'p2-1', exerciseId: 'e1', name: 'Incline DB Press', muscle: 'CHEST' },
      { id: 'p2-2', exerciseId: 'e5', name: 'Barbell Row', muscle: 'BACK' },
      { id: 'p2-3', exerciseId: 'e3', name: 'Lateral Cable Raise', muscle: 'SHOULDERS' },
      { id: 'p2-4', exerciseId: 'e4', name: 'Tricep Rope Pushdown', muscle: 'ARMS' },
      { id: 'p2-5', exerciseId: 'e2', name: 'Barbell Bench Press', muscle: 'CHEST' },
    ],
  },
];

export function getPlanById(id: string): Plan | undefined {
  return samplePlans.find((p) => p.id === id);
}
