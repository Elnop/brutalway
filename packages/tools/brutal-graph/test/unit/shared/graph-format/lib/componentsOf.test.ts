import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { componentsOf } from '#src/shared/graph-format/lib/componentsOf.ts';

describe('componentsOf', () => {
  it('gives one component id to the members of a loop', () => {
    const component = componentsOf(3, [
      { from: 0, to: 1 },
      { from: 1, to: 0 },
      { from: 1, to: 2 },
    ]);
    assert.equal(component[0], component[1]);
    assert.notEqual(component[1], component[2]);
  });

  it('gives each file of a chain its own component', () => {
    const component = componentsOf(3, [
      { from: 0, to: 1 },
      { from: 1, to: 2 },
    ]);
    assert.equal(new Set(component).size, 3);
  });
});
