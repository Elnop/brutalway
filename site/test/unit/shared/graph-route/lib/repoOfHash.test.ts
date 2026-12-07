import { describe, expect, it } from 'vitest';
import { repoOfHash } from '@/shared/graph-route/lib/repoOfHash.ts';

describe('repoOfHash', () => {
  it('reads the encoded repo parameter', () => {
    expect(repoOfHash('#/graph?repo=o%2Fr')).toBe('o/r');
  });

  it('returns an empty string without a query', () => {
    expect(repoOfHash('#/graph')).toBe('');
  });

  it('returns an empty string for an empty value', () => {
    expect(repoOfHash('#/graph?repo=')).toBe('');
  });

  it('keeps a second question mark inside the value', () => {
    expect(repoOfHash('#/graph?repo=o/r?tab=x')).toBe('o/r?tab=x');
  });
});
