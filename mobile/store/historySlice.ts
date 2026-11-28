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

const initialState: HistoryState = {
  items: [],
};

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    hydrateHistory(state, action: PayloadAction<WorkoutRecord[]>) {
      state.items = action.payload;
    },
    appendHistory(state, action: PayloadAction<WorkoutRecord[]>) {
      if (action.payload.length === 0) return;
      const existingIds = new Set(state.items.map((w) => w.id));
      for (const item of action.payload) {
        if (!existingIds.has(item.id)) {
          state.items.push(item);
        }
      }
    },
    recordWorkout(
      state,
      action: PayloadAction<{
        planName: string | null;
        startedAt: number;
        endedAt?: number;
        exercises: SessionExercise[];
      }>,
    ) {
      const { planName, startedAt, endedAt, exercises } = action.payload;
      const loggedExercises = exercises.filter((e) => e.sets.length > 0);
      if (loggedExercises.length === 0) return;
      state.items.unshift({
        id: `h-${Date.now()}`,
        planName,
        startedAt,
        endedAt: endedAt ?? Date.now(),
        exercises: loggedExercises,
      });
      state.items.sort((a, b) => b.endedAt - a.endedAt);
    },
    updateWorkoutRecord(
      state,
      action: PayloadAction<{ id: string; exercises: SessionExercise[] }>,
    ) {
      const idx = state.items.findIndex((w) => w.id === action.payload.id);
      if (idx === -1) return;
      const nonEmpty = action.payload.exercises.filter(
        (e) => e.sets.length > 0,
      );
      if (nonEmpty.length === 0) {
        state.items.splice(idx, 1);
      } else {
        state.items[idx].exercises = nonEmpty;
      }
    },
    deleteWorkoutRecord(state, action: PayloadAction<string>) {
      state.items = state.items.filter((w) => w.id !== action.payload);
    },
  },
});

export const {
  hydrateHistory,
  appendHistory,
  recordWorkout,
  updateWorkoutRecord,
  deleteWorkoutRecord,
} = historySlice.actions;

export const selectHistory = (state: { history: HistoryState }) =>
  state.history.items;
export const selectWorkoutById = (state: { history: HistoryState }, id: string) =>
  state.history.items.find((w) => w.id === id);

export default historySlice.reducer;
