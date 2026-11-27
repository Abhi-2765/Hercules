import type { NavigatorScreenParams } from '@react-navigation/native';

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
  ActiveExercise: undefined;
  ExerciseDetail: { exerciseId: string };
  ExerciseAnalytics: { exerciseName: string; muscle: string; preview?: boolean };
  PlanHistory: { planName: string };
};