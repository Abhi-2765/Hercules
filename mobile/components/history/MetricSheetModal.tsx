import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  METRIC_OPTIONS,
  type MetricKey,
  type MetricOption,
} from '../../lib/exerciseAnalytics';
import { theme } from '../../theme';

type Props = {
  visible: boolean;
  selected: MetricKey;
  options?: MetricOption[];
  onSelect: (metric: MetricKey) => void;
  onClose: () => void;
};

export default function MetricSheetModal({
  visible,
  selected,
  options = METRIC_OPTIONS,
  onSelect,
  onClose,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>Select Metric</Text>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              style={styles.closeBtn}
              accessibilityLabel="Close metric selector"
            >
              <Ionicons name="close" size={20} color={theme.colors.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.options}>
            {options.map((opt) => {
              const isSelected = opt.key === selected;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => {
                    onSelect(opt.key);
                    onClose();
                  }}
                  style={[styles.option, isSelected && styles.optionSelected]}
                >
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>{opt.label}</Text>
                    <Text style={styles.optionDesc}>{opt.description}</Text>
                  </View>
                  {isSelected && (
                    <Ionicons
                      name="checkmark"
                      size={22}
                      color={theme.colors.accent}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.space.md,
    paddingTop: 12,
    paddingBottom: theme.space.xl,
    gap: theme.space.sm,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceHigh,
    alignSelf: 'center',
    marginBottom: theme.space.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: theme.space.xs,
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 18,
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  options: {
    gap: theme.space.sm,
  },
  option: {
    minHeight: 56,
    paddingHorizontal: theme.space.md,
    paddingVertical: 12,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionSelected: {
    borderColor: theme.colors.accent,
    backgroundColor: theme.colors.surfaceActive,
  },
  optionText: {
    flex: 1,
    paddingRight: theme.space.md,
    gap: 2,
  },
  optionTitle: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 15,
  },
  optionDesc: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 13,
  },
});
