import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { useTodoList } from '@/domains/todos/features/todo-list/useTodoList.ts';
import { todosStore } from '@/domains/todos/shared/features/todos/todosStore.ts';
import { STARTER_TODOS } from '@/domains/todos/shared/features/todos/TodosConfig.ts';

describe('useTodoList with its real store', () => {
  beforeEach(() => {
    todosStore.setState({ todos: STARTER_TODOS, filter: 'all' });
  });

  it('adds a todo and shows only the matching ones once filtered', async () => {
    const { result } = await renderHook(() => useTodoList());
    await act(async () => {
      result.current.add('ship it');
      result.current.toggle('run-the-checks');
      result.current.setFilter('completed');
    });
    expect(result.current.todos.map((todo) => todo.id)).toStrictEqual([
      'read-the-readme',
      'run-the-checks',
    ]);
    await act(async () => {
      result.current.setFilter('active');
    });
    expect(result.current.todos.map((todo) => todo.title)).toContain('ship it');
  });
});
