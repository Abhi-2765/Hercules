import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../theme';
import Screen from '../components/layout/Screen';
import StreakPill from '../components/home/StreakPill';
import MonthCalendar from '../components/home/MonthlyCalendar';
import PrimaryBtn from '../components/ui/PrimaryBtn';
import InProgressCard from '../components/home/InProgressCard';
import MuscleGrid from '../components/home/MuscleGrid';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { TabParamList } from '../types';
import TopBar from '../components/layout/TopBar';

type Props = BottomTabScreenProps<TabParamList, 'Home'>;

const userName:string = 'Abhiram'; // placeholder 
const streakDays:number = 27; // placeholder
const muscles = [
        { name: 'Chest', trained: true },
        { name: 'Triceps', trained: true },
        { name: 'Back', trained: true },
        { name: 'Biceps', trained: true },
        { name: 'Legs', trained: true },
        { name: 'Shoulders', trained: false },
    ]

export default function HomeScreen({ navigation }: Props) {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Screen header={<TopBar title="Hercules" />}>
        <View style={styles.header}>
        <View>
          <Text style={styles.date}>{today.toUpperCase()}</Text>
          <Text style={styles.greeting}>
            Hello, {userName}
          </Text>
        </View>
        <StreakPill days={streakDays} />
      </View>
      <View>
        <MonthCalendar
            completedDays={[2, 3, 5, 6, 8, 10, 11]}
            volumeKg={44820}
        />
      </View>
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