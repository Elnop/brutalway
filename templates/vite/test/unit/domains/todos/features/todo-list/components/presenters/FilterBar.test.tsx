import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { FilterBar } from '@/domains/todos/features/todo-list/components/presenters/FilterBar.tsx';
import type { TodoFilter } from '@/domains/todos/shared/features/todos/TodosTypes.ts';

describe('FilterBar', () => {
  it('marks the current filter and sends the one picked', async () => {
    const onChange = vi.fn<(filter: TodoFilter) => void>();
    const screen = await render(<FilterBar filter="active" onChange={onChange} />);
    await expect
      .element(screen.getByRole('button', { name: 'Active' }))
      .toHaveAttribute('aria-pressed', 'true');
    await expect
      .element(screen.getByRole('button', { name: 'All' }))
      .toHaveAttribute('aria-pressed', 'false');
    await screen.getByRole('button', { name: 'Done' }).click();
    expect(onChange).toHaveBeenCalledWith('completed');
  });
});
