import { vi } from 'vitest';
const { vi: v2 } = await import('vitest');
v2.mock('@/a/b');
require('vitest').vi.mock('@/a/b');
Reflect.apply(vi.mock, vi, ['@/a/b']);
vi?.mock('@/a/b');
vi.mock?.('@/a/b');
let x; x = vi; x.mock('@/a/b');
const v3 = await import('vitest'); v3.vi.mock('@/a/b');
function early() { late.mock('@/a/b'); }
const late = vi;
function use(o) { o.mock('@/a/b'); }
use(vi);
[vi][0].mock('@/a/b');
({ k: vi }).k.mock('@/a/b');
const box = { vi }; box.vi.mock('@/a/b');
import { mock } from 'node:test';
const nm = 'module'; mock[nm]('@/a/b');
const vm = 'mock'; vi[vm]('@/a/b');
v2.importActual('@/a/b');
export const lift = (o2: unknown) => o2;
export { early, x, v3, box };
