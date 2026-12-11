import { vi } from 'vitest';
import type * as Real from 'expo-typed';
const impl = () => 1;
export default vi.fn<typeof Real.default>(impl);
