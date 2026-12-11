import { jest } from '@jest/globals';
import type * as Real from '@/typed/koTwoTypeArgs';
const impl = () => 1;
export const api = { next: jest.fn<typeof Real.api.next>(impl), later: jest.fn<typeof Real.api.later, 0>(impl) } satisfies typeof Real.api;
