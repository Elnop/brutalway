import { useQuery } from '@tanstack/react-query';
import { QUERY_CACHE } from '@/domains/todos/features/todo-stats/QueryConfig.ts';
import { todosClient } from '@/domains/todos/shared/features/todos/todosClient.ts';
import { todosKeys } from '@/domains/todos/shared/features/todos/todosKeys.ts';

export function useTodoStatsQuery() {
  return useQuery({ queryKey: todosKeys.stats(), queryFn: todosClient.stats, ...QUERY_CACHE.live });
}
