import { describe, expect, it } from 'vitest';
import { repositoryTarget } from '@/features/graph/lib/repositoryTarget.ts';

describe('repositoryTarget', () => {
  it('navigates to the graph route of a new repository', () => {
    expect(repositoryTarget('#/graph', 'https://github.com/o/r')).toStrictEqual({
      hash: '#/graph?repo=https%3A%2F%2Fgithub.com%2Fo%2Fr',
      retry: false,
    });
  });

  it('retries when the hash does not change', () => {
    const hash = '#/graph?repo=https%3A%2F%2Fgithub.com%2Fo%2Fr';

    expect(repositoryTarget(hash, 'https://github.com/o/r')).toStrictEqual({ hash, retry: true });
  });

  it('retries when the current hash holds the same repository unencoded', () => {
    expect(repositoryTarget('#/graph?repo=o/r', 'o/r').retry).toBe(true);
  });

  it('does not retry another repository', () => {
    expect(repositoryTarget('#/graph?repo=o/r', 'o/other').retry).toBe(false);
  });
});
