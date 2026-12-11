import { jest } from '@jest/globals';
import type * as Real from '@/typed/okObject';
const impl = () => 1;
export const api = { next: jest.fn<typeof Real.api.next>(impl) } satisfies typeof Real.api;
