import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type LoggedSet = {
  weight: number;
  reps: number;
};

export type SessionExercise = {
  name: string;
  muscle: string;
  targetSets: number;
  targetReps: string; // e.g. "8-10"
  sets: LoggedSet[];
};

export type ActiveSession = {
  planName: string | null; // null = no plan (single or freestyle exercises)
  exercises: SessionExercise[];
  currentIndex: number;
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
        currentIndex: 0,
        startedAt: Date.now(),
    };
    },

    logSet(state, action: PayloadAction<LoggedSet>) {
      const session = state.active;
      if (!session) return;
      session.exercises[session.currentIndex].sets.push(action.payload);
    },

    addExercise(state, action: PayloadAction<SessionExercise>) {
        state.active?.exercises.push(action.payload);
    },

    finishExercise(state) {
      const session = state.active;
      if (!session) return;
      session.currentIndex += 1;
    },

    stopSession(state) {
      state.active = null;
    },
  },
});

export const { startSession, logSet, addExercise, finishExercise, stopSession } = sessionSlice.actions;
// Takes the whole store state; type is fixed once the store exists.
export const selectCurrentExercise = (state: { session: SessionState }) => {
  const session = state.session.active;
  return session ? session.exercises[session.currentIndex] ?? null : null;
};

export default sessionSlice.reducer;