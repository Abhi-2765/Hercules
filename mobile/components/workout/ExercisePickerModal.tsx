import { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import BackHeader from '../layout/BackHeader';
import SearchBar from '../search/SearchBar';
import FilterChips, { type ChipOption } from '../search/FilterChips';
import Card from '../ui/Card';
import PrimaryBtn from '../ui/PrimaryBtn';
import { exercises, MUSCLES, type Exercise } from '../../data/exercises';
import { filterItems, type SearchItem } from '../../lib/search';
import { capitalize } from '../../lib/format';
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

const chips: ChipOption[] = [
  { value: 'all', label: 'All' },
  ...MUSCLES.map((m) => ({ value: m, label: capitalize(m) })),
];

export default function ExercisePickerModal({
  visible,
  selectedIds,
  onClose,
  onConfirm,
}: Props) {
  const [query, setQuery] = useState('');
  const [chip, setChip] = useState('all');
  const [draftIds, setDraftIds] = useState<string[]>(selectedIds);

  useEffect(() => {
    if (visible) {
      setDraftIds(selectedIds);
      setQuery('');
      setChip('all');
    }
  }, [visible, selectedIds]);

  const filtered = filterItems(exerciseItems, query, chip);

  function toggleExercise(id: string) {
    setDraftIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function renderExercise({ item }: { item: SearchItem }) {
    if (item.kind !== 'exercise') return null;
    const exercise: Exercise = item.exercise;
    const checked = draftIds.includes(exercise.id);

    return (
      <Pressable
        onPress={() => toggleExercise(exercise.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
      >
        <Card style={[styles.row, checked && styles.rowChecked]}>
          <View style={styles.rowText}>
            <Text style={styles.name}>{exercise.name}</Text>
            <Text style={styles.muscle}>{capitalize(exercise.muscle)}</Text>
          </View>
          <Ionicons
            name={checked ? 'checkbox' : 'square-outline'}
            size={24}
            color={checked ? theme.colors.accent : theme.colors.textSecondary}
          />
        </Card>
      </Pressable>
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
              style={styles.padButton}
              accessibilityLabel={`Selected exercises: ${draftIds.length}`}
            >
              <Ionicons
                name="clipboard-outline"
                size={24}
                color={theme.colors.textPrimary}
              />
              {draftIds.length > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{draftIds.length}</Text>
                </View>
              )}
            </Pressable>
          }
        />

        <View style={styles.controls}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Search exercises"
          />
          <FilterChips options={chips} selected={chip} onSelect={setChip} />
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(item) =>
            item.kind === 'exercise' ? item.exercise.id : item.plan.id
          }
          renderItem={renderExercise}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons
                name="search-outline"
                size={36}
                color={theme.colors.textSecondary}
              />
              <Text style={styles.emptyText}>No matching exercises</Text>
            </View>
          }
        />

        <View style={styles.footer}>
          <PrimaryBtn
            title={
              draftIds.length > 0
                ? `Done (${draftIds.length})`
                : 'Done'
            }
            onPress={() => onConfirm(draftIds)}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.background },
  padButton: {
    position: 'relative',
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: -2,
    minWidth: 18,
    height: 18,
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
  controls: {
    paddingHorizontal: theme.space.md,
    paddingTop: theme.space.sm,
    gap: theme.space.sm,
  },
  listContent: {
    padding: theme.space.md,
    gap: theme.space.sm,
    flexGrow: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space.md,
  },
  rowChecked: {
    borderColor: theme.colors.accent,
    backgroundColor: theme.colors.surfaceActive,
  },
  rowText: { flex: 1, gap: 2 },
  name: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.semiBold,
    fontSize: 15,
  },
  muscle: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 12,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.space.xl,
    gap: theme.space.sm,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.regular,
    fontSize: 14,
  },
  footer: {
    padding: theme.space.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
});
