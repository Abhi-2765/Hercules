import { useState } from 'react';
import { View, Text, FlatList, Pressable, Alert, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../components/layout/Screen';
import BackHeader from '../components/layout/BackHeader';
import PlanExerciseRow from '../components/workout/PlanExerciseRow';
import SecondaryBtn from '../components/ui/SecondaryBtn';
import PlanBottomBar from '../components/workout/PlanBottomBar';
import type { PlanExercise } from '../data/plans';
import { useAppSelector } from '../store';
import { selectPlanById } from '../store/plansSlice';
import { theme } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'PlanDetail'>;

export default function PlanDetailScreen({ route, navigation }: Props) {
  const { planId } = route.params;
  const plan = useAppSelector((state) => selectPlanById(state, planId));

  const [exercises, setExercises] = useState<PlanExercise[]>(plan?.exercises ?? []);

  function moveExercise(from: number, to: number) {
    if (to < 0 || to >= exercises.length) return;
    setExercises((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }

  function handleOptionsMenu() {
    Alert.alert(
      plan?.name ?? 'Plan Options',
      'Manage this workout plan',
      [
        { text: 'Rename', onPress: () => {} },
        { text: 'Duplicate', onPress: () => {} },
        { text: 'Delete Plan', style: 'destructive', onPress: () => {} },
      ]
    );
  }

  function handleAddExercise() {
    // Navigates to exercise picker (to be wired in picker step)
  }

  function handleStartSession() {
    // Navigates to active session (to be wired in session step)
  }

  return (
    <Screen scroll={false}>
      <BackHeader
        title={plan?.name ?? 'Plan'}
        onBack={() => navigation.goBack()}
        rightAction={
          <Pressable
            hitSlop={8}
            onPress={handleOptionsMenu}
            accessibilityLabel="Plan options"
          >
            <Ionicons name="ellipsis-horizontal" size={24} color={theme.colors.textPrimary} />
          </Pressable>
        }
      />

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={exercises}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <PlanExerciseRow
            item={item}
            index={index}
            canMoveUp={index > 0}
            canMoveDown={index < exercises.length - 1}
            onMoveUp={() => moveExercise(index, index - 1)}
            onMoveDown={() => moveExercise(index, index + 1)}
          />
        )}
        ListFooterComponent={
          <View style={styles.footerSpacing}>
            <SecondaryBtn
              variant="dashed"
              title="Add Exercise"
              icon="add"
              onPress={handleAddExercise}
            />
          </View>
        }
      />

      <PlanBottomBar
        planName={plan?.name ?? 'Plan'}
        exerciseCount={exercises.length}
        onStartSession={handleStartSession}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: theme.space.md,
    paddingTop: theme.space.sm,
    paddingBottom: theme.space.lg,
    gap: 10,
  },
  footerSpacing: {
    marginTop: 6,
  },
});
