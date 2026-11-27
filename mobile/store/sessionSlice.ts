import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { DistanceUnit, TrackingType } from '../data/exercises';

export type LoggedSet = {
  weight?: number;
  reps?: number;
  durationSec?: number;
  distance?: number;
};

export type SessionExercise = {
  name: string;
  muscle: string;
  targetSets: number;
  targetReps: string; // e.g. "8-10"
  trackingType?: TrackingType;
  distanceUnit?: DistanceUnit;
  sets: LoggedSet[];
  completed?: boolean;
};

export type ActiveSession = {
  planName: string | null; // null = no plan (single or freestyle exercises)
  exercises: SessionExercise[];
  currentIndex: number | null;
  startedAt: number;
};

type SessionState = {
  active: ActiveSession | null;
};

const initialState: SessionState = { active: null };

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    startSession(
      state,
      action: PayloadAction<{ planName: string | null; exercises: SessionExercise[] }>,
    ) {
      state.active = {
        planName: action.payload.planName,
        exercises: action.payload.exercises,
        currentIndex: null,
        startedAt: Date.now(),
      };
    },

    selectExercise(state, action: PayloadAction<number>) {
      if (!state.active) return;
      state.active.currentIndex = action.payload;
    },

    logSet(state, action: PayloadAction<LoggedSet>) {
      const session = state.active;
      if (!session || session.currentIndex === null) return;
      session.exercises[session.currentIndex]?.sets.push(action.payload);
    },

    dropLastSet(state) {
      const session = state.active;
      if (!session || session.currentIndex === null) return;
      session.exercises[session.currentIndex]?.sets.pop();
    },

    addExercise(state, action: PayloadAction<SessionExercise>) {
      state.active?.exercises.push(action.payload);
    },

    finishExercise(state) {
      const session = state.active;
      if (!session || session.currentIndex === null) return;
      const exercise = session.exercises[session.currentIndex];
      if (exercise) {
        exercise.completed = true;
      }
      session.currentIndex = null;
    },

    stopSession(state) {
      state.active = null;
    },
  },
});

export const {
  startSession,
  selectExercise,
  logSet,
  dropLastSet,
  addExercise,
  finishExercise,
  stopSession,
} = sessionSlice.actions;
// Takes the whole store state; type is fixed once the store exists.
export const selectCurrentExercise = (state: { session: SessionState }) => {
  const session = state.session.active;
  if (!session || session.currentIndex === null) return null;
  return session.exercises[session.currentIndex] ?? null;
};

export default sessionSlice.reducer;