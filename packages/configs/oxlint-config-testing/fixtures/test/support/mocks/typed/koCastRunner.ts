import { jest } from '@jest/globals';
import type * as Real from '@/typed/koCastRunner';
const impl = () => 1;
export const api = { next: (jest as any).fn<typeof Real.api.next>(impl) } satisfies typeof Real.api;
