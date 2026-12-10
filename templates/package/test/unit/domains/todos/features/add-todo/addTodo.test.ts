import assert from 'node:assert/strict';
import { describe, it, mock } from 'node:test';
import * as todosFileDouble from '#test-support/mocks/domains/todos/shared/features/todos/todosFile.ts';

mock.module('#src/domains/todos/shared/features/todos/todosFile.ts', {
  exports: { ...todosFileDouble },
});
const { addTodo } = await import('#src/domains/todos/features/add-todo/addTodo.ts');

describe('addTodo', () => {
  it('gives each todo the next id and stores it through the doubled file', () => {
    const file = '/missing/add-todo.json';
    assert.deepEqual(addTodo(file, '  Buy milk '), { id: 1, text: 'Buy milk', done: false });
    assert.deepEqual(addTodo(file, 'Write the README'), {
      id: 2,
      text: 'Write the README',
      done: false,
    });
    assert.deepEqual(todosFileDouble.readTodos(file), [
      { id: 1, text: 'Buy milk', done: false },
      { id: 2, text: 'Write the README', done: false },
    ]);
  });

  it('refuses a blank text and stores nothing', () => {
    const file = '/missing/blank-todo.json';
    assert.throws(() => addTodo(file, '   '), { message: 'The text of a todo cannot be blank.' });
    assert.deepEqual(todosFileDouble.readTodos(file), []);
  });
});
