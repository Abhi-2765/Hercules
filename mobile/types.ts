import type { NavigatorScreenParams } from '@react-navigation/native';
import type { SessionExercise } from './store/sessionSlice';

export type ActiveExerciseDayLogParams = {
  dateMs: number;
  workoutId?: string;
  planName?: string | null;
  exerciseIndex?: number;
  exercise: SessionExercise;
  initialSetIndex?: number;
};

export type TabParamList = {
  Home: undefined;
  Workout: { muscle: string } | undefined;
  History: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Search: undefined;
  PlanDetail: { planId: string };
  NewPlan: { planId?: string } | undefined;
  ActivePlan: undefined;
  ActiveExercise: { dayLog?: ActiveExerciseDayLogParams } | undefined;
  ExerciseDetail: { exerciseId: string };
  ExerciseAnalytics: { exerciseName: string; muscle: string; preview?: boolean };
  PlanHistory: { planName: string };
  DayLog: { dateMs: number };
};