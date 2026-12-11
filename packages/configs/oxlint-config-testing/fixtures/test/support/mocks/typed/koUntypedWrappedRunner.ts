import { jest } from '@jest/globals';
import type * as Real from '@/typed/koUntypedWrappedRunner';
export const api = { next: jest!.fn() } satisfies typeof Real.api;
