import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { TodoStatsContainer } from '@/domains/todos/features/todo-stats/components/TodoStatsContainer.tsx';
import { useTodos } from '@test-support/mocks/domains/todos/shared/features/todos/useTodos.ts';
import type { TodosState } from '@/domains/todos/shared/features/todos/TodosTypes.ts';

jest.mock('@/domains/todos/shared/features/todos/useTodos.ts', () =>
  require('@test-support/mocks/domains/todos/shared/features/todos/useTodos.ts'),
);

const state: TodosState = {
  todos: [
    { id: 'a', title: 'A', completed: true },
    { id: 'b', title: 'B', completed: false },
    { id: 'c', title: 'C', completed: false },
  ],
  filter: 'all',
};

describe('TodoStatsContainer', () => {
  beforeEach(() => {
    jest.mocked(useTodos).mockImplementation((selector) => selector(state));
  });

  it('counts the todos it reads from the store hook', async () => {
    await render(<TodoStatsContainer />);
    expect(screen.getByText('2 tasks left')).toBeOnTheScreen();
    expect(screen.getByText('1 done')).toBeOnTheScreen();
  });

  it('shows what the hook returns', async () => {
    jest.mocked(useTodos).mockReturnValue(7);
    await render(<TodoStatsContainer />);
    expect(screen.getByText('7 tasks left')).toBeOnTheScreen();
  });

  it('starts each test with the calls cleared', async () => {
    expect(useTodos).not.toHaveBeenCalled();
    await render(<TodoStatsContainer />);
    expect(useTodos).toHaveBeenCalledWith(expect.any(Function));
  });
});
