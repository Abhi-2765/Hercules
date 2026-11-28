import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../components/layout/Screen';
import TopBar from '../components/layout/TopBar';
import SearchView from '../components/search/SearchView';
import type { Exercise, Muscle } from '../data/exercises';
import type { Plan } from '../data/plans';
import type { SearchItem } from '../lib/search';
import { useAppSelector } from '../store';
import { selectAllExercises } from '../store/exercisesSlice';
import { selectHistory } from '../store/historySlice';
import { theme } from '../theme';
import type { RootStackParamList, TabParamList } from '../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'History'>,
  NativeStackScreenProps<RootStackParamList>
>;

function normalizeMuscle(raw: string): Muscle {
  const lower = raw.trim().toLowerCase();
  if (lower.includes('chest')) return 'chest';
  if (lower.includes('back')) return 'back';
  if (lower.includes('leg') || lower.includes('quad') || lower.includes('ham') || lower.includes('calf') || lower.includes('glute')) return 'legs';
  if (lower.includes('shoulder') || lower.includes('delt')) return 'shoulders';
  if (lower.includes('arm') || lower.includes('bicep') || lower.includes('tricep') || lower.includes('forearm')) return 'arms';
  if (lower.includes('core') || lower.includes('ab')) return 'core';
  if (lower.includes('cardio')) return 'cardio';
  return 'chest';
}

export default function HistoryScreen({ navigation }: Props) {
  const history = useAppSelector(selectHistory);
  const allExercises = useAppSelector(selectAllExercises);

  const items = useMemo<SearchItem[]>(() => {
    const exerciseByName = new Map<string, Exercise>();
    for (const ex of allExercises) {
      exerciseByName.set(ex.name.trim().toLowerCase(), ex);
    }

    const doneExercises = new Map<
      string,
      { exercise: Exercise; latestEndedAt: number }
    >();
    const donePlans = new Map<
      string,
      { plan: Plan; latestEndedAt: number }
    >();

    for (const w of history) {
      const planTitle = w.planName ?? 'Freestyle Workout';
      const planKey = planTitle.trim().toLowerCase();
      const existingPlan = donePlans.get(planKey);
      if (!existingPlan || w.endedAt > existingPlan.latestEndedAt) {
        donePlans.set(planKey, {
          latestEndedAt: w.endedAt,
          plan: {
            id: `history-${planKey}`,
            name: planTitle,
            exerciseCount: w.exercises.length,
            lastUsedAt: new Date(w.endedAt).toISOString(),
            exercises: [],
          },
        });
      }

      for (const ex of w.exercises) {
        if (ex.sets.length === 0) continue;
        const exKey = ex.name.trim().toLowerCase();
        const existingEx = doneExercises.get(exKey);
        if (!existingEx || w.endedAt > existingEx.latestEndedAt) {
          const catalogMatch = exerciseByName.get(exKey);
          const exercise: Exercise = catalogMatch ?? {
            id: `hist-ex-${exKey}`,
            name: ex.name,
            muscle: normalizeMuscle(ex.muscle),
            secondary: [],
            trackingType: ex.trackingType,
            distanceUnit: ex.distanceUnit,
          };
          doneExercises.set(exKey, {
            latestEndedAt: w.endedAt,
            exercise,
          });
        }
      }
    }

    const combined: { item: SearchItem; latestEndedAt: number }[] = [
      ...Array.from(doneExercises.values()).map(({ exercise, latestEndedAt }) => ({
        latestEndedAt,
        item: { kind: 'exercise', exercise } as SearchItem,
      })),
      ...Array.from(donePlans.values()).map(({ plan, latestEndedAt }) => ({
        latestEndedAt,
        item: { kind: 'plan', plan } as SearchItem,
      })),
    ];

    combined.sort((a, b) => b.latestEndedAt - a.latestEndedAt);
    return combined.map((entry) => entry.item);
  }, [history, allExercises]);

  return (
    <Screen
      scroll={false}
      header={<TopBar title="Workout History" showBell={false} />}
    >
      {items.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="calendar-outline"
              size={28}
              color={theme.colors.textSecondary}
            />
          </View>
          <Text style={styles.emptyTitle}>No workout history yet</Text>
          <Text style={styles.emptyText}>
            Finish a workout to see your completed exercises and plans here.
          </Text>
        </View>
      ) : (
        <SearchView
          items={items}
          defaultCategory="exercises"
          placeholder="Search completed exercises or plans"
          onItemPress={(item) => {
            if (item.kind === 'exercise') {
              navigation.navigate('ExerciseAnalytics', {
                exerciseName: item.exercise.name,
                muscle: item.exercise.muscle,
              });
            } else if (item.kind === 'plan') {
              navigation.navigate('PlanHistory', {
                planName: item.plan.name,
              });
            }
          }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.space.xl,
    gap: theme.space.sm,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.space.xs,
  },
  emptyTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 17,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
