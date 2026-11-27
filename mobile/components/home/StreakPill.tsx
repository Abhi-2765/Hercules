import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../theme';

type Props = {
  days: number;
};

export default function StreakPill({ days }: Props) {
  return (
    <View style={styles.pill}>
      <View style={styles.dot} />
      <Text style={styles.text}>{days} DAY STREAK</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.accent,
  },
  text: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 1,
  },
});