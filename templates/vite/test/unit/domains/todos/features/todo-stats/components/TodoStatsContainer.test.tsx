import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { TodoStatsContainer } from '@/domains/todos/features/todo-stats/components/TodoStatsContainer.tsx';
import { useTodos } from '@test-support/mocks/domains/todos/shared/features/todos/useTodos.ts';

vi.mock(
  '@/domains/todos/shared/features/todos/useTodos.ts',
  () => import('@test-support/mocks/domains/todos/shared/features/todos/useTodos.ts'),
);

describe('TodoStatsContainer', () => {
  it('shows what the hook returns', async () => {
    vi.mocked(useTodos).mockReturnValue(7);
    const screen = await render(<TodoStatsContainer />);
    await expect.element(screen.getByText('7 tasks left')).toBeVisible();
    await expect.element(screen.getByText('7 done')).toBeVisible();
  });

  it('counts the todos of the default double after a test overrode it', async () => {
    const screen = await render(<TodoStatsContainer />);
    await expect.element(screen.getByText('2 tasks left')).toBeVisible();
    await expect.element(screen.getByText('1 done')).toBeVisible();
  });
});
