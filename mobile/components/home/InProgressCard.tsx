import { View, Text, Pressable, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from '../ui/Card';
import { theme } from '../../theme';

type Props = {
  workoutName: string;
  elapsed: string;
  setNumber: number;
  totalSets: number;
  exercise: string;
  loadKg: number;
  reps: number;
  rpe: number;
  onResume: () => void;
};

export default function InProgressCard(p: Props) {
  return (
    <Card>
      <View style={styles.row}>
        <View style={styles.status}>
          <View style={styles.dot} />
          <Text style={styles.statusText}>IN PROGRESS • {p.workoutName.toUpperCase()}</Text>
        </View>
        <View style={styles.status}>
          <Ionicons name="timer-outline" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.timer}>{p.elapsed}</Text>
        </View>
      </View>

      <View style={[styles.row, styles.upNextRow]}>
        <Text style={styles.label}>UP NEXT</Text>
        <Text style={styles.setText}>
          Set <Text style={styles.accent}>{p.setNumber}</Text> of {p.totalSets}
        </Text>
      </View>
      <Text style={styles.exercise}>{p.exercise}</Text>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.label}>TARGET LOAD</Text>
          <Text style={styles.statValue}>
            {p.loadKg.toFixed(1)} <Text style={styles.unit}>KG</Text>
          </Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.label}>PRESCRIPTION</Text>
          <Text style={[styles.statValue, styles.accent]}>
            {p.reps} <Text style={styles.unit}>REPS @ RPE {p.rpe}</Text>
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={p.onResume}
          style={({ pressed }) => [styles.resume, pressed && styles.pressed]}
        >
          <Ionicons name="arrow-forward" size={18} color={theme.colors.accent} />
          <Text style={styles.resumeText}>RESUME WORKOUT</Text>
        </Pressable>
        <Pressable style={({ pressed }) => [styles.more, pressed && styles.pressed]}>
          <Ionicons name="ellipsis-horizontal" size={20} color={theme.colors.textPrimary} />
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  status: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.accent },
  statusText: { color: theme.colors.accent, fontFamily: theme.fonts.bold, fontSize: 12, letterSpacing: 0.8 },
  timer: { color: theme.colors.textSecondary, fontFamily: theme.fonts.semiBold, fontSize: 16 },
  upNextRow: { marginTop: theme.space.lg },
  label: { color: theme.colors.textSecondary, fontFamily: theme.fonts.bold, fontSize: 11, letterSpacing: 0.8 },
  setText: { color: theme.colors.textSecondary, fontFamily: theme.fonts.semiBold, fontSize: 16 },
  accent: { color: theme.colors.accent },
  exercise: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 20,
    marginTop: theme.space.sm,
  },
  stats: { flexDirection: 'row', gap: theme.space.sm, marginTop: theme.space.md },
  stat: {
    flex: 1,
    backgroundColor: theme.colors.surfaceRaised,
    borderRadius: theme.radius.sm,
    padding: theme.space.md,
    gap: theme.space.sm,
  },
  statValue: { color: theme.colors.textPrimary, fontFamily: theme.fonts.bold, fontSize: 36 },
  unit: { color: theme.colors.textSecondary, fontFamily: theme.fonts.bold, fontSize: 12 },
  actions: { flexDirection: 'row', gap: theme.space.sm, marginTop: theme.space.md },
  resume: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.sm,
    minHeight: theme.minTapHeight + 8,
    backgroundColor: theme.colors.surfaceHigh,
    borderRadius: theme.radius.card,
  },
  resumeText: { color: theme.colors.textPrimary, fontFamily: theme.fonts.bold, fontSize: 16, letterSpacing: 0.8 },
  more: {
    width: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceHigh,
    borderRadius: theme.radius.card,
  },
  pressed: { opacity: 0.8 },
});
