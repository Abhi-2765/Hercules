export type TabParamList = {
  Home: undefined;
  Workout: { muscle: string } | undefined;
  History: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Tabs: undefined;
  Search: undefined;
  PlanDetail: { planId: string };
  NewPlan: { planId?: string } | undefined;
};