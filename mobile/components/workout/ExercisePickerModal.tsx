import { useEffect, useState } from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackHeader from '../layout/BackHeader';
import SearchView from '../search/SearchView';
import PrimaryBtn from '../ui/PrimaryBtn';
import { exercises } from '../../data/exercises';
import type { SearchItem } from '../../lib/search';
import { theme } from '../../theme';

type Props = {
  visible: boolean;
  selectedIds: string[];
  onClose: () => void;
  onConfirm: (selectedIds: string[]) => void;
};

const exerciseItems: SearchItem[] = exercises.map((exercise) => ({
  kind: 'exercise',
  exercise,
}));

export default function ExercisePickerModal({
  visible,
  selectedIds,
  onClose,
  onConfirm,
}: Props) {
  const [draftIds, setDraftIds] = useState<string[]>(selectedIds);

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
            <Pressable
              onPress={() => onConfirm(draftIds)}
              hitSlop={8}
              accessibilityLabel={`${draftIds.length} exercises selected`}
            >
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{draftIds.length}</Text>
              </View>
            </Pressable>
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
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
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
