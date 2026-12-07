import { describe, expect, it } from 'vitest';
import { needsFileReload } from '@/features/graph/lib/needsFileReload.ts';

describe('needsFileReload', () => {
  it('asks to load again on the file screen without a file in memory', () => {
    expect(needsFileReload('file', false)).toBe(true);
  });

  it('does not when the file is in memory', () => {
    expect(needsFileReload('file', true)).toBe(false);
  });

  it('never on the other screens', () => {
    expect(needsFileReload('form', false)).toBe(false);
    expect(needsFileReload('repository', false)).toBe(false);
  });
});
