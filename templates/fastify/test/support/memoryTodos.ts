import { DatabaseSync } from 'node:sqlite';
import { createTodoListService } from '#src/domains/todos/features/todo-list/todoListService.ts';
import { createTodoStatsService } from '#src/domains/todos/features/todo-stats/todoStatsService.ts';
import { createTodosQueries } from '#src/domains/todos/shared/features/todos/todosQueries.ts';

export function memoryTodos() {
  const database = new DatabaseSync(':memory:');
  return {
    todos: createTodosQueries(database),
    todoListService: createTodoListService(database),
    todoStatsService: createTodoStatsService(database),
  };
}
