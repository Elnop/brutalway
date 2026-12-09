import type { z } from 'zod';
import type { StatsSchema } from '#src/domains/todos/features/todo-stats/TodoStatsSchemas.ts';

export type TodoStatsService = {
  stats: () => z.infer<typeof StatsSchema>;
};
