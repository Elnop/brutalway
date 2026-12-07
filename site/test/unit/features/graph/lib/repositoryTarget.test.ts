import { describe, expect, it } from 'vitest';
import { repositoryTarget } from '@/features/graph/lib/repositoryTarget.ts';

describe('repositoryTarget', () => {
  it('navigates to the graph route of a new repository', () => {
    expect(repositoryTarget('', 'https://github.com/o/r')).toStrictEqual({
      href: '/graph/?repo=https%3A%2F%2Fgithub.com%2Fo%2Fr',
      retry: false,
    });
  });

  it('retries when the search does not change', () => {
    const search = '?repo=https%3A%2F%2Fgithub.com%2Fo%2Fr';

    expect(repositoryTarget(search, 'https://github.com/o/r')).toStrictEqual({
      href: `/graph/${search}`,
      retry: true,
    });
  });

  it('retries when the current search holds the same repository unencoded', () => {
    expect(repositoryTarget('?repo=o/r', 'o/r').retry).toBe(true);
  });

  it('does not retry another repository', () => {
    expect(repositoryTarget('?repo=o/r', 'o/other').retry).toBe(false);
  });
});
