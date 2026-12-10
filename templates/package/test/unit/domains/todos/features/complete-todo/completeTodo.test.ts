import assert from 'node:assert/strict';
import { describe, it, mock } from 'node:test';
import * as todosFileDouble from '#test-support/mocks/domains/todos/shared/features/todos/todosFile.ts';

mock.module('#src/domains/todos/shared/features/todos/todosFile.ts', {
  exports: { ...todosFileDouble },
});
const { completeTodo } = await import('#src/domains/todos/features/complete-todo/completeTodo.ts');

function seededFile(name: string): string {
  const file = `/missing/${name}.json`;
  todosFileDouble.writeTodos(file, [
    { id: 1, text: 'Buy milk', done: false },
    { id: 2, text: 'Write the README', done: false },
  ]);
  return file;
}

describe('completeTodo', () => {
  it('marks the todo done in the doubled file and keeps the others as they are', () => {
    const file = seededFile('complete');
    assert.deepEqual(completeTodo(file, 2), { id: 2, text: 'Write the README', done: true });
    assert.deepEqual(todosFileDouble.readTodos(file), [
      { id: 1, text: 'Buy milk', done: false },
      { id: 2, text: 'Write the README', done: true },
    ]);
  });

  it('refuses an id that no todo has', () => {
    assert.throws(() => completeTodo(seededFile('refuse'), 3), {
      message: 'No todo has the id 3.',
    });
  });
});
