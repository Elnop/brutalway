import type * as Real from '@/typed/koCast';
const impl = () => 1;
export const x = impl as typeof Real.x;
