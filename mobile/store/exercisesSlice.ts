import {
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import {
  exercises as builtInExercises,
  type DistanceUnit,
  type Exercise,
  type Muscle,
  type TrackingType,
} from '../data/exercises';

type ExercisesState = {
  customItems: Exercise[];
};

const initialState: ExercisesState = {
  customItems: [],
};

const exercisesSlice = createSlice({
  name: 'exercises',
  initialState,
  reducers: {
    hydrateCustomExercises(state, action: PayloadAction<Exercise[]>) {
      state.customItems = action.payload;
    },
    addCustomExercise(
      state,
      action: PayloadAction<{
        name: string;
        muscle: Muscle;
        trackingType: TrackingType;
        distanceUnit?: DistanceUnit;
        secondary?: string[];
      }>,
    ) {
      const { name, muscle, trackingType, distanceUnit, secondary = [] } =
        action.payload;
      const trimmed = name.trim();
      if (!trimmed) return;
      const key = trimmed.toLowerCase();
      const exists =
        state.customItems.some((e) => e.name.trim().toLowerCase() === key) ||
        builtInExercises.some((e) => e.name.trim().toLowerCase() === key);
      if (exists) return;

      state.customItems.unshift({
        id: `custom-${Date.now()}`,
        name: trimmed,
        muscle,
        secondary,
        trackingType,
        distanceUnit:
          trackingType === 'distance_time' ? distanceUnit ?? 'km' : undefined,
        isCustom: true,
      });
    },
    deleteCustomExercise(state, action: PayloadAction<string>) {
      state.customItems = state.customItems.filter(
        (e) => e.id !== action.payload,
      );
    },
  },
});

export const {
  hydrateCustomExercises,
  addCustomExercise,
  deleteCustomExercise,
} = exercisesSlice.actions;

export const selectCustomExercises = (state: { exercises: ExercisesState }) =>
  state.exercises.customItems;

export const selectAllExercises = createSelector(
  [selectCustomExercises],
  (customItems) =>
    customItems.length === 0
      ? builtInExercises
      : [...customItems, ...builtInExercises],
);

export default exercisesSlice.reducer;
