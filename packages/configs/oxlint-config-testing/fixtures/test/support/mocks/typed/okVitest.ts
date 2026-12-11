import { vi } from 'vitest';
import type * as Real from '@/typed/okVitest';
const impl = () => 1;
export const x = vi.fn<typeof Real.x>(impl);
