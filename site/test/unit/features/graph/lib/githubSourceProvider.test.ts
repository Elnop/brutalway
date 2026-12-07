import { describe, expect, it } from 'vitest';
import { memorySourceFs } from 'brutal-graph/analyze';
import { githubSourceProvider } from '@/features/graph/lib/githubSourceProvider.ts';

describe('githubSourceProvider', () => {
  const provider = githubSourceProvider(
    memorySourceFs('r', { 'src/a.ts': 'export {};' }),
    'o',
    'r',
    'abc123',
  );

  it('builds blob urls on the commit', () => {
    expect(provider.openUrl('src/a.ts')).toBe('https://github.com/o/r/blob/abc123/src/a.ts');
  });

  it('reads files from the in-memory fs', async () => {
    expect(await provider.read('src/a.ts')).toBe('export {};');
    expect(await provider.read('missing.ts')).toBeNull();
  });
});
