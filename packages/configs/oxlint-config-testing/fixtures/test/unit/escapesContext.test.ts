import test from 'node:test';
function helper(mm) { mm.module('@/a/b'); }
test('x', (t) => { helper(t.mock); });
export { helper };
