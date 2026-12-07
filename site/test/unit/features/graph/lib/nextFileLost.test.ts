import { describe, expect, it } from 'vitest';
import { nextFileLost } from '@/features/graph/lib/nextFileLost.ts';

describe('nextFileLost', () => {
  it('raises the notice when the file must be loaded again', () => {
    expect(nextFileLost({ screen: 'file', reload: true, lost: false })).toBe(true);
  });

  it('keeps the notice while the form is shown', () => {
    expect(nextFileLost({ screen: 'form', reload: false, lost: true })).toBe(true);
  });

  it('drops the notice once the screen leaves the form', () => {
    expect(nextFileLost({ screen: 'repository', reload: false, lost: true })).toBe(false);
    expect(nextFileLost({ screen: 'file', reload: false, lost: true })).toBe(false);
  });

  it('stays off without a reason to show it', () => {
    expect(nextFileLost({ screen: 'form', reload: false, lost: false })).toBe(false);
  });
});
