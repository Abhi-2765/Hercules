import { View, Text, Pressable, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { theme } from '../../theme';

type Props = {
  title: string;
  showBell?: boolean;
  onSearchPress?: () => void;
  onBellPress?: () => void;
};

export default function TopBar({
  title,
  showBell = true,
  onSearchPress,
  onBellPress,
}: Props) {
  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        <View style={styles.logo}>
          <Ionicons name="barbell" size={20} color={theme.colors.textOnAccent} />
        </View>
        <Text style={styles.title}>{title.toUpperCase()}</Text>
      </View>

      <View style={styles.right}>
        {onSearchPress && (
          <Pressable onPress={onSearchPress} hitSlop={12} accessibilityLabel="Search">
            <Ionicons name="search" size={22} color={theme.colors.textPrimary} />
          </Pressable>
        )}
        {showBell && (
          <Pressable onPress={onBellPress} hitSlop={12} accessibilityLabel="Notifications">
            <Ionicons name="notifications-outline" size={24} color={theme.colors.textPrimary} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: theme.space.sm },
  logo: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: theme.colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
  right: { flexDirection: 'row', alignItems: 'center', gap: theme.space.md },
});