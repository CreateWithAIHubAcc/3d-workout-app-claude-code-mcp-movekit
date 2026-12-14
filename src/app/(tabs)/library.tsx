import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { FlatList, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { canDo, exercises, getFilters } from '@/catalog';
import { searchExercises } from '@/catalog/search';
import { type Exercise } from '@/catalog';
import { ExerciseCard } from '@/components/exercise-card';
import { Icon } from '@/components/icons';
import { Chip, ScreenTitle } from '@/components/ui';
import { useStore } from '@/storage/store';
import { font, radius, space, tabTopInset, useColors } from '@/theme';

const FILTERS = getFilters();

function toggle(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export default function Library() {
  const c = useColors();
  const { profile } = useStore();
  const [query, setQuery] = useState('');
  const [muscles, setMuscles] = useState<string[]>([]);
  const [equipment, setEquipment] = useState<string[]>([]);
  const [onlyMine, setOnlyMine] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  // Typing and chip taps update instantly; the (large) result list follows a beat later.
  const filters = useMemo(() => ({ query, muscles, equipment, onlyMine }), [query, muscles, equipment, onlyMine]);
  const deferred = useDeferredValue(filters);
  const results = useMemo(() => {
    const found = searchExercises(exercises, deferred);
    return deferred.onlyMine && profile ? found.filter((e) => canDo(e, profile.equipment)) : found;
  }, [deferred, profile]);
  const lastOdd = results.length % 2 === 1 ? results.length - 1 : -1;
  const renderItem = useCallback(
    ({ item, index }: { item: Exercise; index: number }) => (
      <View style={index === lastOdd ? styles.halfCell : styles.cell}>
        <ExerciseCard exercise={item} />
      </View>
    ),
    [lastOdd],
  );

  const filtered = query.trim() || muscles.length || equipment.length || onlyMine;
  const clear = () => {
    setQuery('');
    setMuscles([]);
    setEquipment([]);
    setOnlyMine(false);
  };

  const header = (
    <View style={{ gap: space.lg, marginBottom: space.lg }}>
      <ScreenTitle overline={`${exercises.length} exercises`} title="Library" />
      <View style={[styles.search, { backgroundColor: c.surface, borderColor: searchFocused ? c.accent : c.border }]}>
        <Icon name="search" size={18} color={c.textMuted} />
        <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search exercises or muscles"
        placeholderTextColor={c.textMuted}
        autoCorrect={false}
        clearButtonMode="while-editing"
        returnKeyType="search"
        accessibilityLabel="Search exercises"
        onFocus={() => setSearchFocused(true)}
        onBlur={() => setSearchFocused(false)}
        style={[styles.searchInput, { color: c.text }]}
        />
      </View>
      <FilterRow label="Muscle" values={FILTERS.muscles.map((m) => m.name)} selected={muscles} onToggle={(v) => setMuscles((s) => toggle(s, v))} />
      <FilterRow
        label="Equipment"
        values={FILTERS.equipment.map((m) => m.name)}
        selected={equipment}
        onToggle={(v) => setEquipment((s) => toggle(s, v))}
      />
      <View style={styles.toolbar}>
        <View style={styles.switchRow}>
          <Switch
            value={onlyMine}
            onValueChange={setOnlyMine}
            trackColor={{ true: c.accent, false: c.surfaceAlt }}
            thumbColor={onlyMine ? c.accentText : c.textMuted}
            accessibilityLabel="Only what I can do"
          />
          <Text style={[font.small, { color: c.text }]}>Only what I can do</Text>
        </View>
        <Text style={[font.small, font.number, { color: c.textMuted }]} accessibilityLiveRegion="polite">
          {results.length} exercise{results.length === 1 ? '' : 's'}
        </Text>
        {filtered ? (
          <Pressable onPress={clear} accessibilityRole="button" hitSlop={8}>
            <Text style={[font.small, { color: c.accent, fontWeight: '700' }]}>Clear</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }} edges={['top']}>
      <FlatList
        data={results}
        keyExtractor={(e) => e.slug}
        numColumns={2}
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: space.lg + tabTopInset }]}
        columnWrapperStyle={{ gap: space.md }}
        ItemSeparatorComponent={Separator}
        renderItem={renderItem}
        // Tuned for libraries of hundreds of exercises: render a few rows at a time,
        // keep a small window around the viewport, and let Android detach off-screen cells.
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        updateCellsBatchingPeriod={40}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="search" size={32} color={c.textFaint} />
            <Text style={[font.heading, { color: c.text }]}>No exercises match</Text>
            <Pressable onPress={clear} accessibilityRole="button">
              <Text style={[font.body, { color: c.accent, fontWeight: '700' }]}>Clear filters</Text>
            </Pressable>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={{ height: space.md }} />;
}

function FilterRow({
  label,
  values,
  selected,
  onToggle,
}: {
  label: string;
  values: string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  const c = useColors();
  return (
    <View style={{ gap: space.sm }}>
      <Text style={[font.label, { color: c.textMuted }]}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
        {values.map((v) => (
          <Chip key={v} label={v} selected={selected.includes(v)} onPress={() => onToggle(v)} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, paddingBottom: space.xxl },
  cell: { flex: 1 },
  halfCell: { flex: 1, maxWidth: '50%' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: space.base,
    height: 50,
  },
  // The pill's volt border is the focus indicator, so drop the browser's own outline on web.
  searchInput: { flex: 1, height: '100%', fontSize: 16, outlineWidth: 0 },
  toolbar: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  switchRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm },
  empty: { alignItems: 'center', gap: space.sm, paddingVertical: space.xxl },
});
