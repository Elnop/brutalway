import { jest } from '@jest/globals';
import type * as Real from '@/typed/koMemberUntyped';
const impl = () => 1;
export const api = { next: jest.fn() } satisfies typeof Real.api;
