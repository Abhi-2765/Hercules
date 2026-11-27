import type { ReactNode } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

type Props = {
  title: string;
  onBack: () => void;
  rightAction?: ReactNode;
};

export default function BackHeader({ title, onBack, rightAction }: Props) {
  return (
    <View style={styles.bar}>
      <Pressable onPress={onBack} hitSlop={12} style={styles.side} accessibilityLabel="Go back">
        <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
      </Pressable>
      <Text style={styles.title} numberOfLines={1}>{title.toUpperCase()}</Text>
      <View style={[styles.side, styles.sideRight]}>
        {rightAction ?? null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.sm,
  },
  side: { width: 40, height: 40, justifyContent: 'center' },
  sideRight: { width: 'auto', minWidth: 40, alignItems: 'flex-end' },
  title: {
    flex: 1,
    textAlign: 'center',
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 18,
    letterSpacing: -0.2,
    marginHorizontal: theme.space.xs,
  },
});
