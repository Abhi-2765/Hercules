import type { ReactNode } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { getMuscleImage } from '../../lib/muscleImages';
import { theme } from '../../theme';

type Props = {
  item: { name: string; muscle: string };
  subtitle?: string;
  accentColor?: string;
  rightAction?: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
};

export default function PlanExerciseRow({
  item,
  subtitle,
  rightAction,
  style,
  onPress,
}: Props) {
  const content = (
    <View style={[styles.container, style]}>
      <View style={styles.muscleBadge}>
        <Image
          source={getMuscleImage(item.muscle)}
          style={styles.muscleImage}
          resizeMode="cover"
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
    width: 40,
    height: 40,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceHigh,
    overflow: 'hidden',
  },
  muscleImage: {
    width: '100%',
    height: '100%',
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
