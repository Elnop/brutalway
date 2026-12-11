import { jest } from '@jest/globals';
import type * as Real from '@/typed/okJest';
const impl = () => 1;
export const x = jest.fn<typeof Real.x>(impl);
