import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
  StyleSheet,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../components/layout/Screen';
import PrimaryBtn from '../components/ui/PrimaryBtn';
import SecondaryBtn from '../components/ui/SecondaryBtn';
import { useAppDispatch, useAppSelector } from '../store';
import {
  dropLastSet,
  finishExercise,
  logSet,
  selectCurrentExercise,
  stopSession,
} from '../store/sessionSlice';
import { theme } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ActiveExercise'>;

function formatRest(sec: number): string {
  const mins = Math.floor(sec / 60);
  const secs = sec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function ActiveExerciseScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const session = useAppSelector((state) => state.session.active);
  const exercise = useAppSelector(selectCurrentExercise);
  const isFromPlan = session?.planName !== null;

  const lastSet = exercise?.sets[exercise.sets.length - 1];
  const [weightText, setWeightText] = useState(
    lastSet ? String(lastSet.weight) : '',
  );
  const [repsText, setRepsText] = useState(
    lastSet ? String(lastSet.reps) : '',
  );
  const [inputKey, setInputKey] = useState(0);
  const [restSec, setRestSec] = useState(0);

  useEffect(() => {
    if (restSec <= 0) return;
    const id = setInterval(() => {
      setRestSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [restSec > 0]);

  function handleBack() {
    Keyboard.dismiss();
    if (isFromPlan) {
      navigation.goBack();
    } else {
      navigation.navigate('Tabs', { screen: 'Home' });
    }
  }

  function handleNextSet() {
    const weight = parseFloat(weightText);
    const reps = parseInt(repsText, 10);
    if (Number.isNaN(weight) || weight <= 0 || Number.isNaN(reps) || reps <= 0) {
      Alert.alert('Invalid Set', 'Enter a valid weight and rep count.');
      return;
    }
    Keyboard.dismiss();
    dispatch(logSet({ weight, reps }));
    setRestSec(0);
  }

  function handleDropSet() {
    if (!exercise) return;
    if (exercise.sets.length > 0) {
      const prevSet = exercise.sets[exercise.sets.length - 2];
      dispatch(dropLastSet());
      setWeightText(prevSet ? String(prevSet.weight) : '');
      setRepsText(prevSet ? String(prevSet.reps) : '');
    } else {
      setWeightText('');
      setRepsText('');
    }
    setInputKey((k) => k + 1);
  }

  function handleFinishExercise() {
    Keyboard.dismiss();
    if (isFromPlan) {
      dispatch(finishExercise());
      navigation.goBack();
    } else {
      dispatch(stopSession());
      navigation.navigate('Tabs', { screen: 'Home' });
    }
  }

  function handleInfo() {
    if (!exercise) return;
    Alert.alert(
      exercise.name,
      `Target: ${exercise.targetSets} sets × ${exercise.targetReps} reps`,
    );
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
            {exercise.sets.map((s, idx) => (
              <View key={idx} style={styles.loggedRow}>
                <View style={styles.loggedLeft}>
                  <Text style={styles.loggedSetNum}>SET {idx + 1}</Text>
                  <View style={styles.metricPair}>
                    <Text style={styles.loggedVal}>{s.weight}</Text>
                    <Text style={styles.loggedUnit}>KG</Text>
                  </View>
                </View>

                <View style={styles.loggedRight}>
                  <View style={styles.metricPair}>
                    <Text style={styles.loggedVal}>{s.reps}</Text>
                    <Text style={styles.loggedUnit}>REPS</Text>
                  </View>
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color={theme.colors.accent}
                  />
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.activeCard}>
          <View style={styles.activeHeader}>
            <View style={styles.activeTitleRow}>
              <Text style={styles.activeSetTitle}>SET {nextSetNumber}</Text>
              <View style={styles.currentBadge}>
                <Text style={styles.currentBadgeText}>CURRENT</Text>
              </View>
            </View>

            <Pressable onPress={handleDropSet} style={styles.dropBtn}>
              <Text style={styles.dropBtnText}>DROP</Text>
            </Pressable>
          </View>

          <View style={styles.inputsGrid}>
            <View style={styles.inputBox}>
              <Text style={styles.inputLabel}>WEIGHT (KG)</Text>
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
        </View>

        <View style={styles.restBar}>
          <View style={styles.restLeft}>
            <Ionicons name="timer-outline" size={20} color={theme.colors.accent} />
            <Text style={styles.restLabel}>REST INTERVAL</Text>
          </View>

          <View style={styles.restRight}>
            <Text style={styles.restTimer}>{formatRest(restSec)}</Text>
            <Pressable
              onPress={() => setRestSec((prev) => prev + 30)}
              style={styles.restBtn}
            >
              <Text style={styles.restBtnText}>+30s</Text>
            </Pressable>
            {restSec > 0 && (
              <Pressable onPress={() => setRestSec(0)} style={styles.restBtn}>
                <Text style={styles.restBtnText}>NO REST</Text>
              </Pressable>
            )}
          </View>
        </View>
      </ScrollView>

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
  restBar: {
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
  restLeft: { flexDirection: 'row', alignItems: 'center', gap: theme.space.sm },
  restLabel: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  restRight: { flexDirection: 'row', alignItems: 'center', gap: theme.space.sm },
  restTimer: {
    color: theme.colors.accent,
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    fontVariant: ['tabular-nums'],
  },
  restBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceHigh,
  },
  restBtnText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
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
