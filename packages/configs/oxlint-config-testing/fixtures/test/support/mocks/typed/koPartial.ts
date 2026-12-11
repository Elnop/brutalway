import { jest } from '@jest/globals';
import type * as Real from '@/typed/koPartial';
const impl = () => 1;
export const x = jest.fn<Partial<typeof Real.x>>(impl);
