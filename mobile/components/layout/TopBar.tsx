import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { theme } from '../../theme';

type Props = {
  title: string;
  showLogo?: boolean;
  showBell?: boolean;
  onSearchPress?: () => void;
  onBellPress?: () => void;
};

const ICON_SIZE = 22;

export default function TopBar({
  title,
  showLogo = true,
  showBell = true,
  onSearchPress,
  onBellPress,
}: Props) {
  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        {showLogo && (
          <Image
            source={require('../../assets/icon.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        )}
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>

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
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 10,
  },
  title: {
    flexShrink: 1,
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: -0.2,
    includeFontPadding: false,
    textAlignVertical: 'center',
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