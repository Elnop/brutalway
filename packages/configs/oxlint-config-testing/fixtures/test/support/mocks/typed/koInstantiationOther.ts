import type * as Real from '@/typed/koInstantiationOther';
export function x() {
  return 1;
}
x satisfies typeof Real.y<string>;
