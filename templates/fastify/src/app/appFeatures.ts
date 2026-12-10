import type { FeatureRoutes } from '#src/app/AppTypes.ts';
import { todoListRoutes } from '#src/domains/todos/features/todo-list/todoListRoutes.ts';
import { createTodoListService } from '#src/domains/todos/features/todo-list/todoListService.ts';
import { todoStatsRoutes } from '#src/domains/todos/features/todo-stats/todoStatsRoutes.ts';
import { createTodoStatsService } from '#src/domains/todos/features/todo-stats/todoStatsService.ts';

export function appFeatures(): FeatureRoutes[] {
  return [
    (database) => todoListRoutes(createTodoListService(database)),
    (database) => todoStatsRoutes(createTodoStatsService(database)),
  ];
}
