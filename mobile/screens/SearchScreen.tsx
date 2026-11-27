import { useMemo, useState } from 'react';
import { Keyboard, Pressable, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import Screen from '../components/layout/Screen';
import BackHeader from '../components/layout/BackHeader';
import SearchView from '../components/search/SearchView';
import CreateExerciseModal from '../components/workout/CreateExerciseModal';
import type { SearchItem } from '../lib/search';
import { useAppSelector } from '../store';
import { selectAllExercises } from '../store/exercisesSlice';
import { selectPlans } from '../store/plansSlice';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;

export default function SearchScreen({ navigation }: Props) {
  const allExercises = useAppSelector(selectAllExercises);
  const plans = useAppSelector(selectPlans);
  const [createVisible, setCreateVisible] = useState(false);

  const items = useMemo<SearchItem[]>(
    () => [
      ...plans.map((plan): SearchItem => ({ kind: 'plan', plan })),
      ...allExercises.map(
        (exercise): SearchItem => ({ kind: 'exercise', exercise }),
      ),
    ],
    [plans, allExercises],
  );

  function handleBack() {
    Keyboard.dismiss();
    navigation.goBack();
  }

  return (
    <Screen scroll={false}>
      <BackHeader
        title="Search"
        onBack={handleBack}
        rightAction={
          <Pressable
            onPress={() => setCreateVisible(true)}
            hitSlop={8}
            style={styles.newBtn}
            accessibilityLabel="Create custom exercise"
          >
            <Ionicons name="add" size={16} color={theme.colors.accent} />
            <Text style={styles.newBtnText}>New</Text>
          </Pressable>
        }
      />
      <SearchView
        items={items}
        placeholder="Search exercises or plans"
        autoFocus
        onItemPress={(item) => {
          if (item.kind === 'plan') {
            navigation.navigate('PlanDetail', { planId: item.plan.id });
          } else if (item.kind === 'exercise') {
            navigation.navigate('ExerciseDetail', {
              exerciseId: item.exercise.id,
            });
          }
        }}
      />
      <CreateExerciseModal
        visible={createVisible}
        onClose={() => setCreateVisible(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  newBtnText: {
    color: theme.colors.accent,
    fontFamily: theme.fonts.semiBold,
    fontSize: 13,
  },
});
