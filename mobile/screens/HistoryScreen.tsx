import { useMemo } from 'react';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../components/layout/Screen';
import TopBar from '../components/layout/TopBar';
import SearchView from '../components/search/SearchView';
import { exercises } from '../data/exercises';
import type { SearchItem } from '../lib/search';
import { useAppSelector } from '../store';
import { selectHistory } from '../store/historySlice';
import type { RootStackParamList, TabParamList } from '../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'History'>,
  NativeStackScreenProps<RootStackParamList>
>;

const exerciseItems: SearchItem[] = exercises.map((exercise) => ({
  kind: 'exercise',
  exercise,
}));

export default function HistoryScreen({ navigation }: Props) {
  const history = useAppSelector(selectHistory);

  const items = useMemo<SearchItem[]>(
    () => [
      ...history.map((workout): SearchItem => ({ kind: 'workout', workout })),
      ...exerciseItems,
    ],
    [history],
  );

  return (
    <Screen
      scroll={false}
      header={<TopBar title="Workout History" showBell={false} />}
    >
      <SearchView
        items={items}
        defaultCategory="exercises"
        placeholder="Search exercises or workouts"
        plansDescription="Viewing your logged workout sessions and splits."
        onItemPress={(item) => {
          if (item.kind === 'exercise') {
            navigation.navigate('ExerciseAnalytics', {
              exerciseName: item.exercise.name,
              muscle: item.exercise.muscle,
            });
          }
        }}
      />
    </Screen>
  );
}
