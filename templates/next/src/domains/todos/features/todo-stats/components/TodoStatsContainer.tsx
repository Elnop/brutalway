'use client';

import { TodoStats } from '@/domains/todos/features/todo-stats/components/TodoStats.tsx';
import {
  selectCompletedCount,
  selectRemainingCount,
} from '@/domains/todos/shared/features/todos/lib/todosSelectors.ts';
import { todosActions } from '@/domains/todos/shared/features/todos/todosStore.ts';
import { useTodos } from '@/domains/todos/shared/features/todos/useTodos.ts';

export function TodoStatsContainer() {
  const remaining = useTodos(selectRemainingCount);
  const completed = useTodos(selectCompletedCount);
  return (
    <TodoStats
      remaining={remaining}
      completed={completed}
      onClearCompleted={todosActions.clearCompleted}
    />
  );
}
