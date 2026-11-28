import { useMemo, useState } from 'react';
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
import { selectProfile, type WeekStartDay } from '../store/profileSlice';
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

function getMonthlyCompletedDays(
  history: WorkoutRecord[],
  year: number,
  month: number,
): number[] {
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

function getWeekRangeMs(
  weekStartDay: WeekStartDay = 0,
  weekOffset = 0,
): { startMs: number; endMs: number; label: string } {
  const now = new Date();
  const day = now.getDay();
  const diff = (day - weekStartDay + 7) % 7;
  const start = new Date(now);
  start.setDate(now.getDate() - diff + weekOffset * 7);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 7);

  const endDisplay = new Date(start);
  endDisplay.setDate(start.getDate() + 6);

  const fmt = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return {
    startMs: start.getTime(),
    endMs: end.getTime(),
    label: `${fmt(start)} – ${fmt(endDisplay)}`,
  };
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
  startMs: number,
  endMs: number,
): WeeklyMuscle[] {
  const trained = new Set<WeeklyMuscleKey>();

  for (const record of history) {
    if (record.startedAt < startMs || record.startedAt >= endMs) continue;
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
  const [calDate, setCalDate] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [weekOffset, setWeekOffset] = useState(0);
  const secondaryByName = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const ex of allExercises) {
      if (ex.secondary.length > 0) {
        map.set(ex.name.trim().toLowerCase(), ex.secondary);
      }
    }
    return map;
  }, [allExercises]);
  const weekRange = useMemo(
    () => getWeekRangeMs(profile.weekStart, weekOffset),
    [profile.weekStart, weekOffset],
  );
  const weeklyMuscles = useMemo(
    () =>
      getWeeklyMuscles(
        history,
        secondaryByName,
        weekRange.startMs,
        weekRange.endMs,
      ),
    [history, secondaryByName, weekRange],
  );
  const completedDays = useMemo(
    () => getMonthlyCompletedDays(history, calDate.year, calDate.month),
    [history, calDate.year, calDate.month],
  );

  function handlePrevMonth() {
    setCalDate((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 },
    );
  }

  function handleNextMonth() {
    const now = new Date();
    setCalDate((prev) => {
      if (prev.year === now.getFullYear() && prev.month === now.getMonth()) {
        return prev;
      }
      return prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 };
    });
  }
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
        <MonthCalendar
          year={calDate.year}
          month={calDate.month}
          completedDays={completedDays}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onDayPress={(d) =>
            navigation.navigate('DayLog', { dateMs: d.getTime() })
          }
        />
      </View>
      <MuscleGrid
        muscles={weeklyMuscles}
        title={
          weekOffset === 0
            ? 'This Week'
            : weekOffset === -1
              ? 'Last Week'
              : `${Math.abs(weekOffset)} Weeks Ago`
        }
        weekLabel={weekRange.label}
        onPrevWeek={() => setWeekOffset((w) => w - 1)}
        onNextWeek={() => setWeekOffset((w) => Math.min(0, w + 1))}
        canNextWeek={weekOffset < 0}
      />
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