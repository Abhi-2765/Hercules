import { View, Text, Pressable, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { theme } from '../../theme';

type Props = {
  title: string;
  showBell?: boolean;
  onSearchPress?: () => void;
  onBellPress?: () => void;
};

const ICON_SIZE = 22;

export default function TopBar({
  title,
  showBell = true,
  onSearchPress,
  onBellPress,
}: Props) {
  return (
    <View style={styles.bar}>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>

      <View style={styles.right}>
        {onSearchPress && (
          <Pressable
            onPress={onSearchPress}
            hitSlop={8}
            style={styles.iconBtn}
            accessibilityLabel="Search"
          >
            <Ionicons name="search" size={ICON_SIZE} color={theme.colors.textPrimary} />
          </Pressable>
        )}
        {showBell && (
          <Pressable
            onPress={onBellPress}
            hitSlop={8}
            style={styles.iconBtn}
            accessibilityLabel="Notifications"
          >
            <Ionicons
              name="notifications-outline"
              size={ICON_SIZE}
              color={theme.colors.textPrimary}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 56,
    paddingHorizontal: theme.space.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  title: {
    flex: 1,
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 18,
    letterSpacing: -0.2,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});