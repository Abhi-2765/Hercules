import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import {
  clearActiveSession,
  insertCustomExercise,
  insertWorkoutRecord,
  saveActiveSession,
  saveProfile,
  softDeleteCustomExercise,
  softDeletePlan,
  softDeleteWorkoutRecord,
  upsertPlan,
} from '../db/database';
import {
  addCustomExercise,
  deleteCustomExercise,
  type default as exercisesReducer,
} from './exercisesSlice';
import {
  deleteWorkoutRecord,
  recordWorkout,
  updateWorkoutRecord,
  type default as historyReducer,
} from './historySlice';
import {
  addPlan,
  deletePlan,
  markPlanUsed,
  updatePlan,
  type default as plansReducer,
} from './plansSlice';
import {
  setProfile,
  updateProfileSettings,
  type default as profileReducer,
} from './profileSlice';
import {
  addExercise,
  adjustRestTimer,
  dropLastSet,
  finishExercise,
  logSet,
  pauseRestTimer,
  pauseStopwatch,
  resetStopwatch,
  resumeRestTimer,
  selectExercise,
  startRestTimer,
  startSession,
  startStopwatch,
  stopRestTimer,
  stopSession,
  type default as sessionReducer,
} from './sessionSlice';

type StoreShape = {
  profile: ReturnType<typeof profileReducer>;
  plans: ReturnType<typeof plansReducer>;
  history: ReturnType<typeof historyReducer>;
  exercises: ReturnType<typeof exercisesReducer>;
  session: ReturnType<typeof sessionReducer>;
};

export const persistenceMiddleware = createListenerMiddleware();

const startListening =
  persistenceMiddleware.startListening.withTypes<StoreShape>();

startListening({
  matcher: isAnyOf(setProfile, updateProfileSettings),
  effect: async (_action, api) => {
    const { name, email, unit, heightCm, weightVal, restSec, weekStart } =
      api.getState().profile;
    await saveProfile({
      name,
      email,
      unit,
      heightCm,
      weightVal,
      restSec,
      weekStart,
    });
  },
});

startListening({
  actionCreator: addPlan,
  effect: async (_action, api) => {
    const state = api.getState();
    const added = state.plans.items[0];
    if (added && state.profile.email) {
      await upsertPlan(added, state.profile.email);
    }
  },
});

startListening({
  actionCreator: updatePlan,
  effect: async (action, api) => {
    const state = api.getState();
    const updated = state.plans.items.find((p) => p.id === action.payload.id);
    if (updated && state.profile.email) {
      await upsertPlan(updated, state.profile.email);
    }
  },
});

startListening({
  actionCreator: markPlanUsed,
  effect: async (action, api) => {
    const state = api.getState();
    const plan = state.plans.items.find(
      (p) => p.name.toLowerCase() === action.payload.name.toLowerCase(),
    );
    if (plan && state.profile.email) {
      await upsertPlan(plan, state.profile.email);
    }
  },
});

startListening({
  actionCreator: deletePlan,
  effect: async (action) => {
    await softDeletePlan(action.payload);
  },
});

startListening({
  actionCreator: recordWorkout,
  effect: async (action, api) => {
    const prevTopId = api.getOriginalState().history.items[0]?.id;
    const state = api.getState();
    const latest = state.history.items[0];
    if (latest && latest.id !== prevTopId && state.profile.email) {
      await insertWorkoutRecord(latest, state.profile.email);
      if (action.payload.planName) {
        api.dispatch(
          markPlanUsed({
            name: action.payload.planName,
            usedAt: new Date(latest.endedAt).toISOString(),
          }),
        );
      }
    }
  },
});

startListening({
  actionCreator: updateWorkoutRecord,
  effect: async (action, api) => {
    const state = api.getState();
    const updated = state.history.items.find((w) => w.id === action.payload.id);
    if (updated && state.profile.email) {
      await insertWorkoutRecord(updated, state.profile.email);
    } else if (!updated) {
      await softDeleteWorkoutRecord(action.payload.id);
    }
  },
});

startListening({
  actionCreator: deleteWorkoutRecord,
  effect: async (action) => {
    await softDeleteWorkoutRecord(action.payload);
  },
});

startListening({
  actionCreator: addCustomExercise,
  effect: async (_action, api) => {
    const prevTopId = api.getOriginalState().exercises.customItems[0]?.id;
    const state = api.getState();
    const latest = state.exercises.customItems[0];
    if (latest && latest.id !== prevTopId && state.profile.email) {
      await insertCustomExercise(latest, state.profile.email);
    }
  },
});

startListening({
  actionCreator: deleteCustomExercise,
  effect: async (action) => {
    await softDeleteCustomExercise(action.payload);
  },
});

startListening({
  matcher: isAnyOf(
    startSession,
    selectExercise,
    logSet,
    dropLastSet,
    addExercise,
    finishExercise,
    startRestTimer,
    pauseRestTimer,
    resumeRestTimer,
    adjustRestTimer,
    stopRestTimer,
    startStopwatch,
    pauseStopwatch,
    resetStopwatch,
  ),
  effect: async (_action, api) => {
    const active = api.getState().session.active;
    if (active) {
      await saveActiveSession(active);
    }
  },
});

startListening({
  actionCreator: stopSession,
  effect: async () => {
    await clearActiveSession();
  },
});
