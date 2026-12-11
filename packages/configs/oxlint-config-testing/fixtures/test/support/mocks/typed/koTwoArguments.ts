import { jest } from '@jest/globals';
import type * as Real from '@/typed/koTwoArguments';
export const x = jest.fn<typeof Real.x>(() => 1, 2);
