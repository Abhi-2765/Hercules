import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '../../theme';

type Props = {
  visible: boolean;
  title: string;
  message?: string;
  cancelText?: string;
  confirmText?: string;
  extraText?: string;
  onCancel: () => void;
  onConfirm?: () => void;
  onExtra?: () => void;
};

export default function ConfirmModal({
  visible,
  title,
  message,
  cancelText = 'Cancel',
  confirmText,
  extraText,
  onCancel,
  onConfirm,
  onExtra,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onCancel} />
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}

          {extraText && onExtra ? (
            <Pressable
              onPress={onExtra}
              style={({ pressed }) => [
                styles.extraBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.extraText}>{extraText}</Text>
            </Pressable>
          ) : null}

          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              style={({ pressed }) => [
                styles.grayBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.grayText}>{cancelText}</Text>
            </Pressable>

            {confirmText && onConfirm ? (
              <Pressable
                onPress={onConfirm}
                style={({ pressed }) => [
                  styles.redBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.redText}>{confirmText}</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'center',
    padding: theme.space.lg,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.space.lg,
    gap: theme.space.md,
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 18,
  },
  message: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  extraBtn: {
    height: 44,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.accent,
    backgroundColor: theme.colors.surfaceActive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  extraText: {
    color: theme.colors.accent,
    fontFamily: theme.fonts.bold,
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.space.sm,
    marginTop: theme.space.xs,
  },
  grayBtn: {
    flex: 1,
    height: 46,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.sm,
  },
  grayText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 14,
  },
  redBtn: {
    flex: 1,
    height: 46,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.sm,
  },
  redText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 14,
  },
  pressed: {
    opacity: 0.8,
  },
});
