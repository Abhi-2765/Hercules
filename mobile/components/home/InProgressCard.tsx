import { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from '../ui/Card';
import ConfirmModal from '../ui/ConfirmModal';
import {
  formatSetSummary,
  resolveExerciseTracking,
} from '../../lib/exerciseTracking';
import { useAppSelector } from '../../store';
import { selectAllExercises } from '../../store/exercisesSlice';
import type { ActiveSession, LoggedSet } from '../../store/sessionSlice';
import { theme } from '../../theme';

type Props = {
  session: ActiveSession;
  onResume: () => void;
  onEndSession: () => void;
};

function formatElapsed(startedAt: number): string {
  const totalSec = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0
    ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}`
    : `${pad(mins)}:${pad(secs)}`;
}

export default function InProgressCard({
  session,
  onResume,
  onEndSession,
}: Props) {
  const [elapsed, setElapsed] = useState(() => formatElapsed(session.startedAt));
  const [endModalOpen, setEndModalOpen] = useState(false);

  useEffect(() => {
    setElapsed(formatElapsed(session.startedAt));
    const id = setInterval(() => {
      setElapsed(formatElapsed(session.startedAt));
    }, 1000);
    return () => clearInterval(id);
  }, [session.startedAt]);

  const activeExercise =
    session.currentIndex !== null
      ? session.exercises[session.currentIndex]
      : session.exercises.find((e) => !e.completed) ?? session.exercises[0];

  const allExercises = useAppSelector(selectAllExercises);
  const lastSet: LoggedSet | undefined =
    activeExercise?.sets[activeExercise.sets.length - 1];
  const lastSetTracking = activeExercise
    ? resolveExerciseTracking(activeExercise.name, allExercises, activeExercise)
    : null;

  function handleMorePress() {
    setEndModalOpen(true);
  }

  return (
    <Card>
      <View style={styles.row}>
        <View style={styles.status}>
          <View style={styles.dot} />
          <Text style={styles.statusText} numberOfLines={1}>
            IN PROGRESS
            {session.planName ? ` · ${session.planName.toUpperCase()}` : ''}
          </Text>
        </View>
        <View style={styles.timerRow}>
          <Ionicons
            name="timer-outline"
            size={15}
            color={theme.colors.textSecondary}
          />
          <Text style={styles.timer}>{elapsed}</Text>
        </View>
      </View>

      {activeExercise && (
        <Text style={styles.exercise} numberOfLines={1}>
          {activeExercise.name}
        </Text>
      )}

      {lastSet && lastSetTracking && (
        <Text style={styles.prevSet}>
          Previous set:{' '}
          <Text style={styles.prevSetStrong}>
            {formatSetSummary(
              lastSet,
              lastSetTracking.trackingType,
              lastSetTracking.distanceUnit,
            )}
          </Text>
        </Text>
      )}

      <View style={styles.actions}>
        <Pressable
          onPress={onResume}
          style={({ pressed }) => [styles.resume, pressed && styles.pressed]}
        >
          <Ionicons name="arrow-forward" size={18} color={theme.colors.accent} />
          <Text style={styles.resumeText}>RESUME WORKOUT</Text>
        </Pressable>

        <Pressable
          onPress={handleMorePress}
          style={({ pressed }) => [styles.more, pressed && styles.pressed]}
          accessibilityLabel="Session options"
        >
          <Ionicons
            name="ellipsis-horizontal"
            size={20}
            color={theme.colors.textPrimary}
          />
        </Pressable>
      </View>

      <ConfirmModal
        visible={endModalOpen}
        title={session.planName ?? activeExercise?.name ?? 'Active Session'}
        message="End this workout session? Any logged sets will be saved to history."
        cancelText="Cancel"
        confirmText="End Session"
        onCancel={() => setEndModalOpen(false)}
        onConfirm={() => {
          setEndModalOpen(false);
          onEndSession();
        }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  status: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.accent,
  },
  statusText: {
    flexShrink: 1,
    color: theme.colors.accent,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timer: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  exercise: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 18,
    marginTop: theme.space.md,
  },
  prevSet: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    marginTop: 4,
  },
  prevSetStrong: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.space.sm,
    marginTop: theme.space.md,
  },
  resume: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.sm,
    minHeight: theme.minTapHeight + 4,
    backgroundColor: theme.colors.surfaceHigh,
    borderRadius: theme.radius.card,
  },
  resumeText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    letterSpacing: 0.8,
  },
  more: {
    width: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceHigh,
    borderRadius: theme.radius.card,
  },
  pressed: { opacity: 0.8 },
});
