export const MUSCLES = [
  'chest',
  'back',
  'legs',
  'shoulders',
  'arms',
] as const;

export type Muscle = (typeof MUSCLES)[number];

export type Exercise = {
  id: string;
  name: string;
  muscle: Muscle;
  secondary: string[]; // e.g. ['triceps', 'front delts']
};

export const exercises: Exercise[] = [
  { id: 'e1', name: 'Barbell Bench Press', muscle: 'chest', secondary: ['triceps', 'front delts'] },
  { id: 'e2', name: 'Incline DB Press', muscle: 'chest', secondary: ['upper chest', 'triceps'] },
  { id: 'e3', name: 'Lateral Cable Raise', muscle: 'shoulders', secondary: [] },
  { id: 'e4', name: 'Tricep Rope Pushdown', muscle: 'arms', secondary: [] },
  { id: 'e5', name: 'Barbell Row', muscle: 'back', secondary: ['biceps', 'rear delts'] },
  { id: 'e6', name: 'Romanian Deadlift', muscle: 'legs', secondary: ['hamstrings', 'glutes'] },
];