import { jest } from '@jest/globals';
import type * as Real from '@/typed/okNoImplementation';
export const x = jest.fn<typeof Real.x>();
