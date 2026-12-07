import { describe, expect, it } from 'vitest';
import { loadingLabel } from '@/features/graph/lib/loadingLabel.ts';

describe('loadingLabel', () => {
  it('fetches the repository while the total is unknown', () => {
    expect(loadingLabel(0, 0)).toBe('Fetching repository…');
  });

  it('counts downloaded files', () => {
    expect(loadingLabel(3, 10)).toBe('Downloading 3/10 files…');
  });

  it('analyses once everything is downloaded', () => {
    expect(loadingLabel(10, 10)).toBe('Analysing…');
  });
});
