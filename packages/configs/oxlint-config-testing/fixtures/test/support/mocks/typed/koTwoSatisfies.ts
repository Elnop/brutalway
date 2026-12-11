import type * as Real from '@/typed/koTwoSatisfies';
export function x() {
  return 1;
}
x satisfies typeof Real.x;
x satisfies Partial<typeof Real.x>;
