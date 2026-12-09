import { useMemo } from 'react';
import { selectVisibleTodos } from '@/domains/todos/shared/features/todos/lib/todosSelectors.ts';
import { todosActions } from '@/domains/todos/shared/features/todos/todosStore.ts';
import { useTodos } from '@/domains/todos/shared/features/todos/useTodos.ts';

export function useTodoList() {
  const allTodos = useTodos((state) => state.todos);
  const filter = useTodos((state) => state.filter);
  const todos = useMemo(() => selectVisibleTodos({ todos: allTodos, filter }), [allTodos, filter]);
  return {
    todos,
    filter,
    add: todosActions.add,
    setFilter: todosActions.setFilter,
    toggle: todosActions.toggle,
    rename: todosActions.rename,
    remove: todosActions.remove,
  };
}
