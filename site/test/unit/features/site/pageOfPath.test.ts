import { describe, expect, it } from 'vitest';
import { pageOfPath } from '@/features/site/pageOfPath.ts';

describe('pageOfPath', () => {
  it('returns landing for the root', () => {
    expect(pageOfPath('/', '')).toBe('landing');
  });

  it('returns docs for the docs routes', () => {
    expect(pageOfPath('/docs/brutalway/README/', '')).toBe('docs');
    expect(pageOfPath('/templates/vite/README/', '')).toBe('docs');
    expect(pageOfPath('/packages/', '')).toBe('docs');
    expect(pageOfPath('/docs', '')).toBe('docs');
  });

  it('returns not-found for unknown paths and look-alike prefixes', () => {
    expect(pageOfPath('/docsfoo', '')).toBe('not-found');
    expect(pageOfPath('/nope/', '')).toBe('not-found');
  });

  it('returns graph-form for the bare graph route', () => {
    expect(pageOfPath('/graph/', '')).toBe('graph-form');
    expect(pageOfPath('/graph/', '?repo=')).toBe('graph-form');
  });

  it('returns graph-view for a repository or a file', () => {
    expect(pageOfPath('/graph/', '?repo=o/r')).toBe('graph-view');
    expect(pageOfPath('/graph/', '?file')).toBe('graph-view');
  });
});
