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

export type RestTimerStatus = 'idle' | 'running' | 'paused';

export type RestTimerState = {
  status: RestTimerStatus;
  defaultSec: number;
  totalSec: number;
  remainingSec: number;
  endsAt: number | null;
};

export type StopwatchStatus = 'idle' | 'running' | 'paused';

export type StopwatchState = {
  status: StopwatchStatus;
  startedAt: number | null;
  accumulatedMs: number;
};

export type ActiveSession = {
  planName: string | null; // null = no plan (single or freestyle exercises)
  exercises: SessionExercise[];
  currentIndex: number | null;
  startedAt: number;
  restTimer: RestTimerState;
  stopwatch?: StopwatchState;
};

function createIdleRestTimer(defaultSec = 90): RestTimerState {
  return {
    status: 'idle',
    defaultSec,
    totalSec: defaultSec,
    remainingSec: defaultSec,
    endsAt: null,
  };
}

function createIdleStopwatch(): StopwatchState {
  return {
    status: 'idle',
    startedAt: null,
    accumulatedMs: 0,
  };
}

type SessionState = {
  active: ActiveSession | null;
};

const initialState: SessionState = { active: null };

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    hydrateSession(state, action: PayloadAction<ActiveSession | null>) {
      state.active = action.payload;
    },
    startSession(
      state,
      action: PayloadAction<{
        planName: string | null;
        exercises: SessionExercise[];
        defaultRestSec?: number;
      }>,
    ) {
      const restSec =
        action.payload.defaultRestSec && action.payload.defaultRestSec > 0
          ? Math.round(action.payload.defaultRestSec)
          : 90;
      state.active = {
        planName: action.payload.planName,
        exercises: action.payload.exercises,
        currentIndex: null,
        startedAt: Date.now(),
        restTimer: createIdleRestTimer(restSec),
        stopwatch: createIdleStopwatch(),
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
      const secs = session.restTimer.defaultSec;
      session.restTimer = {
        status: 'running',
        defaultSec: secs,
        totalSec: secs,
        remainingSec: secs,
        endsAt: Date.now() + secs * 1000,
      };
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

    startRestTimer(state, action: PayloadAction<number | undefined>) {
      const session = state.active;
      if (!session) return;
      const secs =
        action.payload && action.payload > 0
          ? Math.round(action.payload)
          : session.restTimer.defaultSec;
      session.restTimer = {
        status: 'running',
        defaultSec: secs,
        totalSec: secs,
        remainingSec: secs,
        endsAt: Date.now() + secs * 1000,
      };
    },

    pauseRestTimer(state) {
      const timer = state.active?.restTimer;
      if (!timer || timer.status !== 'running') return;
      const left =
        timer.endsAt !== null
          ? Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000))
          : timer.remainingSec;
      timer.status = 'paused';
      timer.remainingSec = left;
      timer.endsAt = null;
    },

    resumeRestTimer(state) {
      const timer = state.active?.restTimer;
      if (!timer || timer.status !== 'paused') return;
      timer.status = 'running';
      timer.endsAt = Date.now() + timer.remainingSec * 1000;
    },

    adjustRestTimer(state, action: PayloadAction<number>) {
      const timer = state.active?.restTimer;
      if (!timer || timer.status === 'idle') return;
      const currentLeft =
        timer.status === 'running' && timer.endsAt !== null
          ? Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000))
          : timer.remainingSec;
      const nextLeft = Math.max(5, currentLeft + action.payload);
      timer.remainingSec = nextLeft;
      timer.totalSec = Math.max(timer.totalSec, nextLeft);
      if (timer.status === 'running') {
        timer.endsAt = Date.now() + nextLeft * 1000;
      }
    },

    stopRestTimer(state) {
      const session = state.active;
      if (!session) return;
      session.restTimer = createIdleRestTimer(session.restTimer.defaultSec);
    },

    startStopwatch(state) {
      const session = state.active;
      if (!session) return;
      const sw = session.stopwatch ?? createIdleStopwatch();
      if (sw.status === 'running') return;
      session.stopwatch = {
        status: 'running',
        startedAt: Date.now(),
        accumulatedMs: sw.accumulatedMs,
      };
    },

    pauseStopwatch(state) {
      const session = state.active;
      if (!session?.stopwatch || session.stopwatch.status !== 'running') return;
      const sw = session.stopwatch;
      const elapsed =
        sw.accumulatedMs + (sw.startedAt !== null ? Date.now() - sw.startedAt : 0);
      session.stopwatch = {
        status: 'paused',
        startedAt: null,
        accumulatedMs: elapsed,
      };
    },

    resetStopwatch(state) {
      const session = state.active;
      if (!session) return;
      session.stopwatch = createIdleStopwatch();
    },
  },
});

export const {
  hydrateSession,
  startSession,
  selectExercise,
  logSet,
  dropLastSet,
  addExercise,
  finishExercise,
  stopSession,
  startRestTimer,
  pauseRestTimer,
  resumeRestTimer,
  adjustRestTimer,
  stopRestTimer,
  startStopwatch,
  pauseStopwatch,
  resetStopwatch,
} = sessionSlice.actions;

export const selectCurrentExercise = (state: { session: SessionState }) => {
  const session = state.session.active;
  if (!session || session.currentIndex === null) return null;
  return session.exercises[session.currentIndex] ?? null;
};

export const selectRestTimer = (state: { session: SessionState }) =>
  state.session.active?.restTimer ?? null;

export const selectStopwatch = (state: { session: SessionState }) =>
  state.session.active?.stopwatch ?? null;

export default sessionSlice.reducer;