import { describe, expect, it } from 'vitest';
import { nextTabId } from '@/features/landing/features/errors/nextTabId.ts';

const IDS = ['a', 'b', 'c'];

describe('nextTabId', () => {
  it('moves right and wraps to the first tab', () => {
    expect(nextTabId(IDS, 'a', 'ArrowRight')).toBe('b');
    expect(nextTabId(IDS, 'c', 'ArrowRight')).toBe('a');
  });

  it('moves left and wraps to the last tab', () => {
    expect(nextTabId(IDS, 'b', 'ArrowLeft')).toBe('a');
    expect(nextTabId(IDS, 'a', 'ArrowLeft')).toBe('c');
  });

  it('jumps to the first and last tab', () => {
    expect(nextTabId(IDS, 'b', 'Home')).toBe('a');
    expect(nextTabId(IDS, 'b', 'End')).toBe('c');
  });

  it('ignores other keys and unknown tabs', () => {
    expect(nextTabId(IDS, 'b', 'Enter')).toBeUndefined();
    expect(nextTabId(IDS, 'z', 'Home')).toBeUndefined();
  });
});
