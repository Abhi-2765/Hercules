import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { PlanExercise } from '../../data/plans';
import { theme } from '../../theme';

type Props = {
  item: PlanExercise;
  index: number;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
};

export default function PlanExerciseRow({
  item,
  index,
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
}: Props) {
  const indexStr = String(index + 1).padStart(2, '0');

  return (
    <View style={styles.container}>
      <View style={styles.indexBadge}>
        <Text style={styles.indexText}>{indexStr}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.muscle} numberOfLines={1}>
          {item.muscle}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={onMoveUp}
          disabled={!canMoveUp}
          hitSlop={8}
          style={({ pressed }) => [
            styles.arrowBtn,
            !canMoveUp && styles.arrowBtnDisabled,
            pressed && canMoveUp && styles.arrowBtnPressed,
          ]}
          accessibilityLabel={`Move ${item.name} up`}
        >
          <Ionicons
            name="arrow-up"
            size={18}
            color={canMoveUp ? theme.colors.textPrimary : theme.colors.textSecondary}
          />
        </Pressable>

        <Pressable
          onPress={onMoveDown}
          disabled={!canMoveDown}
          hitSlop={8}
          style={({ pressed }) => [
            styles.arrowBtn,
            !canMoveDown && styles.arrowBtnDisabled,
            pressed && canMoveDown && styles.arrowBtnPressed,
          ]}
          accessibilityLabel={`Move ${item.name} down`}
        >
          <Ionicons
            name="arrow-down"
            size={18}
            color={canMoveDown ? theme.colors.textPrimary : theme.colors.textSecondary}
          />
        </Pressable>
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
  indexBadge: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexText: {
    color: theme.colors.accent,
    fontSize: 14,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    marginHorizontal: theme.space.md,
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
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  arrowBtn: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowBtnDisabled: {
    opacity: 0.3,
  },
  arrowBtnPressed: {
    backgroundColor: theme.colors.surfaceActive,
  },
});
