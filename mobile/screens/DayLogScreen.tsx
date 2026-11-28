import { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import BackHeader from '../components/layout/BackHeader';
import Screen from '../components/layout/Screen';
import ConfirmModal from '../components/ui/ConfirmModal';
import PrimaryBtn from '../components/ui/PrimaryBtn';
import ExercisePickerModal from '../components/workout/ExercisePickerModal';
import PlanCard from '../components/workout/PlanCard';
import PlanExerciseRow from '../components/workout/PlanExerciseRow';
import type { Plan } from '../data/plans';
import {
  formatNumber,
  formatSetSummary,
  resolveExerciseTracking,
  toDisplayWeight,
} from '../lib/exerciseTracking';
import { confirmOrStartSession } from '../lib/sessionGuard';
import { useAppDispatch, useAppSelector } from '../store';
import { selectAllExercises } from '../store/exercisesSlice';
import { selectHistory, updateWorkoutRecord } from '../store/historySlice';
import { selectPlans } from '../store/plansSlice';
import { selectProfile } from '../store/profileSlice';
import {
  selectExercise,
  startSession,
  type SessionExercise,
} from '../store/sessionSlice';
import { theme } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'DayLog'>;

function toDateKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function DayLogScreen({ navigation, route }: Props) {
  const { dateMs } = route.params;
  const dispatch = useAppDispatch();
  const history = useAppSelector(selectHistory);
  const plans = useAppSelector(selectPlans);
  const allExercises = useAppSelector(selectAllExercises);
  const activeSession = useAppSelector((state) => state.session.active);
  const profile = useAppSelector(selectProfile);
  const unit = profile.unit;
  const defaultRestSec = Number(profile.restSec) || 90;

  const dateKey = toDateKey(dateMs);
  const isToday = dateKey === toDateKey(Date.now());
  const dateTitle = new Date(dateMs).toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const dayWorkouts = useMemo(
    () => history.filter((w) => toDateKey(w.startedAt) === dateKey),
    [history, dateKey],
  );

  // Flatten all exercises across the day's workouts for the card stream
  const dayExercises = useMemo(() => {
    const list: {
      workoutId: string;
      planName: string | null;
      exerciseIndex: number;
      exercise: SessionExercise;
    }[] = [];
    for (const w of dayWorkouts) {
      w.exercises.forEach((ex, idx) => {
        if (ex.sets.length > 0) {
          list.push({
            workoutId: w.id,
            planName: w.planName,
            exerciseIndex: idx,
            exercise: ex,
          });
        }
      });
    }
    return list;
  }, [dayWorkouts]);

  const summaryStats = useMemo(() => {
    let totalSets = 0;
    let totalVolumeKg = 0;
    const planLabels = new Set<string>();
    for (const item of dayExercises) {
      if (item.planName) planLabels.add(item.planName);
      totalSets += item.exercise.sets.length;
      for (const s of item.exercise.sets) {
        if (s.weight && s.reps) {
          totalVolumeKg += s.weight * s.reps;
        }
      }
    }
    const badgeLabel =
      planLabels.size > 0
        ? Array.from(planLabels).join(' · ')
        : 'Freestyle Workout';
    return {
      badgeLabel,
      exerciseCount: dayExercises.length,
      totalSets,
      displayVolume: Math.round(toDisplayWeight(totalVolumeKg, unit)),
    };
  }, [dayExercises, unit]);

  const [openMenuKey, setOpenMenuKey] = useState<string | null>(null);
  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [planPickerOpen, setPlanPickerOpen] = useState(false);
  const [pickedPlan, setPickedPlan] = useState<Plan | null>(null);
  const [exercisePickerOpen, setExercisePickerOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    workoutId: string;
    exerciseIndex: number;
    name: string;
  } | null>(null);

  function handleDeleteExercise() {
    if (!deleteTarget) return;
    const workout = dayWorkouts.find((w) => w.id === deleteTarget.workoutId);
    if (workout) {
      const remaining = workout.exercises.filter(
        (_, i) => i !== deleteTarget.exerciseIndex,
      );
      dispatch(updateWorkoutRecord({ id: workout.id, exercises: remaining }));
    }
    setOpenMenuKey(null);
    setDeleteTarget(null);
  }

  function handleSelectPlan(plan: Plan) {
    setPlanPickerOpen(false);
    if (isToday) {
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
              exercises: plan.exercises.map((ex) => ({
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
      return;
    }
    setPickedPlan(plan);
  }

  function handleSelectExercises(selectedIds: string[]) {
    setExercisePickerOpen(false);
    if (selectedIds.length === 0) return;
    const first = allExercises.find((e) => e.id === selectedIds[0]);
    if (!first) return;

    if (isToday) {
      confirmOrStartSession({
        activeSession,
        nextLabel: first.name,
        dispatch,
        onGoToPending: (screen) => navigation.navigate(screen),
        onStartNew: () => {
          dispatch(
            startSession({
              planName: null,
              defaultRestSec,
              exercises: selectedIds
                .map((id) => allExercises.find((e) => e.id === id))
                .filter((e): e is NonNullable<typeof e> => Boolean(e))
                .map((ex) => ({
                  name: ex.name,
                  muscle: ex.muscle.toUpperCase(),
                  targetSets: 3,
                  targetReps: '8-12',
                  trackingType: ex.trackingType,
                  distanceUnit: ex.distanceUnit,
                  sets: [],
                  completed: false,
                })),
            }),
          );
          if (selectedIds.length === 1) {
            dispatch(selectExercise(0));
            navigation.navigate('ActiveExercise');
          } else {
            navigation.navigate('ActivePlan');
          }
        },
      });
      return;
    }

    const existingFreestyle = dayWorkouts.find((w) => w.planName === null);
    navigation.navigate('ActiveExercise', {
      dayLog: {
        dateMs,
        workoutId: existingFreestyle?.id,
        planName: null,
        exercise: {
          name: first.name,
          muscle: first.muscle.toUpperCase(),
          targetSets: 3,
          targetReps: '8-12',
          trackingType: first.trackingType,
          distanceUnit: first.distanceUnit,
          sets: [],
          completed: true,
        },
      },
    });
  }

  return (
    <Screen scroll={false}>
      <BackHeader title={dateTitle} onBack={() => navigation.goBack()} />

      {dayExercises.length === 0 ? (
        <View style={styles.emptyRoot}>
          <View style={styles.emptyCenter}>
            <Svg width={96} height={96} viewBox="0 0 96 96" fill="none">
              <Rect
                x={14}
                y={20}
                width={68}
                height={62}
                rx={12}
                fill={theme.colors.surface}
                stroke={theme.colors.border}
                strokeWidth={2}
              />
              <Path
                d="M14 34H82"
                stroke={theme.colors.border}
                strokeWidth={2}
              />
              <Line
                x1={32}
                y1={12}
                x2={32}
                y2={24}
                stroke={theme.colors.textSecondary}
                strokeWidth={3}
                strokeLinecap="round"
              />
              <Line
                x1={64}
                y1={12}
                x2={64}
                y2={24}
                stroke={theme.colors.textSecondary}
                strokeWidth={3}
                strokeLinecap="round"
              />
              <Line
                x1={28}
                y1={48}
                x2={56}
                y2={48}
                stroke={theme.colors.surfaceHigh}
                strokeWidth={3}
                strokeLinecap="round"
              />
              <Line
                x1={28}
                y1={60}
                x2={46}
                y2={60}
                stroke={theme.colors.surfaceHigh}
                strokeWidth={3}
                strokeLinecap="round"
              />
              <Circle
                cx={68}
                cy={66}
                r={14}
                fill={theme.colors.surfaceActive}
                stroke={theme.colors.accent}
                strokeWidth={2}
              />
              <Path
                d="M68 60V72M62 66H74"
                stroke={theme.colors.accent}
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            </Svg>
            <Text style={styles.emptyTitle}>No logs for this day</Text>
            <Text style={styles.emptySub}>
              Nothing recorded on {dateTitle}. Tap below to add a plan or
              exercise.
            </Text>
          </View>

          <SafeAreaView edges={['bottom']} style={styles.stickyFooter}>
            <PrimaryBtn
              title="Add Logs"
              icon="add"
              onPress={() => setAddSheetOpen(true)}
            />
          </SafeAreaView>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Day Overview Summary */}
          <View style={styles.summary}>
            <View style={styles.planPill}>
              <Text style={styles.planPillText} numberOfLines={1}>
                {summaryStats.badgeLabel.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.summaryMeta}>
              {summaryStats.exerciseCount}{' '}
              {summaryStats.exerciseCount === 1 ? 'exercise' : 'exercises'} ·{' '}
              {summaryStats.totalSets}{' '}
              {summaryStats.totalSets === 1 ? 'set' : 'sets'} ·{' '}
              {formatNumber(summaryStats.displayVolume)} {unit} volume
            </Text>
          </View>

          {/* Exercise Cards Stream */}
          <View style={styles.cardsStream}>
            {dayExercises.map((entry) => {
              const cardKey = `${entry.workoutId}-${entry.exerciseIndex}`;
              const menuOpen = openMenuKey === cardKey;
              const tracking = resolveExerciseTracking(
                entry.exercise.name,
                allExercises,
                entry.exercise,
              );

              return (
                <View key={cardKey} style={styles.exCard}>
                  <View style={styles.exHeader}>
                    <View style={styles.exTitleWrap}>
                      <Text style={styles.exTitle} numberOfLines={1}>
                        {entry.exercise.name}
                      </Text>
                      <Text style={styles.exMuscle} numberOfLines={1}>
                        {entry.exercise.muscle}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() =>
                        setOpenMenuKey((prev) =>
                          prev === cardKey ? null : cardKey,
                        )
                      }
                      style={styles.moreBtn}
                      accessibilityLabel="Exercise options"
                    >
                      <Ionicons
                        name="ellipsis-horizontal"
                        size={20}
                        color={theme.colors.textSecondary}
                      />
                    </Pressable>
                  </View>

                  {menuOpen && (
                    <View style={styles.actionDropdown}>
                      <Text style={styles.dropdownLabel}>Exercise options</Text>
                      <Pressable
                        onPress={() =>
                          setDeleteTarget({
                            workoutId: entry.workoutId,
                            exerciseIndex: entry.exerciseIndex,
                            name: entry.exercise.name,
                          })
                        }
                        style={({ pressed }) => [
                          styles.dropdownDeleteBtn,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.dropdownDeleteText}>
                          DELETE EXERCISE
                        </Text>
                      </Pressable>
                    </View>
                  )}

                  <View style={styles.setsContainer}>
                    {entry.exercise.sets.map((s, si) => (
                      <Pressable
                        key={si}
                        onPress={() =>
                          navigation.navigate('ActiveExercise', {
                            dayLog: {
                              dateMs,
                              workoutId: entry.workoutId,
                              planName: entry.planName,
                              exerciseIndex: entry.exerciseIndex,
                              exercise: entry.exercise,
                              initialSetIndex: si,
                            },
                          })
                        }
                        style={({ pressed }) => [
                          styles.setRow,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.setNum}>SET {si + 1}</Text>
                        <Text style={styles.setVal}>
                          {formatSetSummary(
                            s,
                            tracking.trackingType,
                            tracking.distanceUnit,
                            unit,
                          ).toUpperCase()}
                        </Text>
                        <View style={styles.checkCircle}>
                          <Ionicons
                            name="checkmark"
                            size={16}
                            color={theme.colors.textOnAccent}
                          />
                        </View>
                      </Pressable>
                    ))}
                  </View>
                </View>
              );
            })}

            <Pressable
              onPress={() => setAddSheetOpen(true)}
              style={({ pressed }) => [
                styles.addLogBottomBtn,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="add"
                size={20}
                color={theme.colors.textSecondary}
              />
              <Text style={styles.addLogBottomText}>+ Add log</Text>
            </Pressable>
          </View>
        </ScrollView>
      )}

      {/* "Add to this day" Bottom Sheet */}
      <Modal
        visible={addSheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setAddSheetOpen(false)}
      >
        <View style={styles.sheetOverlay}>
          <Pressable
            style={styles.backdrop}
            onPress={() => setAddSheetOpen(false)}
          />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Add to this day</Text>
              <Pressable
                onPress={() => setAddSheetOpen(false)}
                hitSlop={8}
                style={styles.sheetCloseBtn}
                accessibilityLabel="Close modal"
              >
                <Ionicons
                  name="close"
                  size={20}
                  color={theme.colors.textSecondary}
                />
              </Pressable>
            </View>

            <View style={styles.sheetBody}>
              <Pressable
                onPress={() => {
                  setAddSheetOpen(false);
                  setPlanPickerOpen(true);
                }}
                style={({ pressed }) => [
                  styles.optionCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.optionLeft}>
                  <View style={styles.optionIconCapsule}>
                    <Ionicons
                      name="repeat"
                      size={22}
                      color={theme.colors.accent}
                    />
                  </View>
                  <View style={styles.optionTextWrap}>
                    <Text style={styles.optionTitle}>Choose a plan</Text>
                    <Text style={styles.optionSub} numberOfLines={1}>
                      Start from an existing workout plan or split
                    </Text>
                  </View>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={theme.colors.textSecondary}
                />
              </Pressable>

              <Pressable
                onPress={() => {
                  setAddSheetOpen(false);
                  setExercisePickerOpen(true);
                }}
                style={({ pressed }) => [
                  styles.optionCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.optionLeft}>
                  <View style={styles.optionIconCapsule}>
                    <Ionicons
                      name="barbell"
                      size={22}
                      color={theme.colors.accent}
                    />
                  </View>
                  <View style={styles.optionTextWrap}>
                    <Text style={styles.optionTitle}>Pick exercises</Text>
                    <Text style={styles.optionSub} numberOfLines={1}>
                      Build a custom log exercise by exercise
                    </Text>
                  </View>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={theme.colors.textSecondary}
                />
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Plan Picker Modal (reuses PlanCard) */}
      <Modal
        visible={planPickerOpen}
        animationType="slide"
        onRequestClose={() => setPlanPickerOpen(false)}
      >
        <SafeAreaView style={styles.fullScreenModal} edges={['top', 'bottom']}>
          <BackHeader
            title="Choose a Plan"
            onBack={() => setPlanPickerOpen(false)}
          />
          <FlatList
            data={plans}
            keyExtractor={(p) => p.id}
            contentContainerStyle={styles.planListContent}
            renderItem={({ item }) => (
              <PlanCard plan={item} onPress={() => handleSelectPlan(item)} />
            )}
          />
        </SafeAreaView>
      </Modal>

      {/* Plan Exercise Picker Modal (reuses PlanExerciseRow) */}
      <Modal
        visible={pickedPlan !== null}
        animationType="slide"
        onRequestClose={() => setPickedPlan(null)}
      >
        <SafeAreaView style={styles.fullScreenModal} edges={['top', 'bottom']}>
          <BackHeader
            title={pickedPlan?.name ?? 'Plan'}
            onBack={() => setPickedPlan(null)}
          />
          <FlatList
            data={pickedPlan?.exercises ?? []}
            keyExtractor={(ex) => ex.id}
            contentContainerStyle={styles.planListContent}
            renderItem={({ item }) => (
              <PlanExerciseRow
                item={item}
                onPress={() => {
                  const plan = pickedPlan;
                  setPickedPlan(null);
                  if (!plan) return;
                  const existingPlanWorkout = dayWorkouts.find(
                    (w) =>
                      w.planName?.trim().toLowerCase() ===
                      plan.name.trim().toLowerCase(),
                  );
                  const existingIdx = existingPlanWorkout
                    ? existingPlanWorkout.exercises.findIndex(
                        (e) =>
                          e.name.trim().toLowerCase() ===
                          item.name.trim().toLowerCase(),
                      )
                    : -1;
                  navigation.navigate('ActiveExercise', {
                    dayLog: {
                      dateMs,
                      workoutId: existingPlanWorkout?.id,
                      planName: plan.name,
                      exerciseIndex: existingIdx >= 0 ? existingIdx : undefined,
                      exercise:
                        existingIdx >= 0 && existingPlanWorkout
                          ? existingPlanWorkout.exercises[existingIdx]
                          : {
                              name: item.name,
                              muscle: item.muscle,
                              targetSets: item.targetSets ?? 3,
                              targetReps: item.targetReps ?? '8-12',
                              trackingType: item.trackingType,
                              sets: [],
                              completed: true,
                            },
                    },
                  });
                }}
              />
            )}
          />
        </SafeAreaView>
      </Modal>

      {/* Exercise Picker Modal (reuses existing component) */}
      <ExercisePickerModal
        visible={exercisePickerOpen}
        selectedIds={[]}
        onClose={() => setExercisePickerOpen(false)}
        onConfirm={handleSelectExercises}
      />

      <ConfirmModal
        visible={deleteTarget !== null}
        title="Delete Exercise"
        message={`Remove "${deleteTarget?.name ?? ''}" from ${dateTitle}?`}
        cancelText="Cancel"
        confirmText="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteExercise}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  emptyRoot: {
    flex: 1,
    justifyContent: 'space-between',
  },
  emptyCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.xl,
    gap: theme.space.sm,
  },
  emptyTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 19,
    marginTop: theme.space.sm,
  },
  emptySub: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  stickyFooter: {
    paddingHorizontal: theme.space.md,
    paddingTop: theme.space.sm,
    paddingBottom: theme.space.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  scroll: { flex: 1 },
  content: {
    padding: theme.space.md,
    paddingBottom: theme.space.xl,
  },
  summary: {
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: theme.space.md,
    gap: 6,
  },
  planPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceHigh,
  },
  planPillText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    letterSpacing: 1,
  },
  summaryMeta: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.medium,
    fontSize: 13,
  },
  cardsStream: {
    gap: theme.space.md,
  },
  exCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.space.md,
    gap: 6,
  },
  exHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  exTitleWrap: {
    flex: 1,
    paddingRight: theme.space.sm,
  },
  exTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 16,
  },
  exMuscle: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    marginTop: 2,
  },
  moreBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.sm,
  },
  actionDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.space.md,
    paddingVertical: 10,
    backgroundColor: theme.colors.surfaceHigh,
    borderRadius: theme.radius.sm,
    marginBottom: 4,
  },
  dropdownLabel: {
    color: theme.colors.danger,
    fontFamily: theme.fonts.regular,
    fontSize: 13,
  },
  dropdownDeleteBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: theme.colors.dangerBorder,
  },
  dropdownDeleteText: {
    color: theme.colors.danger,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  setsContainer: {
    gap: 6,
  },
  setRow: {
    height: 52,
    paddingHorizontal: theme.space.md,
    backgroundColor: theme.colors.surfaceRaised,
    borderRadius: theme.radius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  setNum: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    letterSpacing: 0.8,
  },
  setVal: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 15,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addLogBottomBtn: {
    minHeight: 50,
    backgroundColor: theme.colors.surfaceHigh,
    borderRadius: theme.radius.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  addLogBottomText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 15,
  },
  sheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
  },
  sheet: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderColor: theme.colors.border,
    paddingBottom: theme.space.xl,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.surfaceHigh,
    marginTop: theme.space.sm,
    marginBottom: theme.space.xs,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.sm,
  },
  sheetTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 18,
  },
  sheetCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetBody: {
    paddingHorizontal: theme.space.lg,
    gap: theme.space.md,
    marginTop: theme.space.xs,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 72,
    padding: theme.space.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  optionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    paddingRight: theme.space.sm,
  },
  optionIconCapsule: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: theme.colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTextWrap: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 16,
  },
  optionSub: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 13,
  },
  fullScreenModal: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  planListContent: {
    padding: theme.space.md,
    gap: theme.space.sm,
  },
  pressed: { opacity: 0.78 },
});
