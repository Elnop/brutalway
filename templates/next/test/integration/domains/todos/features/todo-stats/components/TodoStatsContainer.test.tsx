import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { TodoStatsContainer } from '@/domains/todos/features/todo-stats/components/TodoStatsContainer.tsx';
import { STARTER_TODOS } from '@/domains/todos/shared/features/todos/TodosConfig.ts';
import { todosStore } from '@/domains/todos/shared/features/todos/todosStore.ts';

describe('TodoStatsContainer with its real store', () => {
  beforeEach(() => {
    todosStore.setState({ todos: STARTER_TODOS, filter: 'all' });
  });

  it('counts the todos of the store and clears the done ones', async () => {
    const screen = await render(<TodoStatsContainer />);
    await expect.element(screen.getByText('2 tasks left')).toBeVisible();
    await expect.element(screen.getByText('1 done')).toBeVisible();
    await screen.getByRole('button', { name: 'Clear done' }).click();
    await expect.element(screen.getByText('0 done')).toBeVisible();
    expect(todosStore.getState().todos.map((todo) => todo.id)).toStrictEqual([
      'run-the-checks',
      'write-a-feature',
    ]);
  });
});
