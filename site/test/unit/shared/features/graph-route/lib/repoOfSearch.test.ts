import { describe, expect, it } from 'vitest';
import { repoOfSearch } from '@/shared/features/graph-route/lib/repoOfSearch.ts';

describe('repoOfSearch', () => {
  it('reads the encoded repo parameter', () => {
    expect(repoOfSearch('?repo=o%2Fr')).toBe('o/r');
  });

  it('returns an empty string without a query', () => {
    expect(repoOfSearch('')).toBe('');
  });

  it('returns an empty string for an empty value', () => {
    expect(repoOfSearch('?repo=')).toBe('');
  });

  it('keeps a second question mark inside the value', () => {
    expect(repoOfSearch('?repo=o/r?tab=x')).toBe('o/r?tab=x');
  });
});
