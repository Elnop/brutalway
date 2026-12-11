import { vi } from 'vitest';
import type * as Real from '@/domains/todos/shared/features/todos/useTodos.ts';
import type { TodosState } from '@/domains/todos/shared/features/todos/TodosTypes.ts';

const state: TodosState = {
  todos: [
    { id: 'a', title: 'A', completed: true },
    { id: 'b', title: 'B', completed: false },
    { id: 'c', title: 'C', completed: false },
  ],
  filter: 'all',
};

export const useTodos = vi.fn<typeof Real.useTodos>(<T>(selector: (state: TodosState) => T): T =>
  selector(state),
);
