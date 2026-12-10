import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { describe, it } from 'node:test';
import { createTodoStatsService } from '#src/domains/todos/features/todo-stats/todoStatsService.ts';
import { createTodosQueries } from '#src/domains/todos/shared/features/todos/todosQueries.ts';

describe('todo stats service', () => {
  it('counts total, completed and remaining todos', () => {
    const database = new DatabaseSync(':memory:');
    const service = createTodoStatsService(database);
    assert.deepEqual(service.stats(), { total: 0, completed: 0, remaining: 0 });
    const todos = createTodosQueries(database);
    for (const title of ['a', 'b', 'c']) todos.insert({ title });
    todos.update(1, { completed: true });
    assert.deepEqual(service.stats(), { total: 3, completed: 1, remaining: 2 });
  });
});
