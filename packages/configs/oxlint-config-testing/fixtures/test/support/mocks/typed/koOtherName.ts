import { jest } from '@jest/globals';
import type * as Real from '@/typed/koOtherName';
const impl = () => 1;
export const x = jest.fn<typeof Real.y>(impl);
