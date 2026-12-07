import { describe, expect, it } from 'vitest';
import { graphScreenOfHash } from '@/shared/graph-route/lib/graphScreenOfHash.ts';

describe('graphScreenOfHash', () => {
  it('is the form without parameters or with an empty repository', () => {
    expect(graphScreenOfHash('#/graph')).toBe('form');
    expect(graphScreenOfHash('#/graph?repo=')).toBe('form');
    expect(graphScreenOfHash('#/graph?other=1')).toBe('form');
  });

  it('is the repository screen when a repository is given', () => {
    expect(graphScreenOfHash('#/graph?repo=o%2Fr')).toBe('repository');
  });

  it('is the file screen with the file parameter', () => {
    expect(graphScreenOfHash('#/graph?file')).toBe('file');
  });

  it('prefers the repository over the file', () => {
    expect(graphScreenOfHash('#/graph?repo=o/r&file')).toBe('repository');
  });
});
