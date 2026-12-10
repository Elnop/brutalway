import test from 'node:test';
function helper(mm) { mm.module('@/a/b'); }
test('x', (t) => { helper(t.mock); });
export { helper };
test('a', ({ mock }) => { mock.module('@/a/b'); });
test('b', (t) => { const { mock } = t; mock.module('@/a/b'); });
test('c', (t) => { const { mock: tm } = t; tm.module('@/a/b'); });
test('d', ({ mock: m2 }) => { m2.module('@/a/b'); });
test('e', ({ mock: { module } }) => { module('@/a/b'); });
test('f', ({ ...rest }) => { rest.mock.module('@/a/b'); });
test('g', (t) => { const u = t; const { mock } = u; mock.module('@/a/b'); });
test('ok', ({ mock }) => { mock.fn(); });
