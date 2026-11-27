import { useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../components/layout/Screen';
import TopBar from '../components/layout/TopBar';
import SearchBar from '../components/search/SearchBar';
import ExerciseTile from '../components/search/ExerciseTile';
import Card from '../components/ui/Card';
import { exercises } from '../data/exercises';
import { filterItems, type SearchItem } from '../lib/search';
import { useAppSelector } from '../store';
import { selectHistory, type WorkoutRecord } from '../store/historySlice';
import { theme } from '../theme';
import type { RootStackParamList, TabParamList } from '../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'History'>,
  NativeStackScreenProps<RootStackParamList>
>;
type HistoryMode = 'exercises' | 'plans';

const exerciseItems: SearchItem[] = exercises.map((exercise) => ({
  kind: 'exercise',
  exercise,
}));

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function formatDuration(startedAt: number, endedAt: number): string {
  const mins = Math.max(1, Math.round((endedAt - startedAt) / 60000));
  return `${mins}m`;
}

function getWorkoutVolume(record: WorkoutRecord): number {
  return record.exercises.reduce(
    (sum, ex) =>
      sum + ex.sets.reduce((s, set) => s + set.weight * set.reps, 0),
    0,
  );
}

export default function HistoryScreen({ navigation }: Props) {
  const history = useAppSelector(selectHistory);
  const [mode, setMode] = useState<HistoryMode>('exercises');
  const [query, setQuery] = useState('');

  const isExercises = mode === 'exercises';

  const filteredExercises = filterItems(exerciseItems, query, 'all');
  const filteredWorkouts = history.filter((w) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const planMatch = (w.planName ?? 'Freestyle').toLowerCase().includes(q);
    const exerciseMatch = w.exercises.some((ex) =>
      ex.name.toLowerCase().includes(q),
    );
    return planMatch || exerciseMatch;
  });

  function toggleMode() {
    setMode((prev) => (prev === 'exercises' ? 'plans' : 'exercises'));
    setQuery('');
  }

  return (
    <Screen
      scroll={false}
      header={<TopBar title="Workout History" showBell={false} />}
    >

      <View style={styles.controls}>
        <View style={styles.searchRow}>
          <Pressable
            onPress={() => navigation.navigate('Home')}
            hitSlop={8}
            style={styles.backBtn}
            accessibilityLabel="Go back"
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={theme.colors.textPrimary}
            />
          </Pressable>
          <View style={styles.searchWrap}>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder={isExercises ? 'Search exercises' : 'Search plans'}
            />
          </View>
          <Pressable
            onPress={toggleMode}
            style={[styles.filterBtn, !isExercises && styles.filterBtnActive]}
            accessibilityLabel={`Switch to ${isExercises ? 'plans' : 'exercises'}`}
          >
            <Ionicons
              name="options-outline"
              size={20}
              color={
                isExercises
                  ? theme.colors.textPrimary
                  : theme.colors.textOnAccent
              }
            />
          </Pressable>
        </View>

        <View style={styles.modeRow}>
          <Text style={styles.modeLabel}>
            SHOWING: {isExercises ? 'EXERCISES' : 'PLANS'}
          </Text>
          <Text style={styles.modeHint}>Tap filter icon to switch</Text>
        </View>
      </View>

      {isExercises ? (
        <FlatList
          key="exercises-grid"
          data={filteredExercises}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(item) =>
            item.kind === 'exercise' ? item.exercise.id : item.plan.id
          }
          renderItem={({ item }) =>
            item.kind === 'exercise' ? (
              <ExerciseTile
                exercise={item.exercise}
                onPress={() =>
                  navigation.navigate('ExerciseAnalytics', {
                    exerciseName: item.exercise.name,
                    muscle: item.exercise.muscle,
                  })
                }
              />
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons
                name="search-outline"
                size={36}
                color={theme.colors.textSecondary}
              />
              <Text style={styles.emptyText}>No Exercises Found</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          key="plans-list"
          data={filteredWorkouts}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable onPress={() => {}}>
              <Card style={styles.workoutCard}>
                <View style={styles.workoutTop}>
                  <Text style={styles.workoutTitle} numberOfLines={1}>
                    {item.planName ?? 'Freestyle Workout'}
                  </Text>
                  <Text style={styles.workoutDate}>
                    {formatDate(item.startedAt)}
                  </Text>
                </View>

                <View style={styles.workoutMeta}>
                  <Text style={styles.metaText}>
                    {item.exercises.length} exercises
                  </Text>
                  <Text style={styles.metaDot}>·</Text>
                  <Text style={styles.metaText}>
                    {formatDuration(item.startedAt, item.endedAt)}
                  </Text>
                  <Text style={styles.metaDot}>·</Text>
                  <Text style={styles.metaVolume}>
                    {Math.round(getWorkoutVolume(item))} kg
                  </Text>
                </View>
              </Card>
            </Pressable>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons
                name="calendar-outline"
                size={36}
                color={theme.colors.textSecondary}
              />
              <Text style={styles.emptyText}>No Workout History Found</Text>
            </View>
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  controls: {
    paddingHorizontal: theme.space.md,
    paddingTop: theme.space.md,
    gap: theme.space.sm,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  backBtn: {
    width: 40,
    height: theme.minTapHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: { flex: 1 },
  filterBtn: {
    width: theme.minTapHeight,
    height: theme.minTapHeight,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBtnActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modeLabel: {
    color: theme.colors.accent,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  modeHint: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 11,
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  listContent: {
    padding: theme.space.md,
    gap: theme.space.sm,
    flexGrow: 1,
  },
  workoutCard: {
    gap: 6,
  },
  workoutTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space.sm,
  },
  workoutTitle: {
    flex: 1,
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 16,
  },
  workoutDate: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 12,
  },
  workoutMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 12,
  },
  metaDot: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 12,
  },
  metaVolume: {
    color: theme.colors.accent,
    fontFamily: theme.fonts.bold,
    fontSize: 12,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.space.xl,
    gap: theme.space.sm,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 14,
  },
});
