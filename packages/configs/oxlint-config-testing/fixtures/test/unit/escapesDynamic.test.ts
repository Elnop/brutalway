const name = 'vitest';
const dyn = await import(name);
dyn.vi.mock('@/a/b');
export { dyn };
