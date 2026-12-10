import type { createTodoStatsService } from '#src/domains/todos/features/todo-stats/todoStatsService.ts';

export type TodoStatsService = ReturnType<typeof createTodoStatsService>;
