import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SessionExercise } from './sessionSlice';

export type WorkoutRecord = {
  id: string;
  planName: string | null;
  startedAt: number;
  endedAt: number;
  exercises: SessionExercise[];
};

type HistoryState = {
  items: WorkoutRecord[];
};

const dayMs = 86400000;
const now = Date.now();

const sampleHistory: WorkoutRecord[] = [
  {
    id: 'h1',
    planName: 'Heavy Push B',
    startedAt: now - 2 * dayMs - 52 * 60000,
    endedAt: now - 2 * dayMs,
    exercises: [
      {
        name: 'Barbell Bench Press',
        muscle: 'CHEST',
        targetSets: 3,
        targetReps: '8-10',
        completed: true,
        sets: [
          { weight: 80, reps: 10 },
          { weight: 82.5, reps: 9 },
          { weight: 85, reps: 8 },
        ],
      },
      {
        name: 'Incline DB Press',
        muscle: 'CHEST',
        targetSets: 3,
        targetReps: '10-12',
        completed: true,
        sets: [
          { weight: 30, reps: 12 },
          { weight: 32.5, reps: 10 },
          { weight: 32.5, reps: 9 },
        ],
      },
      {
        name: 'Lateral Cable Raise',
        muscle: 'SHOULDERS',
        targetSets: 3,
        targetReps: '12-15',
        completed: true,
        sets: [
          { weight: 10, reps: 15 },
          { weight: 12.5, reps: 12 },
        ],
      },
      {
        name: 'Tricep Rope Pushdown',
        muscle: 'ARMS',
        targetSets: 3,
        targetReps: '12-15',
        completed: true,
        sets: [
          { weight: 25, reps: 14 },
          { weight: 27.5, reps: 12 },
        ],
      },
    ],
  },
  {
    id: 'h2',
    planName: 'Upper Body Hypertrophy',
    startedAt: now - 5 * dayMs - 45 * 60000,
    endedAt: now - 5 * dayMs,
    exercises: [
      {
        name: 'Barbell Row',
        muscle: 'BACK',
        targetSets: 3,
        targetReps: '8-10',
        completed: true,
        sets: [
          { weight: 70, reps: 10 },
          { weight: 75, reps: 9 },
          { weight: 75, reps: 8 },
        ],
      },
      {
        name: 'Barbell Bench Press',
        muscle: 'CHEST',
        targetSets: 3,
        targetReps: '8-10',
        completed: true,
        sets: [
          { weight: 77.5, reps: 10 },
          { weight: 80, reps: 10 },
          { weight: 80, reps: 9 },
        ],
      },
    ],
  },
  {
    id: 'h3',
    planName: 'Leg & Posterior',
    startedAt: now - 8 * dayMs - 40 * 60000,
    endedAt: now - 8 * dayMs,
    exercises: [
      {
        name: 'Romanian Deadlift',
        muscle: 'LEGS',
        targetSets: 3,
        targetReps: '8-10',
        completed: true,
        sets: [
          { weight: 90, reps: 10 },
          { weight: 100, reps: 8 },
          { weight: 100, reps: 8 },
        ],
      },
    ],
  },
  {
    id: 'h4',
    planName: 'Heavy Push A',
    startedAt: now - 13 * dayMs - 48 * 60000,
    endedAt: now - 13 * dayMs,
    exercises: [
      {
        name: 'Barbell Bench Press',
        muscle: 'CHEST',
        targetSets: 3,
        targetReps: '8-10',
        completed: true,
        sets: [
          { weight: 75, reps: 10 },
          { weight: 77.5, reps: 9 },
          { weight: 77.5, reps: 8 },
        ],
      },
    ],
  },
  {
    id: 'h5',
    planName: 'Upper Body Hypertrophy',
    startedAt: now - 20 * dayMs - 50 * 60000,
    endedAt: now - 20 * dayMs,
    exercises: [
      {
        name: 'Barbell Bench Press',
        muscle: 'CHEST',
        targetSets: 3,
        targetReps: '8-10',
        completed: true,
        sets: [
          { weight: 72.5, reps: 10 },
          { weight: 75, reps: 9 },
          { weight: 75, reps: 8 },
        ],
      },
    ],
  },
  {
    id: 'h6',
    planName: 'Heavy Push B',
    startedAt: now - 27 * dayMs - 44 * 60000,
    endedAt: now - 27 * dayMs,
    exercises: [
      {
        name: 'Barbell Bench Press',
        muscle: 'CHEST',
        targetSets: 3,
        targetReps: '8-10',
        completed: true,
        sets: [
          { weight: 70, reps: 10 },
          { weight: 72.5, reps: 9 },
          { weight: 72.5, reps: 8 },
        ],
      },
    ],
  },
];

const initialState: HistoryState = {
  items: sampleHistory,
};

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    recordWorkout(
      state,
      action: PayloadAction<{
        planName: string | null;
        startedAt: number;
        exercises: SessionExercise[];
      }>,
    ) {
      const { planName, startedAt, exercises } = action.payload;
      const loggedExercises = exercises.filter((e) => e.sets.length > 0);
      if (loggedExercises.length === 0) return;
      state.items.unshift({
        id: `h-${Date.now()}`,
        planName,
        startedAt,
        endedAt: Date.now(),
        exercises: loggedExercises,
      });
    },
  },
});

export const { recordWorkout } = historySlice.actions;

export const selectHistory = (state: { history: HistoryState }) =>
  state.history.items;
export const selectWorkoutById = (state: { history: HistoryState }, id: string) =>
  state.history.items.find((w) => w.id === id);

export default historySlice.reducer;
