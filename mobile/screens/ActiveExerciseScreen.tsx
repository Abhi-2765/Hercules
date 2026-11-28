import { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../components/layout/Screen';
import ConfirmModal from '../components/ui/ConfirmModal';
import PrimaryBtn from '../components/ui/PrimaryBtn';
import SecondaryBtn from '../components/ui/SecondaryBtn';
import RestTimerCard from '../components/workout/RestTimerCard';
import {
  formatSetSummary,
  resolveExerciseTracking,
  toDisplayWeight,
  toStorageKg,
} from '../lib/exerciseTracking';
import { useAppDispatch, useAppSelector } from '../store';
import { selectAllExercises } from '../store/exercisesSlice';
import {
  recordWorkout,
  selectHistory,
  updateWorkoutRecord,
} from '../store/historySlice';
import { selectProfile } from '../store/profileSlice';
import {
  dropLastSet,
  finishExercise,
  logSet,
  selectCurrentExercise,
  stopSession,
  type LoggedSet,
} from '../store/sessionSlice';
import { theme } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ActiveExercise'>;

function splitDuration(sec?: number): { mins: string; secs: string } {
  if (!sec || sec <= 0) return { mins: '', secs: '' };
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return { mins: String(m), secs: String(s).padStart(2, '0') };
}

export default function ActiveExerciseScreen({ navigation, route }: Props) {
  const dayLog = route.params?.dayLog;
  const isDayLogMode = Boolean(dayLog);

  const dispatch = useAppDispatch();
  const session = useAppSelector((state) => state.session.active);
  const storeExercise = useAppSelector(selectCurrentExercise);
  const allExercises = useAppSelector(selectAllExercises);
  const history = useAppSelector(selectHistory);
  const unit = useAppSelector(selectProfile).unit;

  const [dayLogSets, setDayLogSets] = useState<LoggedSet[]>(
    () => dayLog?.exercise.sets ?? [],
  );
  const [editingSetIndex, setEditingSetIndex] = useState<number | null>(
    dayLog?.initialSetIndex ?? null,
  );

  const exercise = isDayLogMode
    ? { ...dayLog!.exercise, sets: dayLogSets }
    : storeExercise;

  const isFromPlan = !isDayLogMode && session?.planName !== null;

  const { trackingType, distanceUnit } = useMemo(
    () =>
      resolveExerciseTracking(
        exercise?.name ?? '',
        allExercises,
        exercise ?? undefined,
      ),
    [exercise, allExercises],
  );

  const prevHistorySet = useMemo(() => {
    if (!exercise) return undefined;
    const target = exercise.name.trim().toLowerCase();
    for (const record of history) {
      const match = record.exercises.find(
        (ex) => ex.name.trim().toLowerCase() === target && ex.sets.length > 0,
      );
      if (match) return match.sets[match.sets.length - 1];
    }
    return undefined;
  }, [history, exercise]);

  const lastSet =
    isDayLogMode &&
    dayLog?.initialSetIndex !== undefined &&
    dayLog.exercise.sets[dayLog.initialSetIndex]
      ? dayLog.exercise.sets[dayLog.initialSetIndex]
      : exercise?.sets[exercise.sets.length - 1] ?? prevHistorySet;
  const initialDur = splitDuration(lastSet?.durationSec);

  const [weightText, setWeightText] = useState(
    lastSet?.weight ? String(toDisplayWeight(lastSet.weight, unit)) : '',
  );
  const [repsText, setRepsText] = useState(
    lastSet?.reps ? String(lastSet.reps) : '',
  );
  const [showExtraWeight, setShowExtraWeight] = useState(
    Boolean(lastSet?.weight && lastSet.weight > 0),
  );
  const [minsText, setMinsText] = useState(initialDur.mins);
  const [secsText, setSecsText] = useState(initialDur.secs);
  const [distanceText, setDistanceText] = useState(
    lastSet?.distance ? String(lastSet.distance) : '',
  );
  const [inputKey, setInputKey] = useState(0);
  const [alertState, setAlertState] = useState<{
    title: string;
    message: string;
    canExit?: boolean;
  } | null>(null);

  function applySetToInputs(set?: LoggedSet) {
    const dur = splitDuration(set?.durationSec);
    setWeightText(
      set?.weight ? String(toDisplayWeight(set.weight, unit)) : '',
    );
    setRepsText(set?.reps ? String(set.reps) : '');
    setShowExtraWeight(Boolean(set?.weight && set.weight > 0));
    setMinsText(dur.mins);
    setSecsText(dur.secs);
    setDistanceText(set?.distance ? String(set.distance) : '');
  }

  function handleBack() {
    Keyboard.dismiss();
    if (isDayLogMode || isFromPlan) {
      navigation.goBack();
    } else {
      navigation.navigate('Tabs', { screen: 'Home' });
    }
  }

  function hasAnyInput(): boolean {
    if (trackingType === 'weight_reps') {
      return weightText.trim() !== '' || repsText.trim() !== '';
    }
    if (trackingType === 'reps_only') {
      return (
        repsText.trim() !== '' ||
        (showExtraWeight && weightText.trim() !== '')
      );
    }
    if (trackingType === 'duration') {
      return minsText.trim() !== '' || secsText.trim() !== '';
    }
    return (
      distanceText.trim() !== '' ||
      minsText.trim() !== '' ||
      secsText.trim() !== ''
    );
  }

  function parseCurrentSet():
    | { set: LoggedSet }
    | { errorTitle: string; errorMessage: string } {
    if (trackingType === 'weight_reps') {
      const rawWeight = parseFloat(weightText);
      const reps = parseInt(repsText, 10);
      if (
        Number.isNaN(rawWeight) ||
        rawWeight <= 0 ||
        Number.isNaN(reps) ||
        reps <= 0
      ) {
        return {
          errorTitle: 'Invalid Set',
          errorMessage: 'Enter a valid weight and rep count.',
        };
      }
      return { set: { weight: toStorageKg(rawWeight, unit), reps } };
    }

    if (trackingType === 'reps_only') {
      const reps = parseInt(repsText, 10);
      if (Number.isNaN(reps) || reps <= 0) {
        return {
          errorTitle: 'Invalid Set',
          errorMessage: 'Enter a valid rep count.',
        };
      }
      const rawExtra =
        showExtraWeight && weightText.trim() !== ''
          ? parseFloat(weightText)
          : 0;
      if (
        showExtraWeight &&
        weightText.trim() !== '' &&
        (Number.isNaN(rawExtra) || rawExtra < 0)
      ) {
        return {
          errorTitle: 'Invalid Weight',
          errorMessage: 'Enter a valid extra weight.',
        };
      }
      const extraWeightKg = rawExtra > 0 ? toStorageKg(rawExtra, unit) : 0;
      return {
        set: extraWeightKg > 0 ? { reps, weight: extraWeightKg } : { reps },
      };
    }

    const mins = minsText.trim() === '' ? 0 : parseInt(minsText, 10);
    const secs = secsText.trim() === '' ? 0 : parseInt(secsText, 10);
    if (
      Number.isNaN(mins) ||
      mins < 0 ||
      Number.isNaN(secs) ||
      secs < 0 ||
      secs >= 60
    ) {
      return {
        errorTitle: 'Invalid Time',
        errorMessage: 'Enter valid minutes and seconds (00–59).',
      };
    }
    const durationSec = mins * 60 + secs;
    if (durationSec <= 0) {
      return {
        errorTitle: 'Invalid Time',
        errorMessage: 'Duration must be greater than 0.',
      };
    }

    if (trackingType === 'duration') {
      return { set: { durationSec } };
    }

    const distance = parseFloat(distanceText);
    if (Number.isNaN(distance) || distance <= 0) {
      return {
        errorTitle: 'Invalid Distance',
        errorMessage: `Enter a valid distance in ${distanceUnit}.`,
      };
    }
    return { set: { distance, durationSec } };
  }

  function handleNextSet() {
    const parsed = parseCurrentSet();
    if ('errorTitle' in parsed) {
      setAlertState({ title: parsed.errorTitle, message: parsed.errorMessage });
      return;
    }
    Keyboard.dismiss();
    if (isDayLogMode) {
      if (editingSetIndex !== null) {
        setDayLogSets((prev) =>
          prev.map((s, i) => (i === editingSetIndex ? parsed.set : s)),
        );
        setEditingSetIndex(null);
      } else {
        setDayLogSets((prev) => [...prev, parsed.set]);
      }
    } else {
      dispatch(logSet(parsed.set));
    }
    applySetToInputs(undefined);
    setInputKey((k) => k + 1);
  }

  function handleDropSet() {
    if (!exercise) return;
    if (isDayLogMode) {
      if (dayLogSets.length > 0) {
        const prevSet = dayLogSets[dayLogSets.length - 2];
        setDayLogSets((prev) => prev.slice(0, -1));
        setEditingSetIndex(null);
        applySetToInputs(prevSet);
      } else {
        applySetToInputs(undefined);
      }
      setInputKey((k) => k + 1);
      return;
    }
    if (exercise.sets.length > 0) {
      const prevSet = exercise.sets[exercise.sets.length - 2];
      dispatch(dropLastSet());
      applySetToInputs(prevSet);
    } else {
      applySetToInputs(undefined);
    }
    setInputKey((k) => k + 1);
  }

  function handleSaveDayLog() {
    if (!dayLog) return;
    let finalSets = [...dayLogSets];
    if (hasAnyInput()) {
      const parsed = parseCurrentSet();
      if ('errorTitle' in parsed) {
        setAlertState({
          title: parsed.errorTitle,
          message: parsed.errorMessage,
        });
        return;
      }
      if (editingSetIndex !== null) {
        finalSets = finalSets.map((s, i) =>
          i === editingSetIndex ? parsed.set : s,
        );
      } else {
        finalSets.push(parsed.set);
      }
    }

    Keyboard.dismiss();
    const updatedEx = {
      ...dayLog.exercise,
      sets: finalSets,
      completed: finalSets.length > 0,
    };

    if (dayLog.workoutId) {
      const workout = history.find((w) => w.id === dayLog.workoutId);
      if (workout) {
        const nextExercises =
          dayLog.exerciseIndex !== undefined && dayLog.exerciseIndex >= 0
            ? workout.exercises.map((ex, i) =>
                i === dayLog.exerciseIndex ? updatedEx : ex,
              )
            : [...workout.exercises, updatedEx];
        dispatch(
          updateWorkoutRecord({
            id: workout.id,
            exercises: nextExercises,
          }),
        );
      }
    } else if (finalSets.length > 0) {
      dispatch(
        recordWorkout({
          planName: dayLog.planName ?? null,
          startedAt: dayLog.dateMs,
          endedAt: dayLog.dateMs,
          exercises: [updatedEx],
        }),
      );
    }
    navigation.goBack();
  }

  function finishNow() {
    Keyboard.dismiss();
    if (isFromPlan) {
      dispatch(finishExercise());
      navigation.goBack();
    } else {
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
      navigation.navigate('Tabs', { screen: 'Home' });
    }
  }

  function handleFinishExercise() {
    if (!hasAnyInput()) {
      finishNow();
      return;
    }
    const parsed = parseCurrentSet();
    if ('set' in parsed) {
      dispatch(logSet(parsed.set));
      finishNow();
      return;
    }
    setAlertState({
      title: 'Incomplete Set',
      message:
        'You have unsaved values in the current set. Fill all fields to save it, or exit without saving this set.',
      canExit: true,
    });
  }

  function handleInfo() {
    if (!exercise) return;
    setAlertState({
      title: exercise.name,
      message: `Target: ${exercise.targetSets} sets × ${exercise.targetReps}`,
    });
  }

  if (!exercise) {
    return (
      <Screen scroll={false}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No active exercise selected.</Text>
          <SecondaryBtn title="Go Back" onPress={handleBack} />
        </View>
      </Screen>
    );
  }

  const nextSetNumber = exercise.sets.length + 1;

  return (
    <Screen scroll={false}>
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          hitSlop={12}
          style={styles.headerSide}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {exercise.name}
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {exercise.muscle}
          </Text>
        </View>

        <Pressable
          onPress={handleInfo}
          hitSlop={12}
          style={[styles.headerSide, styles.headerRight]}
          accessibilityLabel="Exercise info"
        >
          <Ionicons
            name="information-circle-outline"
            size={22}
            color={theme.colors.textSecondary}
          />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {exercise.sets.length > 0 && (
          <View style={styles.loggedList}>
            {exercise.sets.map((s, idx) => {
              const isEditingThis = isDayLogMode && editingSetIndex === idx;
              return (
                <Pressable
                  key={idx}
                  disabled={!isDayLogMode}
                  onPress={() => {
                    setEditingSetIndex(idx);
                    applySetToInputs(s);
                    setInputKey((k) => k + 1);
                  }}
                  style={[
                    styles.loggedRow,
                    isEditingThis && styles.loggedRowEditing,
                  ]}
                >
                  <Text style={styles.loggedSetNum}>SET {idx + 1}</Text>
                  <View style={styles.loggedRight}>
                    <Text style={styles.loggedVal}>
                      {formatSetSummary(s, trackingType, distanceUnit, unit)}
                    </Text>
                    <Ionicons
                      name="checkmark-circle"
                      size={22}
                      color={theme.colors.accent}
                    />
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={styles.activeCard}>
          <View style={styles.activeHeader}>
            <View style={styles.activeTitleRow}>
              <Text style={styles.activeSetTitle}>
                SET{' '}
                {isDayLogMode && editingSetIndex !== null
                  ? editingSetIndex + 1
                  : nextSetNumber}
                {isFromPlan && exercise.targetSets > 0
                  ? ` OF ${exercise.targetSets}`
                  : ''}
              </Text>
              <View style={styles.currentBadge}>
                <Text style={styles.currentBadgeText}>
                  {isDayLogMode && editingSetIndex !== null
                    ? 'EDITING'
                    : 'CURRENT'}
                </Text>
              </View>
            </View>

            <Pressable onPress={handleDropSet} style={styles.dropBtn}>
              <Text style={styles.dropBtnText}>DROP</Text>
            </Pressable>
          </View>

          {trackingType === 'weight_reps' && (
            <View style={styles.inputsGrid}>
              <View style={styles.inputBox}>
                <Text style={styles.inputLabel}>
                  WEIGHT ({unit.toUpperCase()})
                </Text>
                <TextInput
                  key={`weight-${inputKey}`}
                  defaultValue={weightText}
                  onChangeText={setWeightText}
                  placeholder="0.0"
                  placeholderTextColor={theme.colors.textSecondary}
                  keyboardType="decimal-pad"
                  style={styles.bigInput}
                />
              </View>

              <View style={styles.inputBox}>
                <Text style={styles.inputLabel}>REPS</Text>
                <TextInput
                  key={`reps-${inputKey}`}
                  defaultValue={repsText}
                  onChangeText={setRepsText}
                  placeholder="0"
                  placeholderTextColor={theme.colors.textSecondary}
                  keyboardType="number-pad"
                  style={styles.bigInput}
                />
              </View>
            </View>
          )}

          {trackingType === 'reps_only' && (
            <View style={styles.repsOnlyWrap}>
              <View style={styles.inputsGrid}>
                <View style={styles.inputBox}>
                  <Text style={styles.inputLabel}>REPS</Text>
                  <TextInput
                    key={`reps-only-${inputKey}`}
                    defaultValue={repsText}
                    onChangeText={setRepsText}
                    placeholder="0"
                    placeholderTextColor={theme.colors.textSecondary}
                    keyboardType="number-pad"
                    style={styles.bigInput}
                  />
                </View>

                {showExtraWeight && (
                  <View style={styles.inputBox}>
                    <Text style={styles.inputLabel}>
                      EXTRA WEIGHT ({unit.toUpperCase()})
                    </Text>
                    <TextInput
                      key={`extra-weight-${inputKey}`}
                      defaultValue={weightText}
                      onChangeText={setWeightText}
                      placeholder="0.0"
                      placeholderTextColor={theme.colors.textSecondary}
                      keyboardType="decimal-pad"
                      style={styles.bigInput}
                    />
                  </View>
                )}
              </View>

              <Pressable
                onPress={() => {
                  if (showExtraWeight) {
                    setWeightText('');
                  }
                  setShowExtraWeight((v) => !v);
                }}
                style={styles.extraToggle}
              >
                <Ionicons
                  name={showExtraWeight ? 'remove-circle-outline' : 'add-circle-outline'}
                  size={16}
                  color={theme.colors.accent}
                />
                <Text style={styles.extraToggleText}>
                  {showExtraWeight
                    ? 'Remove extra weight'
                    : `+ Extra weight (${unit})`}
                </Text>
              </Pressable>
            </View>
          )}

          {trackingType === 'duration' && (
            <View style={styles.inputsGrid}>
              <View style={styles.inputBox}>
                <Text style={styles.inputLabel}>MINUTES</Text>
                <TextInput
                  key={`mins-${inputKey}`}
                  defaultValue={minsText}
                  onChangeText={setMinsText}
                  placeholder="00"
                  placeholderTextColor={theme.colors.textSecondary}
                  keyboardType="number-pad"
                  style={styles.bigInput}
                />
              </View>

              <View style={styles.inputBox}>
                <Text style={styles.inputLabel}>SECONDS</Text>
                <TextInput
                  key={`secs-${inputKey}`}
                  defaultValue={secsText}
                  onChangeText={setSecsText}
                  placeholder="00"
                  placeholderTextColor={theme.colors.textSecondary}
                  keyboardType="number-pad"
                  maxLength={2}
                  style={styles.bigInput}
                />
              </View>
            </View>
          )}

          {trackingType === 'distance_time' && (
            <View style={styles.inputsGrid}>
              <View style={styles.inputBox}>
                <Text style={styles.inputLabel}>
                  DISTANCE ({distanceUnit.toUpperCase()})
                </Text>
                <TextInput
                  key={`dist-${inputKey}`}
                  defaultValue={distanceText}
                  onChangeText={setDistanceText}
                  placeholder={distanceUnit === 'm' ? '0' : '0.0'}
                  placeholderTextColor={theme.colors.textSecondary}
                  keyboardType="decimal-pad"
                  style={styles.bigInput}
                />
              </View>

              <View style={styles.inputBox}>
                <Text style={styles.inputLabel}>TIME (MM : SS)</Text>
                <View style={styles.timeSplitRow}>
                  <TextInput
                    key={`dmins-${inputKey}`}
                    defaultValue={minsText}
                    onChangeText={setMinsText}
                    placeholder="00"
                    placeholderTextColor={theme.colors.textSecondary}
                    keyboardType="number-pad"
                    style={[styles.bigInput, styles.timeHalfInput]}
                  />
                  <Text style={styles.timeColon}>:</Text>
                  <TextInput
                    key={`dsecs-${inputKey}`}
                    defaultValue={secsText}
                    onChangeText={setSecsText}
                    placeholder="00"
                    placeholderTextColor={theme.colors.textSecondary}
                    keyboardType="number-pad"
                    maxLength={2}
                    style={[styles.bigInput, styles.timeHalfInput]}
                  />
                </View>
              </View>
            </View>
          )}
        </View>

        {!isDayLogMode && (
          <RestTimerCard
            onUseStopwatchTime={
              trackingType === 'duration' || trackingType === 'distance_time'
                ? (sec) => {
                    const dur = splitDuration(sec);
                    setMinsText(dur.mins);
                    setSecsText(dur.secs);
                    setInputKey((k) => k + 1);
                  }
                : undefined
            }
          />
        )}
      </ScrollView>

      {isDayLogMode ? (
        <SafeAreaView edges={['bottom']} style={styles.footer}>
          <SecondaryBtn
            title={editingSetIndex !== null ? 'Update Set' : 'Add Set'}
            icon="add"
            onPress={handleNextSet}
            style={styles.finishBtn}
          />
          <PrimaryBtn
            title="Save"
            icon="checkmark"
            onPress={handleSaveDayLog}
          />
          <SecondaryBtn
            title="Go Back"
            onPress={handleBack}
            style={styles.finishBtn}
          />
        </SafeAreaView>
      ) : (
        <SafeAreaView edges={['bottom']} style={styles.footer}>
          <PrimaryBtn
            title="Next Set"
            icon="arrow-forward"
            onPress={handleNextSet}
          />
          <SecondaryBtn
            title="Finish Exercise"
            onPress={handleFinishExercise}
            style={styles.finishBtn}
          />
        </SafeAreaView>
      )}

      <ConfirmModal
        visible={alertState !== null}
        title={alertState?.title ?? ''}
        message={alertState?.message}
        cancelText={alertState?.canExit ? 'Fill Fields' : 'OK'}
        confirmText={alertState?.canExit ? 'Exit' : undefined}
        onCancel={() => setAlertState(null)}
        onConfirm={
          alertState?.canExit
            ? () => {
                setAlertState(null);
                finishNow();
              }
            : undefined
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.sm,
  },
  headerSide: { width: 40, height: 40, justifyContent: 'center' },
  headerRight: { alignItems: 'flex-end' },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: theme.space.xs },
  headerTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 16,
  },
  headerSubtitle: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  scroll: { flex: 1 },
  content: {
    padding: theme.space.md,
    gap: theme.space.md,
  },
  loggedList: { gap: theme.space.sm },
  loggedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.space.md,
    paddingVertical: 12,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  loggedRowEditing: {
    borderColor: theme.colors.accent,
    backgroundColor: theme.colors.surfaceActive,
  },
  loggedLeft: { flexDirection: 'row', alignItems: 'center', gap: theme.space.md },
  loggedRight: { flexDirection: 'row', alignItems: 'center', gap: theme.space.md },
  loggedSetNum: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    width: 48,
  },
  metricPair: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  loggedVal: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 18,
    fontVariant: ['tabular-nums'],
  },
  loggedUnit: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  dropTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.dangerBorder,
  },
  dropTagText: {
    color: theme.colors.danger,
    fontFamily: theme.fonts.bold,
    fontSize: 9,
  },
  activeCard: {
    padding: theme.space.md,
    backgroundColor: theme.colors.surfaceRaised,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.space.md,
  },
  activeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activeTitleRow: { flexDirection: 'row', alignItems: 'center', gap: theme.space.sm },
  activeSetTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 18,
  },
  currentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.accent,
  },
  currentBadgeText: {
    color: theme.colors.textOnAccent,
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  dropBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.dangerBorder,
    borderWidth: 1,
    borderColor: theme.colors.danger,
  },
  dropBtnActive: {
    backgroundColor: theme.colors.danger,
  },
  dropBtnText: {
    color: theme.colors.danger,
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  dropBtnTextActive: {
    color: theme.colors.textPrimary,
  },
  inputsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  inputBox: {
    flex: 1,
    padding: 12,
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 6,
  },
  inputLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputLabel: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  bigInput: {
    width: '100%',
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 30,
    textAlign: 'left',
    paddingVertical: 4,
  },
  repsOnlyWrap: {
    gap: 10,
  },
  extraToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingVertical: 4,
  },
  extraToggleText: {
    color: theme.colors.accent,
    fontFamily: theme.fonts.semiBold,
    fontSize: 13,
  },
  timeSplitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeHalfInput: {
    flex: 1,
    fontSize: 26,
    textAlign: 'center',
  },
  timeColon: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 22,
  },
  lastSetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lastSetText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 13,
  },
  lastSetStrong: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
  },
  finishBtn: {
    minHeight: 64,
    borderRadius: theme.radius.pill,
  },
  footer: {
    padding: theme.space.md,
    gap: theme.space.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    padding: theme.space.lg,
    gap: theme.space.md,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 15,
    textAlign: 'center',
  },
});
