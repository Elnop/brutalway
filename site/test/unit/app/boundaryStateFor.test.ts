import { describe, expect, it } from 'vitest';
import { boundaryStateFor } from '@/app/boundaryStateFor.ts';

describe('boundaryStateFor', () => {
  it('keeps a failure while the reset key is unchanged', () => {
    expect(boundaryStateFor({ failed: true, resetKey: '#/graph' }, '#/graph')).toStrictEqual({
      failed: true,
      resetKey: '#/graph',
    });
  });

  it('clears a failure when the reset key changes', () => {
    expect(boundaryStateFor({ failed: true, resetKey: '#/graph' }, '#/graph?repo=x')).toStrictEqual(
      {
        failed: false,
        resetKey: '#/graph?repo=x',
      },
    );
  });

  it('only tracks the key when nothing failed', () => {
    expect(boundaryStateFor({ failed: false, resetKey: 'a' }, 'b')).toStrictEqual({
      failed: false,
      resetKey: 'b',
    });
  });
});
