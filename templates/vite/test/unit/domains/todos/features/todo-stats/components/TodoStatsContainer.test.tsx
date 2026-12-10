import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { TodoStatsContainer } from '@/domains/todos/features/todo-stats/components/TodoStatsContainer.tsx';

vi.mock(
  '@/domains/todos/shared/features/todos/useTodos.ts',
  () => import('@test-support/mocks/domains/todos/shared/features/todos/useTodos.ts'),
);

describe('TodoStatsContainer', () => {
  it('counts the todos it reads from the store hook', async () => {
    const screen = await render(<TodoStatsContainer />);
    await expect.element(screen.getByText('2 tasks left')).toBeVisible();
    await expect.element(screen.getByText('1 done')).toBeVisible();
  });
});
