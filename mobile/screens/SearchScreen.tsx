import { Keyboard } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import Screen from '../components/layout/Screen';
import BackHeader from '../components/layout/BackHeader';
import SearchView from '../components/search/SearchView';
import type { SearchItem } from '../lib/search';
import { samplePlans } from '../data/plans';
import { exercises } from '../data/exercises';

type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;

const items: SearchItem[] = [
  ...samplePlans.map((plan): SearchItem => ({ kind: 'plan', plan })),
  ...exercises.map((exercise): SearchItem => ({ kind: 'exercise', exercise })),
];

export default function SearchScreen({ navigation }: Props) {
  function handleBack() {
    Keyboard.dismiss();
    navigation.goBack();
  }

  return (
    <Screen scroll={false}>
      <BackHeader title="Search" onBack={handleBack} />
      <SearchView
        items={items}
        placeholder="Search exercises or plans"
        autoFocus
        onItemPress={(item) => {
          if (item.kind === 'plan') {
            navigation.navigate('PlanDetail', { planId: item.plan.id });
          } else if (item.kind === 'exercise') {
            navigation.navigate('ExerciseAnalytics', {
              exerciseName: item.exercise.name,
              muscle: item.exercise.muscle,
              preview: true,
            });
          }
        }}
      />
    </Screen>
  );
}