import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { groupViolations } from '#src/features/shared-consumers/lib/groupViolations.ts';
import type { Violation } from '#src/shared/violations/ViolationTypes.ts';

function messagesOf(violations: readonly Violation[]): string[] {
  return violations.map(({ message }) => message);
}

function graph(edges: Record<string, string[]>) {
  const sources = new Set([...Object.keys(edges), ...Object.values(edges).flat()]);
  return [...sources].map((source) => ({ source, imports: edges[source] ?? [] }));
}

describe('groupViolations', () => {
  it('a shared feature whose files are linked by their imports passes', () => {
    const modules = graph({
      'src/shared/todos/todosStore.ts': ['src/shared/todos/TodosTypes.ts'],
      'src/shared/todos/todosSelectors.ts': ['src/shared/todos/TodosTypes.ts'],
      'src/shared/todos/hooks/useTodos.ts': ['src/shared/todos/todosStore.ts'],
      'src/shared/errors/errorMessage.ts': [],
    });
    assert.deepEqual(messagesOf(groupViolations('src', modules)), []);
  });

  it('a shared feature holding files that never import each other is reported by group', () => {
    const modules = graph({
      'src/features/a/A.ts': ['src/shared/u/a.ts', 'src/shared/u/b.ts', 'src/shared/u/c.ts'],
      'src/shared/l/n.ts': [],
      'src/shared/l/T.ts': [],
      'src/shared/l/lib/k.ts': ['src/shared/l/T.ts'],
    });
    assert.deepEqual(messagesOf(groupViolations('src', modules)), [
      'src/shared/l has 2 groups sharing no import (lib/k.ts, T.ts) (n.ts): split it',
      'src/shared/u has 3 groups sharing no import (a.ts) (b.ts) (c.ts): split it',
    ]);
  });

  it('a shared feature nested in a feature or a shared feature is checked on its own', () => {
    const modules = graph({
      'src/features/a/shared/t/I.ts': [],
      'src/features/a/shared/t/E.ts': [],
      'src/shared/plan/plan.ts': ['src/shared/plan/features/steps/steps.ts'],
      'src/shared/plan/features/steps/steps.ts': ['src/shared/plan/shared/lock/lock.ts'],
      'src/shared/plan/shared/lock/lock.ts': [],
    });
    assert.deepEqual(messagesOf(groupViolations('src', modules)), [
      'src/features/a/shared/t has 2 groups sharing no import (E.ts) (I.ts): split it',
    ]);
  });
  it('a platform variant is in the group of its base, or of its siblings', () => {
    const modules = graph({
      'src/shared/screen-title/useScreenTitle.ts': [],
      'src/shared/screen-title/useScreenTitle.web.ts': [],
      'src/shared/device/deviceIdentity.native.ts': [],
      'src/shared/device/deviceIdentity.web.ts': [],
      'src/shared/al/a.ts': [],
      'src/shared/al/a.tv.ts': [],
    });
    assert.deepEqual(messagesOf(groupViolations('src', modules)), [
      'src/shared/al has 2 groups sharing no import (a.ts) (a.tv.ts): split it',
    ]);
    assert.deepEqual(messagesOf(groupViolations('src', modules, ['tv', 'web', 'native'])), []);
  });
});
