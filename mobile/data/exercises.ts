import freeExercises from './freeExercises.json';

export const MUSCLES = [
  'chest',
  'back',
  'legs',
  'shoulders',
  'arms',
  'core',
  'cardio',
] as const;

export type Muscle = (typeof MUSCLES)[number];

export type TrackingType =
  | 'weight_reps'
  | 'reps_only'
  | 'duration'
  | 'distance_time';

export type DistanceUnit = 'km' | 'm';

export type Exercise = {
  id: string;
  name: string;
  muscle: Muscle;
  secondary: string[]; // up to 2 secondary muscles (3 muscles total max)
  trackingType?: TrackingType; // defaults to 'weight_reps'
  distanceUnit?: DistanceUnit; // defaults to 'km' for distance_time
  images?: string[]; // relative paths in yuhonas/free-exercise-db
  isCustom?: boolean;
};

const coreExercises: Exercise[] = [
  // Weight + reps
  { id: 'e1', name: 'Barbell Bench Press', muscle: 'chest', secondary: ['triceps', 'shoulders'], trackingType: 'weight_reps', images: ['Barbell_Bench_Press_-_Medium_Grip/0.jpg', 'Barbell_Bench_Press_-_Medium_Grip/1.jpg'] },
  { id: 'e2', name: 'Incline DB Press', muscle: 'chest', secondary: ['shoulders', 'triceps'], trackingType: 'weight_reps', images: ['Incline_Dumbbell_Press/0.jpg', 'Incline_Dumbbell_Press/1.jpg'] },
  { id: 'e3', name: 'Lateral Cable Raise', muscle: 'shoulders', secondary: [], trackingType: 'weight_reps', images: ['Side_Lateral_Raise/0.jpg', 'Side_Lateral_Raise/1.jpg'] },
  { id: 'e4', name: 'Tricep Rope Pushdown', muscle: 'arms', secondary: [], trackingType: 'weight_reps', images: ['Triceps_Pushdown/0.jpg', 'Triceps_Pushdown/1.jpg'] },
  { id: 'e5', name: 'Barbell Row', muscle: 'back', secondary: ['biceps', 'shoulders'], trackingType: 'weight_reps', images: ['Bent_Over_Barbell_Row/0.jpg', 'Bent_Over_Barbell_Row/1.jpg'] },
  { id: 'e6', name: 'Romanian Deadlift', muscle: 'legs', secondary: ['hamstrings', 'glutes'], trackingType: 'weight_reps', images: ['Romanian_Deadlift/0.jpg', 'Romanian_Deadlift/1.jpg'] },
  { id: 'e7', name: 'Squat', muscle: 'legs', secondary: ['quads', 'glutes'], trackingType: 'weight_reps', images: ['Barbell_Squat/0.jpg', 'Barbell_Squat/1.jpg'] },
  { id: 'e8', name: 'Deadlift', muscle: 'back', secondary: ['hamstrings', 'glutes'], trackingType: 'weight_reps', images: ['Barbell_Deadlift/0.jpg', 'Barbell_Deadlift/1.jpg'] },
  { id: 'e9', name: 'Bicep Curls', muscle: 'arms', secondary: ['forearms'], trackingType: 'weight_reps', images: ['Barbell_Curl/0.jpg', 'Barbell_Curl/1.jpg'] },

  // Reps only (optional extra weight)
  { id: 'e10', name: 'Push-ups', muscle: 'chest', secondary: ['triceps', 'shoulders'], trackingType: 'reps_only', images: ['Pushups/0.jpg', 'Pushups/1.jpg'] },
  { id: 'e11', name: 'Pull-ups', muscle: 'back', secondary: ['biceps', 'lats'], trackingType: 'reps_only', images: ['Pullups/0.jpg', 'Pullups/1.jpg'] },
  { id: 'e12', name: 'Dips', muscle: 'chest', secondary: ['triceps', 'shoulders'], trackingType: 'reps_only', images: ['Dips_-_Triceps_Version/0.jpg', 'Dips_-_Triceps_Version/1.jpg'] },
  { id: 'e13', name: 'Sit-ups', muscle: 'core', secondary: [], trackingType: 'reps_only', images: ['3_4_Sit-Up/0.jpg', '3_4_Sit-Up/1.jpg'] },
  { id: 'e14', name: 'Lunges', muscle: 'legs', secondary: ['glutes', 'quads'], trackingType: 'reps_only', images: ['Dumbbell_Lunges/0.jpg', 'Dumbbell_Lunges/1.jpg'] },
  { id: 'e15', name: 'Burpees', muscle: 'cardio', secondary: ['chest', 'legs'], trackingType: 'reps_only' },

  // Duration
  { id: 'e16', name: 'Plank', muscle: 'core', secondary: ['shoulders'], trackingType: 'duration', images: ['Plank/0.jpg', 'Plank/1.jpg'] },
  { id: 'e17', name: 'Dead Hang', muscle: 'back', secondary: ['forearms'], trackingType: 'duration' },
  { id: 'e18', name: 'L-sit', muscle: 'core', secondary: ['arms'], trackingType: 'duration' },
  { id: 'e19', name: 'Skipping', muscle: 'cardio', secondary: ['calves'], trackingType: 'reps_only', images: ['Rope_Jumping/0.jpg', 'Rope_Jumping/1.jpg'] },
  { id: 'e20', name: 'Stair Climbing', muscle: 'cardio', secondary: ['legs'], trackingType: 'duration', images: ['Stairmaster/0.jpg', 'Stairmaster/1.jpg'] },

  // Distance + time
  { id: 'e21', name: 'Running', muscle: 'cardio', secondary: ['legs'], trackingType: 'distance_time', distanceUnit: 'km', images: ['Running_Treadmill/0.jpg', 'Running_Treadmill/1.jpg'] },
  { id: 'e22', name: 'Walking', muscle: 'cardio', secondary: ['legs'], trackingType: 'distance_time', distanceUnit: 'km', images: ['Walking_Treadmill/0.jpg', 'Walking_Treadmill/1.jpg'] },
  { id: 'e23', name: 'Cycling', muscle: 'cardio', secondary: ['legs'], trackingType: 'distance_time', distanceUnit: 'km', images: ['Bicycling/0.jpg', 'Bicycling/1.jpg'] },
  { id: 'e24', name: 'Rowing', muscle: 'cardio', secondary: ['back', 'arms'], trackingType: 'distance_time', distanceUnit: 'km', images: ['Rowing_Stationary/0.jpg', 'Rowing_Stationary/1.jpg'] },
  { id: 'e25', name: 'Swimming', muscle: 'cardio', secondary: ['back', 'shoulders'], trackingType: 'distance_time', distanceUnit: 'm' },
];

const seenNames = new Set(
  coreExercises.map((e) => e.name.trim().toLowerCase()),
);

export const exercises: Exercise[] = [
  ...coreExercises,
  ...(freeExercises as Exercise[]).filter((e) => {
    const key = e.name.trim().toLowerCase();
    if (seenNames.has(key)) return false;
    seenNames.add(key);
    return true;
  }),
];
