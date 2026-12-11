import type * as Real from '@/typed/koSatisfiesPartial';
export function x() {
  return 1;
}
x satisfies Partial<typeof Real.x>;
