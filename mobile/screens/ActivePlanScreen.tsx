import { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../components/layout/Screen';
import BackHeader from '../components/layout/BackHeader';
import ConfirmModal from '../components/ui/ConfirmModal';
import PlanExerciseRow from '../components/workout/PlanExerciseRow';
import PrimaryBtn from '../components/ui/PrimaryBtn';
import { useAppDispatch, useAppSelector } from '../store';
import { recordWorkout } from '../store/historySlice';
import {
  selectExercise,
  stopSession,
  type SessionExercise,
} from '../store/sessionSlice';
import { theme } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ActivePlan'>;

type ExerciseStatus = 'completed' | 'active' | 'pending';

const STATUS_CONFIG: Record<ExerciseStatus, { color: string; bg: string }> = {
  completed: {
    color: theme.colors.accent,
    bg: theme.colors.surfaceActive,
  },
  active: {
    color: '#3B82F6',
    bg: '#132238',
  },
  pending: {
    color: '#C2A661',
    bg: '#1E1B14',
  },
};

function formatElapsed(startedAt: number): string {
  const totalSec = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

export default function ActivePlanScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const session = useAppSelector((state) => state.session.active);
  const [elapsed, setElapsed] = useState(() =>
    session ? formatElapsed(session.startedAt) : '00:00:00',
  );
  const [finishModalOpen, setFinishModalOpen] = useState(false);

  useEffect(() => {
    if (!session) return;
    setElapsed(formatElapsed(session.startedAt));
    const id = setInterval(() => {
      setElapsed(formatElapsed(session.startedAt));
    }, 1000);
    return () => clearInterval(id);
  }, [session?.startedAt]);

  function getStatus(exercise: SessionExercise, index: number): ExerciseStatus {
    if (exercise.completed) return 'completed';
    if (session?.currentIndex === index) return 'active';
    return 'pending';
  }

  function handleSelectExercise(index: number) {
    dispatch(selectExercise(index));
    navigation.navigate('ActiveExercise');
  }

  function goHome() {
    navigation.navigate('Tabs', { screen: 'Home' });
  }

  function finishAndExit() {
    if (session) {
      dispatch(
        recordWorkout({
          planName: session.planName,
          startedAt: session.startedAt,
          exercises: session.exercises,
        }),
      );
    }
    dispatch(stopSession());
    goHome();
  }

  function handleFinishSession() {
    const remaining =
      session?.exercises.filter((e) => !e.completed).length ?? 0;

    if (remaining > 0) {
      setFinishModalOpen(true);
      return;
    }

    finishAndExit();
  }

  return (
    <Screen scroll={false}>
      <BackHeader
        title={session?.planName ?? 'Active Plan'}
        onBack={goHome}
        rightAction={
          <View style={styles.timerPill}>
            <Ionicons
              name="time-outline"
              size={14}
              color={theme.colors.accent}
            />
            <Text style={styles.timerText}>{elapsed}</Text>
          </View>
        }
      />

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={session?.exercises ?? []}
        keyExtractor={(item, index) => `${item.name}-${index}`}
        renderItem={({ item, index }) => {
          const status = getStatus(item, index);
          const cfg = STATUS_CONFIG[status];
          return (
            <PlanExerciseRow
              item={item}
              subtitle={`${item.muscle} · ${item.sets.length} sets logged`}
              accentColor={cfg.color}
              style={{ borderColor: cfg.color, backgroundColor: cfg.bg }}
              rightAction={
                <View style={[styles.dot, { backgroundColor: cfg.color }]} />
              }
              onPress={() => handleSelectExercise(index)}
            />
          );
        }}
      />

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryBtn title="Finish Session" onPress={handleFinishSession} />
      </SafeAreaView>

      <ConfirmModal
        visible={finishModalOpen}
        title="Finish Session?"
        message={`${
          session?.exercises.filter((e) => !e.completed).length ?? 0
        } exercise${
          (session?.exercises.filter((e) => !e.completed).length ?? 0) === 1
            ? ' is'
            : 's are'
        } not completed yet.`}
        cancelText="Keep Going"
        confirmText="Finish"
        onCancel={() => setFinishModalOpen(false)}
        onConfirm={() => {
          setFinishModalOpen(false);
          finishAndExit();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  timerText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  list: { flex: 1 },
  listContent: {
    padding: theme.space.md,
    gap: theme.space.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  footer: {
    padding: theme.space.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
});
