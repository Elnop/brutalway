import { jest as j } from '@jest/globals';
import type * as Real from '@/typed/koAlias';
const impl = () => 1;
export const x = j.fn<typeof Real.x>(impl);
