import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Plan, PlanExercise } from '../data/plans';

type PlansState = {
  items: Plan[];
};

const initialState: PlansState = {
  items: [],
};

const plansSlice = createSlice({
  name: 'plans',
  initialState,
  reducers: {
    hydratePlans(state, action: PayloadAction<Plan[]>) {
      state.items = action.payload;
    },
    addPlan(
      state,
      action: PayloadAction<{ name: string; exercises: PlanExercise[] }>,
    ) {
      const { name, exercises } = action.payload;
      state.items.unshift({
        id: String(Date.now()),
        name: name.trim(),
        exerciseCount: exercises.length,
        lastUsedAt: null,
        exercises,
      });
    },
    updatePlan(
      state,
      action: PayloadAction<{ id: string; name: string; exercises: PlanExercise[] }>,
    ) {
      const { id, name, exercises } = action.payload;
      const plan = state.items.find((p) => p.id === id);
      if (!plan) return;
      plan.name = name.trim();
      plan.exercises = exercises;
      plan.exerciseCount = exercises.length;
    },
    deletePlan(state, action: PayloadAction<string>) {
      state.items = state.items.filter((p) => p.id !== action.payload);
    },
    markPlanUsed(
      state,
      action: PayloadAction<{ name: string; usedAt: string }>,
    ) {
      const plan = state.items.find(
        (p) => p.name.toLowerCase() === action.payload.name.toLowerCase(),
      );
      if (plan) {
        plan.lastUsedAt = action.payload.usedAt;
      }
    },
  },
});

export const { hydratePlans, addPlan, updatePlan, deletePlan, markPlanUsed } =
  plansSlice.actions;

export const selectPlans = (state: { plans: PlansState }) => state.plans.items;
export const selectPlanById = (state: { plans: PlansState }, id: string) =>
  state.plans.items.find((p) => p.id === id);

export default plansSlice.reducer;
