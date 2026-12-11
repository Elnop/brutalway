import type * as Source from '@/typed/koLocalName';
export function x() {
  return 1;
}
x satisfies typeof Source.x;
export const y = 1 satisfies typeof Source.z;
