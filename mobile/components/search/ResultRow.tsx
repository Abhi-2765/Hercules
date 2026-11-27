import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../ui/Card';
import type { SearchItem } from '../../lib/search';
import { capitalize, formatExerciseCount, formatLastUsed } from '../../lib/format';
import { theme } from '../../theme';

type Props = {
  item: SearchItem;
  onPress: () => void;
  selectable?: boolean;
  selected?: boolean;
};

function formatWorkoutSubtitle(item: Extract<SearchItem, { kind: 'workout' }>): string {
  const { startedAt, endedAt, exercises } = item.workout;
  const date = new Date(startedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  const mins = Math.max(1, Math.round((endedAt - startedAt) / 60000));
  const volume = exercises.reduce(
    (sum, ex) => sum + ex.sets.reduce((s, set) => s + set.weight * set.reps, 0),
    0,
  );
  return `${date} • ${exercises.length} exercises • ${mins}m • ${Math.round(volume)} kg`;
}

export default function ResultRow({ item, onPress, selectable = false, selected = false }: Props) {
  let title: string;
  let subtitle: string;
  let icon: keyof typeof Ionicons.glyphMap;
  let badge: string | null = null;

  if (item.kind === 'plan') {
    title = item.plan.name;
    subtitle = `${formatExerciseCount(item.plan.exerciseCount)} • ${formatLastUsed(item.plan.lastUsedAt)}`;
    icon = 'clipboard-outline';
    badge = 'PLAN';
  } else if (item.kind === 'workout') {
    title = item.workout.planName ?? 'Freestyle Workout';
    subtitle = formatWorkoutSubtitle(item);
    icon = 'calendar-outline';
    badge = 'LOG';
  } else {
    const { name, muscle, secondary } = item.exercise;
    title = name;
    subtitle = [muscle, ...secondary].map(capitalize).join(' • ');
    icon = 'barbell-outline';
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}
      accessibilityRole={selectable ? 'checkbox' : 'button'}
      accessibilityState={selectable ? { checked: selected } : undefined}
    >
      <Card style={selected ? styles.cardSelected : undefined}>
        <View style={styles.row}>
          <View style={styles.icon}>
            <Ionicons name={icon} size={20} color={theme.colors.textSecondary} />
          </View>
          <View style={styles.text}>
            <View style={styles.titleRow}>
              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
              {badge && <Text style={styles.badge}>{badge}</Text>}
            </View>
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          </View>
          {selectable ? (
            <Ionicons
              name={selected ? 'checkbox' : 'square-outline'}
              size={22}
              color={selected ? theme.colors.accent : theme.colors.textSecondary}
            />
          ) : (
            <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />
          )}
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.8 },
  cardSelected: {
    borderColor: theme.colors.accent,
    backgroundColor: theme.colors.surfaceActive,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.space.md },
  icon: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: theme.space.sm },
  title: { flexShrink: 1, color: theme.colors.textPrimary, fontFamily: theme.fonts.semiBold, fontSize: 17 },
  badge: {
    color: theme.colors.accent,
    backgroundColor: theme.colors.surfaceRaised,
    fontFamily: theme.fonts.bold,
    fontSize: 9,
    letterSpacing: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  subtitle: { color: theme.colors.textSecondary, fontFamily: theme.fonts.regular, fontSize: 13, marginTop: 2 },
});