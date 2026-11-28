import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../theme';
import Screen from '../components/layout/Screen';
import StreakPill from '../components/home/StreakPill';
import MonthCalendar from '../components/home/MonthlyCalendar';
import InProgressCard from '../components/home/InProgressCard';
import MuscleGrid, {
  type WeeklyMuscle,
  type WeeklyMuscleKey,
} from '../components/home/MuscleGrid';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../store';
import { selectAllExercises } from '../store/exercisesSlice';
import {
  recordWorkout,
  selectHistory,
  type WorkoutRecord,
} from '../store/historySlice';
import { selectProfile } from '../store/profileSlice';
import { selectExercise, stopSession } from '../store/sessionSlice';
import type { RootStackParamList, TabParamList } from '../types';
import TopBar from '../components/layout/TopBar';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

function toDateKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getMonthlyCompletedDays(history: WorkoutRecord[]): number[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const days = new Set<number>();

  for (const record of history) {
    const d = new Date(record.startedAt);
    if (d.getFullYear() !== year || d.getMonth() !== month) continue;
    days.add(d.getDate());
  }

  return Array.from(days).sort((a, b) => a - b);
}

function getStreakDays(history: WorkoutRecord[]): number {
  if (history.length === 0) return 0;
  const workoutDates = new Set(history.map((r) => toDateKey(r.startedAt)));
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  if (!workoutDates.has(toDateKey(cursor.getTime()))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!workoutDates.has(toDateKey(cursor.getTime()))) {
      return 0;
    }
  }

  let streak = 0;
  while (workoutDates.has(toDateKey(cursor.getTime()))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
const WEEKLY_MUSCLES: WeeklyMuscleKey[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Legs',
  'Core',
  'Forearms',
  'Cardio',
];

function getStartOfWeekMs(): number {
  const now = new Date();
  const day = now.getDay();
  const diffToMon = day === 0 ? 6 : day - 1;
  const start = new Date(now);
  start.setDate(now.getDate() - diffToMon);
  start.setHours(0, 0, 0, 0);
  return start.getTime();
}

function addMuscleToken(token: string, trained: Set<WeeklyMuscleKey>) {
  const m = token.toLowerCase();
  if (m.includes('chest') || m.includes('pec')) trained.add('Chest');
  if (m.includes('back') || m.includes('lat') || m.includes('trap'))
    trained.add('Back');
  if (m.includes('shoulder') || m.includes('delt')) trained.add('Shoulders');
  if (
    m.includes('leg') ||
    m.includes('quad') ||
    m.includes('hamstring') ||
    m.includes('glute') ||
    m.includes('calf') ||
    m.includes('calves')
  ) {
    trained.add('Legs');
  }
  if (m.includes('bicep')) trained.add('Biceps');
  if (m.includes('tricep')) trained.add('Triceps');
  if (m.includes('core') || m.includes('ab')) trained.add('Core');
  if (m.includes('forearm')) trained.add('Forearms');
  if (m.includes('cardio')) trained.add('Cardio');
}

function getWeeklyMuscles(
  history: WorkoutRecord[],
  secondaryByName: Map<string, string[]>,
): WeeklyMuscle[] {
  const weekStart = getStartOfWeekMs();
  const trained = new Set<WeeklyMuscleKey>();

  for (const record of history) {
    if (record.startedAt < weekStart) continue;
    for (const ex of record.exercises) {
      if (ex.sets.length === 0) continue;
      addMuscleToken(ex.muscle, trained);
      const n = ex.name.toLowerCase();
      if (n.includes('tricep') || n.includes('pushdown') || n.includes('dip')) {
        trained.add('Triceps');
      }
      if (n.includes('bicep') || n.includes('curl') || n.includes('chin-up')) {
        trained.add('Biceps');
      }
      if (n.includes('bench') || n.includes('push-up') || n.includes('fly')) {
        trained.add('Chest');
      }
      if (n.includes('row') || n.includes('pulldown') || n.includes('pull-up')) {
        trained.add('Back');
      }
      if (n.includes('squat') || n.includes('lunge') || n.includes('calf') || n.includes('leg')) {
        trained.add('Legs');
      }
      if (
        n.includes('plank') ||
        n.includes('sit-up') ||
        n.includes('crunch') ||
        n.includes('twist') ||
        n.includes('l-sit')
      ) {
        trained.add('Core');
      }
      if (
        n.includes('forearm') ||
        n.includes('wrist') ||
        n.includes('dead hang')
      ) {
        trained.add('Forearms');
      }
      if (
        ex.trackingType === 'distance_time' ||
        n.includes('run') ||
        n.includes('walk') ||
        n.includes('cycl') ||
        n.includes('swim') ||
        n.includes('skip') ||
        n.includes('burpee') ||
        n.includes('stair')
      ) {
        trained.add('Cardio');
      }
      const secondaries = secondaryByName.get(n);
      if (secondaries) {
        for (const sec of secondaries) {
          addMuscleToken(sec, trained);
        }
      }
    }
  }

  return WEEKLY_MUSCLES.map((name) => ({
    name,
    trained: trained.has(name),
  }));
}

export default function HomeScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const profile = useAppSelector(selectProfile);
  const userName = profile.name || 'Athlete';
  const activeSession = useAppSelector((state) => state.session.active);
  const history = useAppSelector(selectHistory);
  const allExercises = useAppSelector(selectAllExercises);
  const secondaryByName = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const ex of allExercises) {
      if (ex.secondary.length > 0) {
        map.set(ex.name.trim().toLowerCase(), ex.secondary);
      }
    }
    return map;
  }, [allExercises]);
  const weeklyMuscles = useMemo(
    () => getWeeklyMuscles(history, secondaryByName),
    [history, secondaryByName],
  );
  const completedDays = useMemo(
    () => getMonthlyCompletedDays(history),
    [history],
  );
  const streakDays = useMemo(() => getStreakDays(history), [history]);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  function handleResumeSession() {
    if (!activeSession) return;
    if (activeSession.currentIndex !== null) {
      navigation.navigate('ActiveExercise');
    } else if (
      activeSession.planName === null &&
      activeSession.exercises.length === 1
    ) {
      dispatch(selectExercise(0));
      navigation.navigate('ActiveExercise');
    } else {
      navigation.navigate('ActivePlan');
    }
  }

  return (
    <Screen
      header={
        <TopBar
          title="Hercules"
          showLogo
          showBell={false}
          onSearchPress={() => navigation.navigate('Search')}
        />
      }
    >
        <View style={styles.header}>
        <View>
          <Text style={styles.date}>{today.toUpperCase()}</Text>
          <Text style={styles.greeting}>
            Hello, {userName}
          </Text>
        </View>
        <StreakPill days={streakDays} />
      </View>
      {activeSession && (
        <InProgressCard
          session={activeSession}
          onResume={handleResumeSession}
          onEndSession={() => {
            dispatch(
              recordWorkout({
                planName: activeSession.planName,
                startedAt: activeSession.startedAt,
                exercises: activeSession.exercises,
              }),
            );
            dispatch(stopSession());
          }}
        />
      )}
      <View>
        <MonthCalendar completedDays={completedDays} />
      </View>
      <MuscleGrid muscles={weeklyMuscles} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.space.md, gap: theme.space.lg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  date: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 12,
    letterSpacing: 1,
  },
  greeting: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 24,
    marginTop: theme.space.xs,
  },
});