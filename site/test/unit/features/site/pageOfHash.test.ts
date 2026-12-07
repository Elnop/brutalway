import { describe, expect, it } from 'vitest';
import { pageOfHash } from '@/features/site/pageOfHash.ts';

describe('pageOfHash', () => {
  it('returns graph-form for the bare graph route', () => {
    expect(pageOfHash('#/graph')).toBe('graph-form');
    expect(pageOfHash('#/graph?repo=')).toBe('graph-form');
  });

  it('returns graph-view for a repository or a file', () => {
    expect(pageOfHash('#/graph?repo=o/r')).toBe('graph-view');
    expect(pageOfHash('#/graph?file')).toBe('graph-view');
  });

  it('keeps docs for the docs routes', () => {
    expect(pageOfHash('#/docs/x')).toBe('docs');
    expect(pageOfHash('#/packages')).toBe('docs');
  });

  it('returns landing otherwise', () => {
    expect(pageOfHash('')).toBe('landing');
    expect(pageOfHash('#axioms')).toBe('landing');
  });
});
