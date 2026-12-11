import { vi } from 'vitest';
vi.mock('@/a/b', () => ({ run: vi.fn() }));
