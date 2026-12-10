import { StyleSheet, View } from 'react-native';
import { Button } from '@/domains/todos/shared/features/button/Button.tsx';
import { THEME } from '@/shared/features/theme/ThemeConfig.ts';
import { TODO_FILTERS } from '@/domains/todos/shared/features/todos/TodosConfig.ts';
import type { TodoFilter } from '@/domains/todos/shared/features/todos/TodosTypes.ts';

const FILTER_LABELS: Record<TodoFilter, string> = {
  all: 'All',
  active: 'Active',
  completed: 'Done',
};

type TodoFiltersProps = {
  filter: TodoFilter;
  onChange: (filter: TodoFilter) => void;
};

export function TodoFilters({ filter, onChange }: TodoFiltersProps) {
  return (
    <View role="group" aria-label="Show" style={styles.filters}>
      {TODO_FILTERS.map((value) => (
        <Button
          key={value}
          label={FILTER_LABELS[value]}
          small
          aria-selected={filter === value}
          onPress={() => onChange(value)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: THEME.spacing.s,
    marginBottom: THEME.spacing.l,
  },
});
