import { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../components/layout/Screen';
import BackHeader from '../components/layout/BackHeader';
import Card from '../components/ui/Card';
import ActionSheetModal from '../components/ui/ActionSheetModal';
import ConfirmModal from '../components/ui/ConfirmModal';
import {
  formatSetSummary,
  getBestSet,
  resolveExerciseTracking,
} from '../lib/exerciseTracking';
import { useAppDispatch, useAppSelector } from '../store';
import { selectAllExercises } from '../store/exercisesSlice';
import {
  deleteWorkoutRecord,
  selectHistory,
  type WorkoutRecord,
} from '../store/historySlice';
import { selectPlans } from '../store/plansSlice';
import type { LoggedSet } from '../store/sessionSlice';
import { theme } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'PlanHistory'>;

type PlanDayExercise = {
  name: string;
  muscle: string;
  done: boolean;
  sets: LoggedSet[];
};

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function formatDuration(startedAt: number, endedAt: number): string {
  const mins = Math.max(1, Math.round((endedAt - startedAt) / 60000));
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`;
}

function formatVolume(volume: number): string {
  return `${Math.round(volume).toLocaleString('en-US')} kg`;
}

export default function PlanHistoryScreen({ navigation, route }: Props) {
  const { planName } = route.params;
  const dispatch = useAppDispatch();
  const history = useAppSelector(selectHistory);
  const plans = useAppSelector(selectPlans);
  const allExercises = useAppSelector(selectAllExercises);
  const [actionSession, setActionSession] = useState<WorkoutRecord | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const normalizedPlanName = planName.trim().toLowerCase();

  const matchedPlan = useMemo(
    () =>
      plans.find(
        (p) => p.name.trim().toLowerCase() === normalizedPlanName,
      ),
    [plans, normalizedPlanName],
  );

  const sessions = useMemo(
    () =>
      history
        .filter(
          (w) =>
            (w.planName ?? 'Freestyle Workout').trim().toLowerCase() ===
            normalizedPlanName,
        )
        .sort((a, b) => b.startedAt - a.startedAt),
    [history, normalizedPlanName],
  );

  const [expandedSessions, setExpandedSessions] = useState<
    Record<string, boolean>
  >({});
  const [expandedExerciseKey, setExpandedExerciseKey] = useState<string | null>(
    null,
  );

  function toggleSession(sessionId: string) {
    setExpandedSessions((prev) => ({
      ...prev,
      [sessionId]: !prev[sessionId],
    }));
  }

  function buildExercisesForSession(
    sessionExercises: (typeof sessions)[number]['exercises'],
  ): PlanDayExercise[] {
    const loggedMap = new Map(
      sessionExercises.map((ex) => [ex.name.trim().toLowerCase(), ex]),
    );

    if (!matchedPlan) {
      return sessionExercises.map((ex) => ({
        name: ex.name,
        muscle: ex.muscle,
        done: ex.sets.length > 0,
        sets: ex.sets,
      }));
    }

    const seen = new Set<string>();
    const list: PlanDayExercise[] = matchedPlan.exercises.map((pe) => {
      const key = pe.name.trim().toLowerCase();
      seen.add(key);
      const logged = loggedMap.get(key);
      return {
        name: pe.name,
        muscle: pe.muscle,
        done: Boolean(logged && logged.sets.length > 0),
        sets: logged?.sets ?? [],
      };
    });

    for (const ex of sessionExercises) {
      const key = ex.name.trim().toLowerCase();
      if (!seen.has(key)) {
        list.push({
          name: ex.name,
          muscle: ex.muscle,
          done: ex.sets.length > 0,
          sets: ex.sets,
        });
      }
    }

    return list;
  }

  return (
    <Screen scroll={false}>
      <BackHeader title={planName} onBack={() => navigation.goBack()} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {sessions.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons
              name="calendar-outline"
              size={36}
              color={theme.colors.textSecondary}
            />
            <Text style={styles.emptyText}>
              No sessions logged for this plan yet.
            </Text>
          </View>
        ) : (
          sessions.map((session) => {
            const items = buildExercisesForSession(session.exercises);
            const doneCount = items.filter((i) => i.done).length;
            const totalSets = items.reduce((acc, i) => acc + i.sets.length, 0);
            const totalVolume = items.reduce(
              (acc, i) =>
                acc +
                i.sets.reduce(
                  (sAcc, s) => sAcc + (s.weight ?? 0) * (s.reps ?? 0),
                  0,
                ),
              0,
            );
            const isSessionOpen = Boolean(expandedSessions[session.id]);

            return (
              <Card key={session.id} style={styles.dateCard}>
                <Pressable
                  onPress={() => toggleSession(session.id)}
                  onLongPress={() => setActionSession(session)}
                  delayLongPress={300}
                  style={styles.dateHeader}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isSessionOpen }}
                >
                  <View style={styles.dateHeaderLeft}>
                    <Text style={styles.dateTitle}>
                      {formatDate(session.startedAt)}
                    </Text>
                    <Text style={styles.dateMeta}>
                      {formatDuration(session.startedAt, session.endedAt)} ·{' '}
                      {totalSets} {totalSets === 1 ? 'set' : 'sets'} ·{' '}
                      {formatVolume(totalVolume)}
                    </Text>
                  </View>

                  <View style={styles.dateHeaderRight}>
                    <View style={styles.completionBadge}>
                      <Text style={styles.completionText}>
                        <Text style={styles.completionDone}>{doneCount}</Text>/
                        {items.length}
                      </Text>
                    </View>
                    <Ionicons
                      name={isSessionOpen ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={theme.colors.textSecondary}
                    />
                  </View>
                </Pressable>

                {isSessionOpen && (
                  <View style={styles.exerciseList}>
                    {items.map((ex, idx) => {
                      const rowKey = `${session.id}-${ex.name}-${idx}`;
                      const hasSets = ex.sets.length > 0;
                      const isExpanded =
                        hasSets && expandedExerciseKey === rowKey;
                      const tracking = resolveExerciseTracking(
                        ex.name,
                        allExercises,
                      );
                      const best = getBestSet(
                        ex.sets,
                        tracking.trackingType,
                        tracking.distanceUnit,
                      );
                      const bestSet = best
                        ? formatSetSummary(
                            best,
                            tracking.trackingType,
                            tracking.distanceUnit,
                          )
                        : null;

                      return (
                        <View key={rowKey} style={styles.exerciseWrap}>
                          <Pressable
                            disabled={!hasSets}
                            onPress={() =>
                              setExpandedExerciseKey((prev) =>
                                prev === rowKey ? null : rowKey,
                              )
                            }
                            style={[
                              styles.exerciseRow,
                              !ex.done && styles.exerciseRowMuted,
                            ]}
                          >
                            <View style={styles.exerciseLeft}>
                              <Ionicons
                                name={
                                  ex.done
                                    ? 'checkmark-circle'
                                    : 'ellipse-outline'
                                }
                                size={18}
                                color={
                                  ex.done
                                    ? theme.colors.accent
                                    : theme.colors.textSecondary
                                }
                              />
                              <View style={styles.exerciseText}>
                                <Text
                                  style={[
                                    styles.exerciseName,
                                    !ex.done && styles.exerciseNameMuted,
                                  ]}
                                  numberOfLines={1}
                                >
                                  {ex.name}
                                </Text>
                                <Text style={styles.exerciseMeta}>
                                  {ex.done
                                    ? `${ex.sets.length} ${ex.sets.length === 1 ? 'set' : 'sets'}${bestSet ? ` · Best ${bestSet}` : ''}`
                                    : 'Not completed'}
                                </Text>
                              </View>
                            </View>

                            {hasSets && (
                              <Ionicons
                                name={
                                  isExpanded ? 'chevron-up' : 'chevron-down'
                                }
                                size={16}
                                color={theme.colors.textSecondary}
                              />
                            )}
                          </Pressable>

                          {isExpanded && (
                            <View style={styles.setsList}>
                              {ex.sets.map((set, setIdx) => (
                                <View key={setIdx} style={styles.loggedRow}>
                                  <Text style={styles.loggedSetNum}>
                                    SET {setIdx + 1}
                                  </Text>
                                  <Text style={styles.loggedVal}>
                                    {formatSetSummary(
                                      set,
                                      tracking.trackingType,
                                      tracking.distanceUnit,
                                    )}
                                  </Text>
                                </View>
                              ))}
                            </View>
                          )}
                        </View>
                      );
                    })}
                  </View>
                )}
              </Card>
            );
          })
        )}
      </ScrollView>

      <ActionSheetModal
        visible={actionSession !== null}
        title={actionSession?.planName ?? 'Freestyle Workout'}
        subtitle={
          actionSession ? formatDate(actionSession.startedAt) : undefined
        }
        onClose={() => setActionSession(null)}
        options={
          actionSession
            ? [
                {
                  label: 'Edit in Day Log',
                  icon: 'create-outline',
                  tone: 'accent',
                  onPress: () =>
                    navigation.navigate('DayLog', {
                      dateMs: actionSession.startedAt,
                    }),
                },
                {
                  label: 'Delete Workout Log',
                  icon: 'trash-outline',
                  tone: 'danger',
                  onPress: () => setDeleteId(actionSession.id),
                },
              ]
            : []
        }
      />

      <ConfirmModal
        visible={deleteId !== null}
        title="Delete Workout Log"
        message="Are you sure you want to delete this workout log? This cannot be undone."
        cancelText="Cancel"
        confirmText="Delete"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) dispatch(deleteWorkoutRecord(deleteId));
          setDeleteId(null);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    padding: theme.space.md,
    paddingBottom: theme.space.xl,
    gap: theme.space.sm,
  },
  dateCard: {
    gap: theme.space.md,
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space.sm,
  },
  dateHeaderLeft: {
    flex: 1,
    gap: 2,
  },
  dateTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 16,
  },
  dateMeta: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  dateHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  completionBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  completionText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  completionDone: {
    color: theme.colors.accent,
  },
  exerciseList: {
    gap: theme.space.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.space.sm,
  },
  exerciseWrap: {
    gap: 6,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.space.sm,
  },
  exerciseRowMuted: {
    opacity: 0.65,
  },
  exerciseLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  exerciseText: {
    flex: 1,
    gap: 2,
  },
  exerciseName: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 14,
  },
  exerciseNameMuted: {
    color: theme.colors.textSecondary,
  },
  exerciseMeta: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  setsList: {
    gap: 4,
    paddingLeft: theme.space.md,
  },
  loggedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  loggedSetNum: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 0.5,
  },
  loggedDetail: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  loggedVal: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 14,
  },
  empty: {
    paddingVertical: 64,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 14,
  },
});
