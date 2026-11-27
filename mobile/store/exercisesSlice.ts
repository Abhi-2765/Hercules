import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  exercises as builtInExercises,
  type DistanceUnit,
  type Exercise,
  type Muscle,
  type TrackingType,
} from '../data/exercises';

type ExercisesState = {
  items: Exercise[];
};

const initialState: ExercisesState = {
  items: builtInExercises,
};

const exercisesSlice = createSlice({
  name: 'exercises',
  initialState,
  reducers: {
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
      const exists = state.items.some(
        (e) => e.name.trim().toLowerCase() === trimmed.toLowerCase(),
      );
      if (exists) return;

      state.items.unshift({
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
  },
});

export const { addCustomExercise } = exercisesSlice.actions;

export const selectAllExercises = (state: { exercises: ExercisesState }) =>
  state.exercises.items;

export default exercisesSlice.reducer;
