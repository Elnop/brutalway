import { jest } from '@jest/globals';
import type * as Real from '@/typed/okDefault';
const impl = () => 1;
export default jest.fn<typeof Real.default>(impl);
