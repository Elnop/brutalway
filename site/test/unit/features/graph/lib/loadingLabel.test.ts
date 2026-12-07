import { describe, expect, it } from 'vitest';
import { fileCount, loadingLabel } from '@/features/graph/lib/loadingLabel.ts';

describe('loadingLabel', () => {
  it('fetches the repository while the total is unknown', () => {
    expect(loadingLabel(0, 0)).toBe('Fetching repository…');
  });

  it('names the download phase without the count', () => {
    expect(loadingLabel(3, 10)).toBe('Downloading files…');
    expect(loadingLabel(4, 10)).toBe('Downloading files…');
  });

  it('analyzes once everything is downloaded', () => {
    expect(loadingLabel(10, 10)).toBe('Analyzing…');
  });
});

describe('fileCount', () => {
  it('is empty while the total is unknown', () => {
    expect(fileCount(0, 0)).toBe('');
  });

  it('counts downloaded files', () => {
    expect(fileCount(3, 10)).toBe('3/10');
  });
});
