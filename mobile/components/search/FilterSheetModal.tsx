import { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MUSCLES, type Muscle } from '../../data/exercises';
import { capitalize } from '../../lib/format';
import { theme } from '../../theme';

export type FilterCategory = 'exercises' | 'plans';

type Props = {
  visible: boolean;
  category: FilterCategory;
  selectedMuscles: Muscle[];
  planNames?: string[];
  selectedPlans?: string[];
  hideCategory?: boolean;
  getResultCount: (
    category: FilterCategory,
    muscles: Muscle[],
    plans: string[],
  ) => number;
  onApply: (
    category: FilterCategory,
    muscles: Muscle[],
    plans: string[],
  ) => void;
  onClose: () => void;
};

type ChecklistRowProps = {
  label: string;
  checked: boolean;
  onPress: () => void;
};

function ChecklistRow({ label, checked, onPress }: ChecklistRowProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.checkRow, checked && styles.checkRowActive]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
    >
      <Text
        style={[styles.checkLabel, checked && styles.checkLabelActive]}
        numberOfLines={1}
      >
        {label}
      </Text>
      <Ionicons
        name={checked ? 'checkbox' : 'square-outline'}
        size={20}
        color={checked ? theme.colors.accent : theme.colors.textSecondary}
      />
    </Pressable>
  );
}

