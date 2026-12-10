import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { groupViolations } from '#src/features/shared-consumers/lib/groupViolations.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

function messagesOf(violations: readonly Violation[]): string[] {
  return violations.map(({ message }) => message);
}

function graph(edges: Record<string, string[]>) {
  const sources = new Set([...Object.keys(edges), ...Object.values(edges).flat()]);
  return [...sources].map((source) => ({
    source,
    imports: edges[source] ?? [],
    runtimeImports: edges[source] ?? [],
  }));
}

describe('groupViolations', () => {
  it('a shared feature whose files are linked by their imports passes', () => {
    const modules = graph({
      'src/shared/features/todos/todosStore.ts': ['src/shared/features/todos/TodosTypes.ts'],
      'src/shared/features/todos/todosSelectors.ts': ['src/shared/features/todos/TodosTypes.ts'],
      'src/shared/features/todos/hooks/useTodos.ts': ['src/shared/features/todos/todosStore.ts'],
      'src/shared/features/errors/errorMessage.ts': [],
    });
    assert.deepEqual(messagesOf(groupViolations('src', modules)), []);
  });

  it('a shared feature holding files that never import each other is reported by group', () => {
    const modules = graph({
      'src/features/a/A.ts': [
        'src/shared/features/u/a.ts',
        'src/shared/features/u/b.ts',
        'src/shared/features/u/c.ts',
      ],
      'src/shared/features/l/n.ts': [],
      'src/shared/features/l/T.ts': [],
      'src/shared/features/l/lib/k.ts': ['src/shared/features/l/T.ts'],
    });
    const [links, utils] = messagesOf(groupViolations('src', modules));
    assert.match(
      links,
      /^src\/shared\/features\/l holds 2 groups of files that never import each other/u,
    );
    assert.match(
      links,
      /\(lib\/k\.ts, T\.ts\) \(n\.ts\): split it into one shared feature per group$/u,
    );
    assert.match(
      utils,
      /^src\/shared\/features\/u holds 3 groups of files that never import each other/u,
    );
    assert.match(
      utils,
      /\(a\.ts\) \(b\.ts\) \(c\.ts\): split it into one shared feature per group$/u,
    );
  });

  it('a shared feature nested in a feature or a shared feature is checked on its own', () => {
    const modules = graph({
      'src/features/a/shared/features/t/I.ts': [],
      'src/features/a/shared/features/t/E.ts': [],
      'src/shared/features/plan/plan.ts': ['src/shared/features/plan/features/steps/steps.ts'],
      'src/shared/features/plan/features/steps/steps.ts': [
        'src/shared/features/plan/shared/features/lock/lock.ts',
      ],
      'src/shared/features/plan/shared/features/lock/lock.ts': [],
    });
    const [title] = messagesOf(groupViolations('src', modules));
    assert.match(
      title,
      /^src\/features\/a\/shared\/features\/t holds 2 groups of files that never import/u,
    );
    assert.match(
      title,
      /each other \(E\.ts\) \(I\.ts\): split it into one shared feature per group$/u,
    );
  });
  it('a platform variant is in the group of its base, or of its siblings', () => {
    const modules = graph({
      'src/shared/features/screen-title/useScreenTitle.ts': [],
      'src/shared/features/screen-title/useScreenTitle.web.ts': [],
      'src/shared/features/device/deviceIdentity.native.ts': [],
      'src/shared/features/device/deviceIdentity.web.ts': [],
      'src/shared/features/al/a.ts': [],
      'src/shared/features/al/a.tv.ts': [],
    });
    const [alert] = messagesOf(groupViolations('src', modules));
    assert.match(
      alert,
      /^src\/shared\/features\/al holds 2 groups of files that never import each other/u,
    );
    assert.match(alert, /\(a\.ts\) \(a\.tv\.ts\): split it into one shared feature per group$/u);
    assert.deepEqual(messagesOf(groupViolations('src', modules, ['tv', 'web', 'native'])), []);
  });

  it('a shared feature of a domain whose files form two groups is reported at its path', () => {
    const modules = graph({
      'src/domains/d/shared/features/t/a.ts': [],
      'src/domains/d/shared/features/t/b.ts': [],
    });
    const [message] = messagesOf(groupViolations('src', modules));
    assert.match(message, /^src\/domains\/d\/shared\/features\/t holds 2 groups of files/u);
  });

  it('a member of a shared domain is checked like a shared feature', () => {
    const modules = graph({
      'src/shared/domains/images/features/crop/a.ts': [],
      'src/shared/domains/images/features/crop/b.ts': [],
      'src/shared/domains/images/features/resize/c.ts': [],
    });
    const [message, ...others] = messagesOf(groupViolations('src', modules));
    assert.match(message, /^src\/shared\/domains\/images\/features\/crop holds 2 groups of files/u);
    assert.deepEqual(others, []);
  });

  it('a folder not named src is checked like src', () => {
    const modules = graph({
      'lib/shared/features/t/a.ts': [],
      'lib/shared/features/t/b.ts': [],
    });
    const [message] = messagesOf(groupViolations('lib', modules));
    assert.match(message, /^lib\/shared\/features\/t holds 2 groups of files/u);
    const absolute = graph({
      '/abs/lib/shared/features/t/a.ts': [],
      '/abs/lib/shared/features/t/b.ts': [],
    });
    assert.equal(messagesOf(groupViolations('/abs/lib', absolute)).length, 1);
  });
});
