import { vi } from 'vitest';
import type * as Real from '@/typed/okNoImplementationVitest';
export const x = vi.fn<typeof Real.x>();
