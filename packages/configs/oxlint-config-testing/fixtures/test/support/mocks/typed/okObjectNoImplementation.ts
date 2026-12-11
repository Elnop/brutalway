import { jest } from '@jest/globals';
import type * as Real from '@/typed/okObjectNoImplementation';
export const api = { next: jest.fn<typeof Real.api.next>() } satisfies typeof Real.api;
