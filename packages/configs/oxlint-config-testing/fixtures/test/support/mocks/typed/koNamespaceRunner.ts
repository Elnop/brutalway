import * as g from '@jest/globals';
import type * as Real from '@/typed/koNamespaceRunner';
export const api = { next: g.jest.fn() } satisfies typeof Real.api;
