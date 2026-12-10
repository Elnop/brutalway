import { describe, expect, it } from 'vitest';
import { graphScreenOfSearch } from '@/shared/features/graph-route/lib/graphScreenOfSearch.ts';

describe('graphScreenOfSearch', () => {
  it('is the form without parameters or with an empty repository', () => {
    expect(graphScreenOfSearch('')).toBe('form');
    expect(graphScreenOfSearch('?repo=')).toBe('form');
    expect(graphScreenOfSearch('?other=1')).toBe('form');
  });

  it('is the repository screen when a repository is given', () => {
    expect(graphScreenOfSearch('?repo=o%2Fr')).toBe('repository');
  });

  it('is the file screen with the file parameter', () => {
    expect(graphScreenOfSearch('?file')).toBe('file');
  });

  it('prefers the repository over the file', () => {
    expect(graphScreenOfSearch('?repo=o/r&file')).toBe('repository');
  });
});
