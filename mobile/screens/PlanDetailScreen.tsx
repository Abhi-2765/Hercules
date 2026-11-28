import { useState } from 'react';
import { View, FlatList, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../components/layout/Screen';
import BackHeader from '../components/layout/BackHeader';
import ConfirmModal from '../components/ui/ConfirmModal';
import PlanExerciseRow from '../components/workout/PlanExerciseRow';
import PlanBottomBar from '../components/workout/PlanBottomBar';
import { confirmOrStartSession } from '../lib/sessionGuard';
import { useAppDispatch, useAppSelector } from '../store';
import { deletePlan, selectPlanById } from '../store/plansSlice';
import { selectProfile } from '../store/profileSlice';
import { startSession } from '../store/sessionSlice';
import { theme } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'PlanDetail'>;

export default function PlanDetailScreen({ route, navigation }: Props) {
  const { planId } = route.params;
  const dispatch = useAppDispatch();
  const plan = useAppSelector((state) => selectPlanById(state, planId));
  const activeSession = useAppSelector((state) => state.session.active);
  const defaultRestSec = Number(useAppSelector(selectProfile).restSec) || 90;
  const exercises = plan?.exercises ?? [];
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  function handleDeletePlan() {
    setDeleteModalOpen(true);
  }

  function handleStartSession() {
    if (!plan) return;
    confirmOrStartSession({
      activeSession,
      nextLabel: plan.name,
      dispatch,
      onGoToPending: (screen) => navigation.navigate(screen),
      onStartNew: () => {
        dispatch(
          startSession({
            planName: plan.name,
            defaultRestSec,
            exercises: exercises.map((ex) => ({
              name: ex.name,
              muscle: ex.muscle,
              targetSets: ex.targetSets ?? 3,
              targetReps: ex.targetReps ?? '8-12',
              trackingType: ex.trackingType,
              sets: [],
              completed: false,
            })),
          }),
        );
        navigation.navigate('ActivePlan');
      },
    });
  }

  return (
    <Screen scroll={false}>
      <BackHeader
        title={plan?.name ?? 'Plan'}
        onBack={() => navigation.goBack()}
        rightAction={
          <View style={styles.headerActions}>
            <Pressable
              hitSlop={8}
              onPress={handleDeletePlan}
              accessibilityLabel="Delete plan"
            >
              <Ionicons
                name="trash-outline"
                size={22}
                color={theme.colors.danger}
              />
            </Pressable>
            <Pressable
              hitSlop={8}
              onPress={() => navigation.navigate('NewPlan', { planId })}
              accessibilityLabel="Edit plan"
            >
              <Ionicons
                name="create-outline"
                size={22}
                color={theme.colors.textPrimary}
              />
            </Pressable>
          </View>
        }
      />

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={exercises}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <PlanExerciseRow item={item} />}
      />

      <PlanBottomBar
        planName={plan?.name ?? 'Plan'}
        exerciseCount={exercises.length}
        onStartSession={handleStartSession}
      />

      <ConfirmModal
        visible={deleteModalOpen}
        title="Delete Plan"
        message={`Are you sure you want to delete "${plan?.name ?? 'this plan'}"?`}
        cancelText="Cancel"
        confirmText="Delete"
        onCancel={() => setDeleteModalOpen(false)}
        onConfirm={() => {
          setDeleteModalOpen(false);
          dispatch(deletePlan(planId));
          navigation.goBack();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: theme.space.md,
    paddingTop: theme.space.sm,
    paddingBottom: theme.space.lg,
    gap: 10,
  },
});
