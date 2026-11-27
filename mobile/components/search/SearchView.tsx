import { useState } from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SearchBar from './SearchBar';
import FilterChips from './FilterChips';
import type { ChipOption } from './FilterChips';
import ResultRow from './ResultRow';
import ExerciseTile from './ExerciseTile';
import { filterItems } from '../../lib/search';
import type { SearchItem } from '../../lib/search';
import { theme } from '../../theme';

type Props = {
  items: SearchItem[];
  chips: ChipOption[];
  layout: 'list' | 'grid';
  onItemPress: (item: SearchItem) => void;
  placeholder?: string;
  autoFocus?: boolean;
};

function keyFor(item: SearchItem): string {
  return item.kind === 'plan' ? `plan-${item.plan.id}` : `exercise-${item.exercise.id}`;
}

export default function SearchView({
  items,
  chips,
  layout,
  onItemPress,
  placeholder,
  autoFocus,
}: Props) {
  const [query, setQuery] = useState('');
  const [chip, setChip] = useState(chips[0].value);

  const results = filterItems(items, query, chip);
  const isGrid = layout === 'grid';

  return (
    <View style={styles.container}>
      <View style={styles.controls}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder={placeholder}
          autoFocus={autoFocus}
        />
        <FilterChips options={chips} selected={chip} onSelect={setChip} />
      </View>

      <FlatList
        key={layout}
        data={results}
        keyExtractor={keyFor}
        numColumns={isGrid ? 2 : 1}
        columnWrapperStyle={isGrid ? styles.gridRow : undefined}
        contentContainerStyle={styles.results}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={32} color={theme.colors.textSecondary} />
            <Text style={styles.emptyTitle}>No results</Text>
            <Text style={styles.emptyText}>Try a different name or muscle group.</Text>
          </View>
        }
        renderItem={({ item }) => {
          if (isGrid) {
            // the grid only shows exercises
            if (item.kind !== 'exercise') return null;
            return (
              <ExerciseTile exercise={item.exercise} onPress={() => onItemPress(item)} />
            );
          }
          return <ResultRow item={item} onPress={() => onItemPress(item)} />;
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  controls: { padding: theme.space.md, gap: theme.space.md },
  results: { paddingHorizontal: theme.space.md, paddingBottom: theme.space.lg, gap: 12 },
  gridRow: { justifyContent: 'space-between' },
  empty: { alignItems: 'center', paddingVertical: 64, gap: theme.space.sm },
  emptyTitle: { color: theme.colors.textPrimary, fontFamily: theme.fonts.semiBold, fontSize: 18 },
  emptyText: { color: theme.colors.textSecondary, fontFamily: theme.fonts.regular, fontSize: 14 },
});