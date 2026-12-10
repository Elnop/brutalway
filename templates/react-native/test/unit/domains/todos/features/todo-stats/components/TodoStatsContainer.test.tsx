import { describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { TodoStatsContainer } from '@/domains/todos/features/todo-stats/components/TodoStatsContainer.tsx';

jest.mock('@/domains/todos/shared/features/todos/useTodos.ts', () =>
  require('@test-support/mocks/domains/todos/shared/features/todos/useTodos.ts'),
);

describe('TodoStatsContainer', () => {
  it('counts the todos it reads from the store hook', async () => {
    await render(<TodoStatsContainer />);
    expect(screen.getByText('2 tasks left')).toBeOnTheScreen();
    expect(screen.getByText('1 done')).toBeOnTheScreen();
  });
});