export default function FilterSheetModal({
  visible,
  category,
  selectedMuscles,
  planNames = [],
  selectedPlans = [],
  hideCategory = false,
  getResultCount,
  onApply,
  onClose,
}: Props) {
  const [draftCategory, setDraftCategory] = useState<FilterCategory>(category);
  const [draftMuscles, setDraftMuscles] = useState<Muscle[]>(selectedMuscles);
  const [draftPlans, setDraftPlans] = useState<string[]>(selectedPlans);

  useEffect(() => {
    if (visible) {
      setDraftCategory(category);
      setDraftMuscles(selectedMuscles);
      setDraftPlans(selectedPlans);
    }
  }, [visible, category, selectedMuscles, selectedPlans]);

  const activeCount =
    draftCategory === 'plans'
      ? Math.max(1, draftPlans.length)
      : draftMuscles.length;
  const badgeText = activeCount > 0 ? `${activeCount} Active` : 'None';
  const resultCount = getResultCount(draftCategory, draftMuscles, draftPlans);

  function toggleMuscle(muscle: Muscle) {
    setDraftMuscles((prev) =>
      prev.includes(muscle)
        ? prev.filter((m) => m !== muscle)
        : [...prev, muscle],
    );
  }

  function togglePlan(planName: string) {
    setDraftPlans((prev) =>
      prev.includes(planName)
        ? prev.filter((p) => p !== planName)
        : [...prev, planName],
    );
  }

  function handleReset() {
    setDraftCategory('exercises');
    setDraftMuscles([]);
    setDraftPlans([]);
  }

  function handleApply() {
    onApply(draftCategory, draftMuscles, draftPlans);
    onClose();
  }

  const ctaLabel =
    draftCategory === 'plans'
      ? `SHOW PLANS (${resultCount})`
      : `APPLY FILTERS (${resultCount})`;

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
          <View style={styles.handleWrap}>
            <View style={styles.handle} />
          </View>

          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Filters</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{badgeText}</Text>
              </View>
            </View>

            <View style={styles.headerRight}>
              <Pressable onPress={handleReset} hitSlop={8}>
                <Text style={styles.resetText}>RESET ALL</Text>
              </Pressable>
              <Pressable
                onPress={onClose}
                hitSlop={8}
                style={styles.closeBtn}
                accessibilityLabel="Close filters"
              >
                <Ionicons name="close" size={20} color={theme.colors.textSecondary} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            {!hideCategory && (
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>CATEGORY</Text>
                <View style={styles.segmentWrap}>
                  <Pressable
                    onPress={() => setDraftCategory('plans')}
                    style={[
                      styles.segmentBtn,
                      draftCategory === 'plans' && styles.segmentBtnActive,
                    ]}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={16}
                      color={
                        draftCategory === 'plans'
                          ? theme.colors.textOnAccent
                          : theme.colors.textSecondary
                      }
                    />
                    <Text
                      style={[
                        styles.segmentText,
                        draftCategory === 'plans' && styles.segmentTextActive,
                      ]}
                    >
                      PLANS
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => setDraftCategory('exercises')}
                    style={[
                      styles.segmentBtn,
                      draftCategory === 'exercises' && styles.segmentBtnActive,
                    ]}
                  >
                    <Ionicons
                      name="barbell-outline"
                      size={16}
                      color={
                        draftCategory === 'exercises'
                          ? theme.colors.textOnAccent
                          : theme.colors.textSecondary
                      }
                    />
                    <Text
                      style={[
                        styles.segmentText,
                        draftCategory === 'exercises' && styles.segmentTextActive,
                      ]}
                    >
                      EXERCISES
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}

            {draftCategory === 'exercises' ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionLabel}>TARGET MUSCLE</Text>
                  <Text style={styles.sectionHint}>MULTI-SELECT</Text>
                </View>

                <View style={styles.checklist}>
                  <ChecklistRow
                    label="All Muscles"
                    checked={draftMuscles.length === 0}
                    onPress={() => setDraftMuscles([])}
                  />
                  {MUSCLES.map((muscle) => (
                    <ChecklistRow
                      key={muscle}
                      label={capitalize(muscle)}
                      checked={draftMuscles.includes(muscle)}
                      onPress={() => toggleMuscle(muscle)}
                    />
                  ))}
                </View>
              </View>
            ) : (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionLabel}>PLANS</Text>
                  <Text style={styles.sectionHint}>MULTI-SELECT</Text>
                </View>

                <View style={styles.checklist}>
                  <ChecklistRow
                    label="All Plans"
                    checked={draftPlans.length === 0}
                    onPress={() => setDraftPlans([])}
                  />
                  {planNames.map((name) => (
                    <ChecklistRow
                      key={name}
                      label={name}
                      checked={draftPlans.includes(name)}
                      onPress={() => togglePlan(name)}
                    />
                  ))}
                </View>
              </View>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              onPress={handleApply}
              style={({ pressed }) => [
                styles.applyBtn,
                pressed && styles.applyBtnPressed,
              ]}
            >
              <Text style={styles.applyText}>{ctaLabel}</Text>
              <Ionicons
                name="arrow-forward"
                size={18}
                color={theme.colors.textOnAccent}
              />
            </Pressable>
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
    backgroundColor: 'rgba(8, 8, 8, 0.78)',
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
    maxHeight: '80%',
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceHigh,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.bold,
    fontSize: 20,
    letterSpacing: -0.3,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceActive,
    borderWidth: 1,
    borderColor: theme.colors.accent,
  },
  badgeText: {
    color: theme.colors.accent,
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
  },
  resetText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flexGrow: 0,
  },
  bodyContent: {
    padding: theme.space.lg,
    gap: theme.space.lg,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionLabel: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    letterSpacing: 1.1,
  },
  sectionHint: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  segmentWrap: {
    flexDirection: 'row',
    padding: 4,
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: theme.radius.sm,
  },
  segmentBtnActive: {
    backgroundColor: theme.colors.accent,
  },
  segmentText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    letterSpacing: 0.8,
  },
  segmentTextActive: {
    color: theme.colors.textOnAccent,
  },
  checklist: {
    gap: theme.space.sm,
  },
  checkRow: {
    minHeight: 46,
    paddingHorizontal: 14,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space.md,
  },
  checkRowActive: {
    borderColor: theme.colors.accent,
    backgroundColor: theme.colors.surfaceActive,
  },
  checkLabel: {
    flex: 1,
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.medium,
    fontSize: 14,
  },
  checkLabelActive: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
  },
  footer: {
    padding: theme.space.md,
    paddingBottom: theme.space.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  applyBtn: {
    minHeight: 52,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.sm,
  },
  applyBtnPressed: {
    opacity: 0.9,
  },
  applyText: {
    color: theme.colors.textOnAccent,
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    letterSpacing: 0.8,
  },
});
