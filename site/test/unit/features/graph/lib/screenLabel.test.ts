import { describe, expect, it } from 'vitest';
import { screenLabel } from '@/features/graph/lib/screenLabel.ts';

describe('screenLabel', () => {
  it('shows only the repository before the commit is known', () => {
    expect(screenLabel('o/r', null)).toBe('o/r');
  });

  it('adds the short commit', () => {
    expect(screenLabel('o/r', '0123456789abcdef')).toBe('o/r @0123456');
  });
});
