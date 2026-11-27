import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryBtn from '../ui/PrimaryBtn';
import { theme } from '../../theme';

type Props = {
  planName: string;
  exerciseCount: number;
  onStartSession: () => void;
};

export default function PlanBottomBar({
  planName,
  exerciseCount,
  onStartSession,
}: Props) {
  const insets = useSafeAreaInsets();
  const countLabel = `${exerciseCount} EXERCISE${exerciseCount === 1 ? '' : 'S'}`;

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, theme.space.md) }]}>
      <View style={styles.statsRow}>
        <View style={styles.planInfo}>
          <View style={styles.dot} />
          <Text style={styles.planName} numberOfLines={1}>
            {planName.toUpperCase()}
          </Text>
        </View>
        <Text style={styles.countText}>{countLabel}</Text>
      </View>

      <PrimaryBtn
        title="Start Session"
        icon="play"
        onPress={onStartSession}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingHorizontal: theme.space.md,
    paddingTop: theme.space.sm,
    gap: theme.space.sm,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.space.xs,
  },
  planInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
    flex: 1,
    marginRight: theme.space.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.accent,
  },
  planName: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    letterSpacing: 0.8,
  },
  countText: {
    color: theme.colors.accent,
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    letterSpacing: 0.8,
  },
});
