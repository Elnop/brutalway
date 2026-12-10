import { createStore } from 'zustand/vanilla';
import { normalizeTitle } from '@/domains/todos/shared/features/todos/lib/normalizeTitle.ts';
import { STARTER_TODOS } from '@/domains/todos/shared/features/todos/TodosConfig.ts';
import type { TodosActions, TodosState } from '@/domains/todos/shared/features/todos/TodosTypes.ts';

export const todosStore = createStore<TodosState>()(() => ({
  todos: STARTER_TODOS,
  filter: 'all',
}));

export const todosActions: TodosActions = {
  add: (title) => {
    const normalized = normalizeTitle(title);
    if (normalized === '') return;
    todosStore.setState((state) => ({
      todos: [...state.todos, { id: crypto.randomUUID(), title: normalized, completed: false }],
    }));
  },
  toggle: (id) =>
    todosStore.setState((state) => ({
      todos: state.todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    })),
  rename: (id, title) => {
    const normalized = normalizeTitle(title);
    if (normalized === '') return;
    todosStore.setState((state) => ({
      todos: state.todos.map((todo) => (todo.id === id ? { ...todo, title: normalized } : todo)),
    }));
  },
  remove: (id) =>
    todosStore.setState((state) => ({ todos: state.todos.filter((todo) => todo.id !== id) })),
  clearCompleted: () =>
    todosStore.setState((state) => ({ todos: state.todos.filter((todo) => !todo.completed) })),
  setFilter: (filter) => todosStore.setState({ filter }),
};
