import { describe, expect, it } from 'vitest';
import { pageOfHash } from '@/features/site/pageOfHash.ts';

describe('pageOfHash', () => {
  it('returns graph for #/graph?repo=o/r', () => {
    expect(pageOfHash('#/graph?repo=o/r')).toBe('graph');
    expect(pageOfHash('#/graph')).toBe('graph');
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
