import { jest } from '@jest/globals';
import type * as Real from '@/typed/koNoImpl';
export const x = jest.fn<typeof Real.x>();
