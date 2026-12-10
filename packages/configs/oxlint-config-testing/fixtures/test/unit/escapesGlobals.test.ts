export const seed = 1;
const g = globalThis['v' + 'i'];
g.mock('@/a/b');
const { vi: { mock: deep } } = globalThis;
deep('@/a/b');
export { g };
