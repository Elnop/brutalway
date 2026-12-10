import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { describe, it } from 'node:test';
import { createTodoListService } from '#src/domains/todos/features/todo-list/todoListService.ts';

function serviceOnEmptyDatabase() {
  return createTodoListService(new DatabaseSync(':memory:'));
}

describe('todo list service', () => {
  it('creates todos and lists them by filter', () => {
    const service = serviceOnEmptyDatabase();
    for (const title of ['a', 'b', 'c']) service.create({ title });
    service.update(2, { completed: true });
    assert.deepEqual(
      service.list('all').map((todo) => todo.id),
      [1, 2, 3],
    );
    assert.deepEqual(
      service.list('active').map((todo) => todo.id),
      [1, 3],
    );
    assert.deepEqual(
      service.list('completed').map((todo) => todo.id),
      [2],
    );
  });

  it('updates and removes a todo, null when the id is unknown', () => {
    const service = serviceOnEmptyDatabase();
    service.create({ title: 'a' });
    assert.deepEqual(service.update(1, { title: 'b' }), { id: 1, title: 'b', completed: false });
    assert.deepEqual(service.remove(1), { id: 1, title: 'b', completed: false });
    assert.equal(service.update(1, { completed: true }), null);
    assert.equal(service.remove(1), null);
  });

  it('clears the completed todos and counts them', () => {
    const service = serviceOnEmptyDatabase();
    for (const title of ['a', 'b']) service.create({ title });
    service.update(1, { completed: true });
    assert.deepEqual(service.clearCompleted(), { deleted: 1 });
    assert.deepEqual(
      service.list('all').map((todo) => todo.id),
      [2],
    );
  });
});
