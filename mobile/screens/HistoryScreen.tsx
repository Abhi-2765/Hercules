import { useMemo } from 'react';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../components/layout/Screen';
import TopBar from '../components/layout/TopBar';
import SearchView from '../components/search/SearchView';
import type { Plan } from '../data/plans';
import type { SearchItem } from '../lib/search';
import { useAppSelector } from '../store';
import { selectAllExercises } from '../store/exercisesSlice';
import { selectHistory } from '../store/historySlice';
import { selectPlans } from '../store/plansSlice';
import type { RootStackParamList, TabParamList } from '../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'History'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function HistoryScreen({ navigation }: Props) {
  const history = useAppSelector(selectHistory);
  const plans = useAppSelector(selectPlans);
  const allExercises = useAppSelector(selectAllExercises);

  const items = useMemo<SearchItem[]>(() => {
    const exerciseItems: SearchItem[] = allExercises.map((exercise) => ({
      kind: 'exercise',
      exercise,
    }));
    const planMap = new Map<string, Plan>();
    for (const p of plans) {
      planMap.set(p.name.trim().toLowerCase(), p);
    }

    for (const w of history) {
      const name = w.planName ?? 'Freestyle Workout';
      const key = name.trim().toLowerCase();
      if (!planMap.has(key)) {
        planMap.set(key, {
          id: `history-${key}`,
          name,
          exerciseCount: w.exercises.length,
          lastUsedAt: null,
          exercises: [],
        });
      }
    }

    const planItems: SearchItem[] = Array.from(planMap.values()).map(
      (plan) => ({
        kind: 'plan',
        plan,
      }),
    );

    return [...planItems, ...exerciseItems];
  }, [history, plans, allExercises]);

  return (
    <Screen
      scroll={false}
      header={<TopBar title="Workout History" showBell={false} />}
    >
      <SearchView
        items={items}
        defaultCategory="exercises"
        placeholder="Search exercises or plans"
        onItemPress={(item) => {
          if (item.kind === 'exercise') {
            navigation.navigate('ExerciseAnalytics', {
              exerciseName: item.exercise.name,
              muscle: item.exercise.muscle,
            });
          } else if (item.kind === 'plan') {
            navigation.navigate('PlanHistory', {
              planName: item.plan.name,
            });
          }
        }}
      />
    </Screen>
  );
}
