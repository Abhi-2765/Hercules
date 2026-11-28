import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import {
  clearActiveSession,
  insertCustomExercise,
  insertWorkoutRecord,
  saveActiveSession,
  saveProfile,
  softDeleteCustomExercise,
  softDeletePlan,
  upsertPlan,
} from '../db/database';
import {
  addCustomExercise,
  deleteCustomExercise,
  type default as exercisesReducer,
} from './exercisesSlice';
import { recordWorkout, type default as historyReducer } from './historySlice';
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
  resumeRestTimer,
  selectExercise,
  startRestTimer,
  startSession,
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
    const { name, email, unit, heightCm, weightVal, restSec } =
      api.getState().profile;
    await saveProfile({ name, email, unit, heightCm, weightVal, restSec });
  },
});

startListening({
  actionCreator: addPlan,
  effect: async (_action, api) => {
    const added = api.getState().plans.items[0];
    if (added) await upsertPlan(added);
  },
});

startListening({
  actionCreator: updatePlan,
  effect: async (action, api) => {
    const updated = api.getState().plans.items.find(
      (p) => p.id === action.payload.id,
    );
    if (updated) await upsertPlan(updated);
  },
});

startListening({
  actionCreator: markPlanUsed,
  effect: async (action, api) => {
    const plan = api.getState().plans.items.find(
      (p) => p.name.toLowerCase() === action.payload.name.toLowerCase(),
    );
    if (plan) await upsertPlan(plan);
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
    const latest = api.getState().history.items[0];
    if (latest && latest.id !== prevTopId) {
      await insertWorkoutRecord(latest);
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
  actionCreator: addCustomExercise,
  effect: async (_action, api) => {
    const prevTopId = api.getOriginalState().exercises.customItems[0]?.id;
    const latest = api.getState().exercises.customItems[0];
    if (latest && latest.id !== prevTopId) {
      await insertCustomExercise(latest);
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
