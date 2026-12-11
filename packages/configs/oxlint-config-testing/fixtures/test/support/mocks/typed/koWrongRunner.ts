import { vi } from '@jest/globals';
import type * as Real from '@/typed/koWrongRunner';
const impl = () => 1;
export const x = vi.fn<typeof Real.x>(impl);
