import { useEffect, useMemo, useState } from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import BackHeader from '../layout/BackHeader';
import SearchView from '../search/SearchView';
import PrimaryBtn from '../ui/PrimaryBtn';
import CreateExerciseModal from './CreateExerciseModal';
import type { SearchItem } from '../../lib/search';
import { useAppSelector } from '../../store';
import { selectAllExercises } from '../../store/exercisesSlice';
import { theme } from '../../theme';

type Props = {
  visible: boolean;
  selectedIds: string[];
  onClose: () => void;
  onConfirm: (selectedIds: string[]) => void;
};

export default function ExercisePickerModal({
  visible,
  selectedIds,
  onClose,
  onConfirm,
}: Props) {
  const allExercises = useAppSelector(selectAllExercises);
  const [draftIds, setDraftIds] = useState<string[]>(selectedIds);
  const [createVisible, setCreateVisible] = useState(false);

  const exerciseItems = useMemo<SearchItem[]>(
    () =>
      allExercises.map((exercise) => ({
        kind: 'exercise',
        exercise,
      })),
    [allExercises],
  );

  useEffect(() => {
    if (visible) {
      setDraftIds(selectedIds);
    }
  }, [visible, selectedIds]);

  function toggleExercise(id: string) {
    setDraftIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
        <BackHeader
          title="Add Exercises"
          onBack={onClose}
          rightAction={
            <View style={styles.headerActions}>
              <Pressable
                onPress={() => setCreateVisible(true)}
                hitSlop={8}
                style={styles.newBtn}
                accessibilityLabel="Create custom exercise"
              >
                <Ionicons name="add" size={16} color={theme.colors.accent} />
                <Text style={styles.newBtnText}>New</Text>
              </Pressable>
              <Pressable
                onPress={() => onConfirm(draftIds)}
                hitSlop={8}
                accessibilityLabel={`${draftIds.length} exercises selected`}
              >
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{draftIds.length}</Text>
                </View>
              </Pressable>
            </View>
          }
        />

        {visible && (
          <SearchView
            items={exerciseItems}
            defaultCategory="exercises"
            hideCategory
            placeholder="Search exercises"
            selectedIds={draftIds}
            onToggleSelect={toggleExercise}
          />
        )}

        <View style={styles.footer}>
          <PrimaryBtn
            title={`Add ${draftIds.length} Exercise${draftIds.length === 1 ? '' : 's'}`}
            onPress={() => onConfirm(draftIds)}
          />
        </View>
      </SafeAreaView>

      <CreateExerciseModal
        visible={createVisible}
        onClose={() => setCreateVisible(false)}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  newBtnText: {
    color: theme.colors.accent,
    fontFamily: theme.fonts.semiBold,
    fontSize: 12,
  },
  badge: {
    minWidth: 24,
    height: 24,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: theme.colors.textOnAccent,
    fontFamily: theme.fonts.bold,
    fontSize: 11,
  },
  footer: {
    padding: theme.space.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
});
