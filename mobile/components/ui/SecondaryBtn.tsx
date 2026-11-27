import { Pressable, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

type ButtonVariant = 'solid' | 'dashed';

type Props = {
  title: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: ButtonVariant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function SecondaryBtn({
  title,
  onPress,
  icon,
  variant = 'solid',
  disabled = false,
  style,
}: Props) {
  const isDashed = variant === 'dashed';
  const iconColor = isDashed ? theme.colors.accent : theme.colors.textPrimary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        isDashed && styles.dashedButton,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={20} color={iconColor} />}
      <Text style={[styles.text, isDashed && styles.dashedText]}>
        {title.toUpperCase()}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.sm,
    minHeight: 52,
    backgroundColor: theme.colors.surfaceHigh,
    borderRadius: theme.radius.card,
  },
  dashedButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
  },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.8 },
  text: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    letterSpacing: 1,
  },
  dashedText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
  },
});
