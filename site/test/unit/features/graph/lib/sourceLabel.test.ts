import { describe, expect, it } from 'vitest';
import { sourceLabel } from '@/features/graph/lib/sourceLabel.ts';

describe('sourceLabel', () => {
  it('returns the file name for a file', () => {
    expect(sourceLabel('file', 'graph.json', null)).toBe('graph.json');
  });

  it('returns the short commit for a repository', () => {
    expect(sourceLabel('repository', '', '0123456789abcdef')).toBe('@0123456');
  });

  it('returns an empty label for a repository without commit', () => {
    expect(sourceLabel('repository', '', null)).toBe('');
  });
});
