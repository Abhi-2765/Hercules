import type { TrackingType } from './exercises';

export type PlanExercise = {
  id: string;
  exerciseId: string;
  name: string;
  muscle: string;
  targetSets?: number;
  targetReps?: string;
  trackingType?: TrackingType;
};

export type Plan = {
  id: string;
  name: string;
  exerciseCount: number;
  lastUsedAt: string | null;
  exercises: PlanExercise[];
};

export const predefinedPlans: Plan[] = [
  {
    id: 'plan-day-1',
    name: 'Chest, Triceps',
    exerciseCount: 5,
    lastUsedAt: null,
    exercises: [
      { id: 'd1-1', exerciseId: 'e1', name: 'Flat Barbell Bench Press', muscle: 'CHEST', targetSets: 4, targetReps: '8-10', trackingType: 'weight_reps' },
      { id: 'd1-2', exerciseId: 'e2', name: 'Incline Dumbbell Press', muscle: 'CHEST', targetSets: 3, targetReps: '10-12', trackingType: 'weight_reps' },
      { id: 'd1-3', exerciseId: 'd1-cable-fly', name: 'Cable Fly', muscle: 'CHEST', targetSets: 3, targetReps: '12-15', trackingType: 'weight_reps' },
      { id: 'd1-4', exerciseId: 'e12', name: 'Tricep Dips', muscle: 'ARMS', targetSets: 3, targetReps: '10-12', trackingType: 'reps_only' },
      { id: 'd1-5', exerciseId: 'd1-overhead-tri', name: 'Overhead Tricep Extension', muscle: 'ARMS', targetSets: 3, targetReps: '12-15', trackingType: 'weight_reps' },
    ],
  },
  {
    id: 'plan-day-2',
    name: 'Back, Biceps',
    exerciseCount: 5,
    lastUsedAt: null,
    exercises: [
      { id: 'd2-1', exerciseId: 'd2-lat-pulldown', name: 'Lat Pulldown', muscle: 'BACK', targetSets: 4, targetReps: '8-10', trackingType: 'weight_reps' },
      { id: 'd2-2', exerciseId: 'e5', name: 'Barbell Row', muscle: 'BACK', targetSets: 4, targetReps: '8-10', trackingType: 'weight_reps' },
      { id: 'd2-3', exerciseId: 'd2-db-row', name: 'Single-Arm Dumbbell Row', muscle: 'BACK', targetSets: 3, targetReps: '10-12', trackingType: 'weight_reps' },
      { id: 'd2-4', exerciseId: 'e9', name: 'Barbell Curl', muscle: 'ARMS', targetSets: 3, targetReps: '10-12', trackingType: 'weight_reps' },
      { id: 'd2-5', exerciseId: 'd2-hammer-curl', name: 'Hammer Curl', muscle: 'ARMS', targetSets: 3, targetReps: '12-15', trackingType: 'weight_reps' },
    ],
  },
  {
    id: 'plan-day-3',
    name: 'Legs, Core',
    exerciseCount: 5,
    lastUsedAt: null,
    exercises: [
      { id: 'd3-1', exerciseId: 'e7', name: 'Barbell Squat', muscle: 'LEGS', targetSets: 4, targetReps: '8-10', trackingType: 'weight_reps' },
      { id: 'd3-2', exerciseId: 'd3-leg-press', name: 'Leg Press', muscle: 'LEGS', targetSets: 3, targetReps: '10-12', trackingType: 'weight_reps' },
      { id: 'd3-3', exerciseId: 'd3-calf-raise', name: 'Calf Raise', muscle: 'LEGS', targetSets: 4, targetReps: '15-20', trackingType: 'weight_reps' },
      { id: 'd3-4', exerciseId: 'e16', name: 'Plank', muscle: 'CORE', targetSets: 3, targetReps: '60 sec', trackingType: 'duration' },
      { id: 'd3-5', exerciseId: 'd3-hanging-leg', name: 'Hanging Leg Raise', muscle: 'CORE', targetSets: 3, targetReps: '15-20', trackingType: 'reps_only' },
    ],
  },
  {
    id: 'plan-day-4',
    name: 'Shoulders, Abs',
    exerciseCount: 5,
    lastUsedAt: null,
    exercises: [
      { id: 'd4-1', exerciseId: 'd4-ohp', name: 'Overhead Barbell Press', muscle: 'SHOULDERS', targetSets: 4, targetReps: '8-10', trackingType: 'weight_reps' },
      { id: 'd4-2', exerciseId: 'e3', name: 'Lateral Raise', muscle: 'SHOULDERS', targetSets: 3, targetReps: '12-15', trackingType: 'weight_reps' },
      { id: 'd4-3', exerciseId: 'd4-front-raise', name: 'Front Raise', muscle: 'SHOULDERS', targetSets: 3, targetReps: '12-15', trackingType: 'weight_reps' },
      { id: 'd4-4', exerciseId: 'd4-face-pull', name: 'Face Pull', muscle: 'SHOULDERS', targetSets: 3, targetReps: '12-15', trackingType: 'weight_reps' },
      { id: 'd4-5', exerciseId: 'd4-russian-twist', name: 'Russian Twist', muscle: 'CORE', targetSets: 3, targetReps: '20 (10/side)', trackingType: 'reps_only' },
    ],
  },
  {
    id: 'plan-day-5',
    name: 'Weak Points, Bodyweight',
    exerciseCount: 5,
    lastUsedAt: null,
    exercises: [
      { id: 'd5-1', exerciseId: 'e11', name: 'Pull-Up', muscle: 'BACK', targetSets: 3, targetReps: 'failure', trackingType: 'reps_only' },
      { id: 'd5-2', exerciseId: 'e10', name: 'Push-Up', muscle: 'CHEST', targetSets: 3, targetReps: 'failure', trackingType: 'reps_only' },
      { id: 'd5-3', exerciseId: 'd5-chin-up', name: 'Chin-Up', muscle: 'BACK', targetSets: 3, targetReps: 'failure', trackingType: 'reps_only' },
      { id: 'd5-4', exerciseId: 'e16', name: 'Plank', muscle: 'CORE', targetSets: 3, targetReps: '60 sec', trackingType: 'duration' },
      { id: 'd5-5', exerciseId: 'e7', name: 'Squats', muscle: 'LEGS', targetSets: 3, targetReps: 'failure', trackingType: 'reps_only' },
    ],
  },
];

export const samplePlans: Plan[] = predefinedPlans;

export function getPlanById(id: string): Plan | undefined {
  return predefinedPlans.find((p) => p.id === id);
}
