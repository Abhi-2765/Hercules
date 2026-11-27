import type { ReactNode } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../../theme';

type Props = {
  item: { name: string; muscle: string };
  subtitle?: string;
  accentColor?: string;
  rightAction?: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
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

export default function PlanExerciseRow({
  item,
  subtitle,
  accentColor = theme.colors.accent,
  rightAction,
  style,
  onPress,
}: Props) {
  const content = (
    <View style={[styles.container, style]}>
      <View style={styles.muscleBadge}>
        <MaterialCommunityIcons
          name={getMuscleIcon(item.muscle)}
          size={20}
          color={accentColor}
        />
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.muscle} numberOfLines={1}>
          {subtitle ?? item.muscle}
        </Text>
      </View>

      {rightAction ?? null}
    </View>
  );

  if (onPress) {
    return <Pressable onPress={onPress}>{content}</Pressable>;
  }

  return content;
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
    marginRight: theme.space.sm,
  },
  name: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 16,
  },
  muscle: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 0.8,
    marginTop: 2,
    textTransform: 'uppercase',
  },
});
