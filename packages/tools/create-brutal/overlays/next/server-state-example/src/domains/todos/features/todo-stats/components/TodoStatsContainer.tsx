'use client';

import { TodoStats } from '@/domains/todos/features/todo-stats/components/TodoStats.tsx';
import { useTodoMutations } from '@/domains/todos/shared/features/todos/useTodoMutations.ts';
import { useTodoStatsQuery } from '@/domains/todos/features/todo-stats/useTodoStatsQuery.ts';

export function TodoStatsContainer() {
  const stats = useTodoStatsQuery().data;
  const { clearCompleted } = useTodoMutations();
  return (
    <TodoStats
      remaining={stats?.remaining ?? 0}
      completed={stats?.completed ?? 0}
      onClearCompleted={() => clearCompleted()}
    />
  );
}
