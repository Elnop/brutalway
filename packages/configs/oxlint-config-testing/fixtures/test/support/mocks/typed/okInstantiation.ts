import type * as Real from '@/typed/okInstantiation';
export function x() {
  return 1;
}
x satisfies typeof Real.x<string>;
