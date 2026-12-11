import type { TodoStatsService } from '#src/domains/todos/features/todo-stats/TodoStatsTypes.ts';
import { createTodosQueries } from '#src/domains/todos/shared/features/todos/todosQueries.ts';

export function createTodoStatsService(
  database: Parameters<typeof createTodosQueries>[0],
): TodoStatsService {
  const todos = createTodosQueries(database);
  return {
    stats: () => {
      const { total, completed } = todos.count();
      return { total, completed, remaining: total - completed };
    },
  };
}
