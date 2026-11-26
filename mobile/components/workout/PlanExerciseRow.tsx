import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { PlanExercise } from '../../data/plans';
import { theme } from '../../theme';

type Props = {
  item: PlanExercise;
};

type MuscleIcon = keyof typeof MaterialCommunityIcons.glyphMap;

function getMuscleIcon(muscle: string): MuscleIcon {
  const m = muscle.toLowerCase();
  if (m.includes('bicep') || m.includes('tricep') || m.includes('arm')) {
    return 'arm-flex-outline';
  }
  if (m.includes('shoulder') || m.includes('delt')) {
    return 'weight-lifter';
  }
  if (m.includes('back')) {
    return 'human-handsup';
  }
  if (m.includes('leg') || m.includes('quad') || m.includes('ham')) {
    return 'run';
  }
  return 'dumbbell';
}

export default function PlanExerciseRow({ item }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.muscleBadge}>
        <MaterialCommunityIcons
          name={getMuscleIcon(item.muscle)}
          size={20}
          color={theme.colors.accent}
        />
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.muscle} numberOfLines={1}>
          {item.muscle}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceRaised,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.space.md,
    paddingVertical: 14,
    minHeight: 64,
  },
  muscleBadge: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    marginLeft: theme.space.md,
  },
  name: {
    color: theme.colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  muscle: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 2,
    textTransform: 'uppercase',
  },
});
