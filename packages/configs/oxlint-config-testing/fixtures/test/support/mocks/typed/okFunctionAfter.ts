import type * as Real from '@/typed/okFunctionAfter';
export function x() {
  return 1;
}
x satisfies typeof Real.x;
