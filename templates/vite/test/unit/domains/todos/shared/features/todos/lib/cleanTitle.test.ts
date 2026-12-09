import { describe, expect, it } from 'vitest';
import { cleanTitle } from '@/domains/todos/shared/features/todos/lib/cleanTitle.ts';

describe('cleanTitle', () => {
  it('trims and collapses inner spaces', () => {
    expect(cleanTitle('  buy   oat\tmilk ')).toBe('buy oat milk');
  });

  it('gives an empty string for blank input', () => {
    expect(cleanTitle('   ')).toBe('');
  });
});
