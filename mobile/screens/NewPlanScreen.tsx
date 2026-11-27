import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../components/layout/Screen';
import BackHeader from '../components/layout/BackHeader';
import SectionHeader from '../components/ui/SectionHeader';
import Card from '../components/ui/Card';
import SecondaryBtn from '../components/ui/SecondaryBtn';
import PrimaryBtn from '../components/ui/PrimaryBtn';
import ExercisePickerModal from '../components/workout/ExercisePickerModal';
import type { Exercise } from '../data/exercises';
import { capitalize } from '../lib/format';
import { useAppDispatch, useAppSelector } from '../store';
import { selectAllExercises } from '../store/exercisesSlice';
import { addPlan, updatePlan, selectPlans, selectPlanById } from '../store/plansSlice';
import { theme } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'NewPlan'>;

export default function NewPlanScreen({ route, navigation }: Props) {
  const planId = route.params?.planId;
  const dispatch = useAppDispatch();
  const existingPlans = useAppSelector(selectPlans);
  const allExercises = useAppSelector(selectAllExercises);
  const editingPlan = useAppSelector((state) =>
    planId ? selectPlanById(state, planId) : undefined,
  );

  const [name, setName] = useState(editingPlan?.name ?? '');
  const [selectedExercises, setSelectedExercises] = useState<Exercise[]>(() =>
    (editingPlan?.exercises ?? []).map((pe) => {
      const match = allExercises.find((e) => e.id === pe.exerciseId);
      return (
        match ?? {
          id: pe.exerciseId,
          name: pe.name,
          muscle: pe.muscle.toLowerCase() as Exercise['muscle'],
          secondary: [],
        }
      );
    }),
  );
  const [pickerVisible, setPickerVisible] = useState(false);

  const trimmedName = name.trim();
  const isDuplicate =
    trimmedName.length > 0 &&
    existingPlans.some(
      (p) =>
        p.id !== planId &&
        p.name.trim().toLowerCase() === trimmedName.toLowerCase(),
    );
  const isNameValid = trimmedName.length > 0 && !isDuplicate;
  const canSave = isNameValid && selectedExercises.length > 0;

  function handleOpenPicker() {
    if (!isNameValid) return;
    Keyboard.dismiss();
    setPickerVisible(true);
  }

  function handleConfirmExercises(confirmedIds: string[]) {
    const idSet = new Set(confirmedIds);
    const kept = selectedExercises.filter((e) => idSet.has(e.id));
    const keptIds = new Set(kept.map((e) => e.id));
    const added = allExercises.filter(
      (e) => idSet.has(e.id) && !keptIds.has(e.id),
    );
    setSelectedExercises([...kept, ...added]);
    setPickerVisible(false);
  }

  function handleRemoveExercise(id: string) {
    setSelectedExercises((prev) => prev.filter((e) => e.id !== id));
  }

  function handleSavePlan() {
    if (!canSave) return;
    const stamp = Date.now();
    const exercises = selectedExercises.map((exercise, index) => ({
      id: `p-${stamp}-${index}`,
      exerciseId: exercise.id,
      name: exercise.name,
      muscle: exercise.muscle.toUpperCase(),
    }));
    if (editingPlan) {
      dispatch(updatePlan({ id: editingPlan.id, name: trimmedName, exercises }));
    } else {
      dispatch(addPlan({ name: trimmedName, exercises }));
    }
    navigation.goBack();
  }

  return (
    <Screen scroll={false}>
      <BackHeader
        title={editingPlan ? 'Edit Plan' : 'New Plan'}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.nameSection}>
        <Text style={styles.label}>PLAN NAME</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Pull Day A"
          placeholderTextColor={theme.colors.textSecondary}
          style={[styles.input, isDuplicate && styles.inputError]}
          returnKeyType="done"
          autoCapitalize="words"
        />
        {isDuplicate ? (
          <Text style={styles.errorText}>
            A plan with this name already exists.
          </Text>
        ) : trimmedName.length === 0 ? (
          <Text style={styles.hintText}>
            Enter a plan name before adding exercises.
          </Text>
        ) : null}
      </View>

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={selectedExercises}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <SectionHeader label="Exercises" count={selectedExercises.length} />
        }
        renderItem={({ item }) => (
          <Card style={styles.exerciseRow}>
            <View style={styles.exerciseInfo}>
              <Text style={styles.exerciseName}>{item.name}</Text>
              <Text style={styles.exerciseMuscle}>
                {capitalize(item.muscle)}
              </Text>
            </View>
            <Pressable
              onPress={() => handleRemoveExercise(item.id)}
              hitSlop={10}
              accessibilityLabel={`Remove ${item.name}`}
            >
              <Ionicons
                name="trash-outline"
                size={20}
                color={theme.colors.danger}
              />
            </Pressable>
          </Card>
        )}
        ListFooterComponent={
          <View style={styles.addBtnWrap}>
            <SecondaryBtn
              variant="dashed"
              title="Add Exercise"
              icon="add"
              onPress={handleOpenPicker}
              disabled={!isNameValid}
            />
          </View>
        }
      />

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryBtn
          title="Save Plan"
          onPress={handleSavePlan}
          disabled={!canSave}
        />
      </SafeAreaView>

      <ExercisePickerModal
        visible={pickerVisible}
        selectedIds={selectedExercises.map((e) => e.id)}
        onClose={() => setPickerVisible(false)}
        onConfirm={handleConfirmExercises}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  nameSection: {
    paddingHorizontal: theme.space.md,
    paddingTop: theme.space.sm,
    gap: theme.space.xs,
  },
  label: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    letterSpacing: 1,
  },
  input: {
    minHeight: theme.minTapHeight,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
    paddingHorizontal: theme.space.md,
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.regular,
    fontSize: 16,
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
  errorText: {
    color: theme.colors.danger,
    fontFamily: theme.fonts.regular,
    fontSize: 12,
  },
  hintText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 12,
  },
  list: { flex: 1 },
  listContent: {
    padding: theme.space.md,
    gap: theme.space.sm,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space.md,
  },
  exerciseInfo: { flex: 1, gap: 2 },
  exerciseName: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 15,
  },
  exerciseMuscle: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 12,
  },
  addBtnWrap: {
    marginTop: theme.space.xs,
  },
  footer: {
    padding: theme.space.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
});
