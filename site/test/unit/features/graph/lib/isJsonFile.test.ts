import { describe, expect, it } from 'vitest';
import { isJsonFile } from '@/features/graph/lib/isJsonFile.ts';

describe('isJsonFile', () => {
  it('accepts a json name or a json type', () => {
    expect(isJsonFile(new File(['{}'], 'graph.JSON'))).toBe(true);
    expect(isJsonFile(new File(['{}'], 'graph', { type: 'application/json' }))).toBe(true);
  });

  it('refuses other files', () => {
    expect(isJsonFile(new File(['x'], 'notes.txt', { type: 'text/plain' }))).toBe(false);
  });
});
