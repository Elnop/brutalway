import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { todoStatsRoutes } from '#src/domains/todos/features/todo-stats/todoStatsRoutes.ts';
import { createTestServer } from '#test-support/createTestServer.ts';
import { fakeTodoStatsService } from '#test-support/fakeTodoServices.ts';

describe('todo stats routes', () => {
  it('answers the stats of its service', async () => {
    const app = createTestServer();
    await app.register(
      todoStatsRoutes(fakeTodoStatsService({ total: 3, completed: 1, remaining: 2 })),
    );
    assert.deepEqual((await app.inject({ method: 'GET', url: '/stats' })).json(), {
      total: 3,
      completed: 1,
      remaining: 2,
    });
    await app.close();
  });
});
