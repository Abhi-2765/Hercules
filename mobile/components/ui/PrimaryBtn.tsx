import { Pressable, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

type Props = {
  title: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
};

export default function PrimaryBtn({ title, onPress, icon, disabled = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      {icon && <Ionicons name={icon} size={20} color={theme.colors.textOnAccent} />}
      <Text style={styles.text}>{title.toUpperCase()}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.sm,
    minHeight: 64,
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radius.pill,
  },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.85 },
  text: {
    color: theme.colors.textOnAccent,
    fontFamily: theme.fonts.bold,
    fontSize: 18,
    letterSpacing: 1,
  },
});