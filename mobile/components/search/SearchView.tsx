import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { View, FlatList, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SearchBar from './SearchBar';
import FilterSheetModal, { type FilterCategory } from './FilterSheetModal';
import ResultRow from './ResultRow';
import type { Muscle } from '../../data/exercises';
import { filterItems } from '../../lib/search';
import type { SearchItem } from '../../lib/search';
import { theme } from '../../theme';

type Props = {
  items: SearchItem[];
  onItemPress?: (item: SearchItem) => void;
  placeholder?: string;
  autoFocus?: boolean;
  defaultCategory?: 'all' | FilterCategory;
  hideCategory?: boolean;
  plansDescription?: string;
  selectedIds?: string[];
  onToggleSelect?: (exerciseId: string) => void;
};

function keyFor(item: SearchItem): string {
  if (item.kind === 'plan') return `plan-${item.plan.id}`;
  if (item.kind === 'workout') return `workout-${item.workout.id}`;
  return `exercise-${item.exercise.id}`;
}

const PAGE_SIZE = 25;

export default function SearchView({
  items,
  onItemPress,
  placeholder,
  autoFocus,
  defaultCategory = 'all',
  hideCategory = false,
  plansDescription,
  selectedIds,
  onToggleSelect,
}: Props) {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [filterCategory, setFilterCategory] = useState<'all' | FilterCategory>(defaultCategory);
  const [selectedMuscles, setSelectedMuscles] = useState<Muscle[]>([]);
  const [selectedPlans, setSelectedPlans] = useState<string[]>([]);
  const [filterVisible, setFilterVisible] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const isSelectable = selectedIds !== undefined && onToggleSelect !== undefined;
  const selectedSet = useMemo(
    () => (selectedIds ? new Set(selectedIds) : null),
    [selectedIds],
  );

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [deferredQuery, filterCategory, selectedMuscles, selectedPlans]);

  const planNames = useMemo(() => {
    const names = new Set<string>();
    for (const item of items) {
      if (item.kind === 'plan') names.add(item.plan.name);
      else if (item.kind === 'workout') {
        names.add(item.workout.planName ?? 'Freestyle Workout');
      }
    }
    return Array.from(names);
  }, [items]);

  const computeResults = useCallback(
    (
      cat: 'all' | FilterCategory,
      muscles: Muscle[],
      plans: string[],
    ): SearchItem[] => {
      const base = filterItems(items, deferredQuery, cat === 'all' ? 'all' : cat);
      if (cat === 'plans') {
        if (plans.length === 0) return base;
        return base.filter((item) => {
          if (item.kind === 'plan') return plans.includes(item.plan.name);
          if (item.kind === 'workout') {
            return plans.includes(item.workout.planName ?? 'Freestyle Workout');
          }
          return false;
        });
      }
      if (muscles.length === 0) return base;
      return base.filter(
        (item) =>
          item.kind === 'exercise' && muscles.includes(item.exercise.muscle),
      );
    },
    [items, deferredQuery],
  );

  const results = useMemo(
    () => computeResults(filterCategory, selectedMuscles, selectedPlans),
    [computeResults, filterCategory, selectedMuscles, selectedPlans],
  );

  const visibleResults = useMemo(
    () => results.slice(0, visibleCount),
    [results, visibleCount],
  );

  const handleRowPress = useCallback(
    (item: SearchItem) => {
      if (isSelectable && item.kind === 'exercise') {
        onToggleSelect(item.exercise.id);
      } else {
        onItemPress?.(item);
      }
    },
    [isSelectable, onToggleSelect, onItemPress],
  );

  const renderItem = useCallback(
    ({ item }: { item: SearchItem }) => {
      const checked =
        isSelectable &&
        item.kind === 'exercise' &&
        Boolean(selectedSet?.has(item.exercise.id));

      return (
        <ResultRow
          item={item}
          selectable={isSelectable && item.kind === 'exercise'}
          selected={checked}
          onPress={handleRowPress}
        />
      );
    },
    [isSelectable, selectedSet, handleRowPress],
  );

  const handleEndReached = useCallback(() => {
    if (visibleCount < results.length) {
      setVisibleCount((c) => Math.min(results.length, c + PAGE_SIZE));
    }
  }, [visibleCount, results.length]);

  const hasActiveFilters =
    filterCategory !== defaultCategory ||
    selectedMuscles.length > 0 ||
    selectedPlans.length > 0;

  return (
    <View style={styles.container}>
      <View style={styles.controls}>
        <View style={styles.searchRow}>
          <View style={styles.searchWrap}>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder={placeholder}
              autoFocus={autoFocus}
            />
          </View>
          <Pressable
            onPress={() => setFilterVisible(true)}
            style={[styles.filterBtn, hasActiveFilters && styles.filterBtnActive]}
            accessibilityLabel="Open filters"
          >
            <Ionicons
              name="options-outline"
              size={20}
              color={
                hasActiveFilters
                  ? theme.colors.textOnAccent
                  : theme.colors.textPrimary
              }
            />
          </Pressable>
        </View>
      </View>

      <FlatList
        data={visibleResults}
        keyExtractor={keyFor}
        initialNumToRender={12}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews
        onEndReachedThreshold={0.4}
        onEndReached={handleEndReached}
        contentContainerStyle={styles.results}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={32} color={theme.colors.textSecondary} />
            <Text style={styles.emptyTitle}>No results</Text>
            <Text style={styles.emptyText}>Try a different name or muscle group.</Text>
          </View>
        }
        renderItem={renderItem}
      />

      <FilterSheetModal
        visible={filterVisible}
        category={filterCategory === 'all' ? 'exercises' : filterCategory}
        selectedMuscles={selectedMuscles}
        planNames={planNames}
        selectedPlans={selectedPlans}
        hideCategory={hideCategory}
        getResultCount={(cat, muscles, plans) =>
          computeResults(cat, muscles, plans).length
        }
        onApply={(cat, muscles, plans) => {
          setFilterCategory(cat);
          setSelectedMuscles(muscles);
          setSelectedPlans(plans);
        }}
        onClose={() => setFilterVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  controls: { padding: theme.space.md },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  searchWrap: { flex: 1 },
  filterBtn: {
    width: theme.minTapHeight,
    height: theme.minTapHeight,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBtnActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  results: {
    paddingHorizontal: theme.space.md,
    paddingBottom: theme.space.lg,
    gap: 12,
  },
  empty: { alignItems: 'center', paddingVertical: 64, gap: theme.space.sm },
  emptyTitle: { color: theme.colors.textPrimary, fontFamily: theme.fonts.semiBold, fontSize: 18 },
  emptyText: { color: theme.colors.textSecondary, fontFamily: theme.fonts.regular, fontSize: 14 },
});
