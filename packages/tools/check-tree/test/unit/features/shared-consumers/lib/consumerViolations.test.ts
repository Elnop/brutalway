import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { consumerViolations } from '#src/features/shared-consumers/lib/consumerViolations.ts';
import type { Violation } from '#src/shared/violations/ViolationTypes.ts';

function messagesOf(violations: readonly Violation[]): string[] {
  return violations.map(({ message }) => message);
}

function movedInto(f: string, s: string): string {
  return `${f} is only used by ${s}: move it into ${s}, its test following it under test/unit`;
}

function graph(edges: Record<string, string[]>) {
  const sources = new Set([...Object.keys(edges), ...Object.values(edges).flat()]);
  return [...sources].map((source) => ({ source, imports: edges[source] ?? [] }));
}

describe('consumerViolations', () => {
  it('a file of a shared feature in src/shared/ used by two features passes', () => {
    const modules = graph({
      'src/features/a/A.tsx': ['src/shared/dates/formatDate.ts'],
      'src/features/b/B.tsx': ['src/shared/dates/formatDate.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), []);
  });

  it('a file used by a single feature or a single shared feature is reported', () => {
    const modules = graph({
      'src/features/a/A.tsx': ['src/shared/dates/formatDate.ts'],
      'src/features/a/lib/b.ts': ['src/shared/dates/formatDate.ts'],
      'src/shared/todos/todosStore.ts': ['src/shared/ids/id.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/shared/dates/formatDate.ts', 'src/features/a'),
      movedInto('src/shared/ids/id.ts', 'src/shared/todos'),
    ]);
  });

  it('a whole shared feature used by a single feature is reported', () => {
    const modules = graph({
      'src/features/list/List.tsx': ['src/shared/todos/todosStore.ts'],
      'src/shared/todos/todosStore.ts': ['src/shared/todos/TodosTypes.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/shared/todos/todosStore.ts', 'src/features/list'),
      movedInto('src/shared/todos/TodosTypes.ts', 'src/features/list'),
    ]);
  });

  it('consumers pass through the files of one shared feature, not into another one', () => {
    const modules = graph({
      'src/features/a/A.tsx': ['src/shared/dates/formatDate.ts', 'src/shared/slugs/slugify.ts'],
      'src/features/b/B.tsx': ['src/shared/dates/formatDate.ts', 'src/shared/slugs/slugify.ts'],
      'src/shared/dates/formatDate.ts': ['src/shared/dates/pad.ts'],
      'src/shared/slugs/slugify.ts': ['src/shared/text/lower.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/shared/text/lower.ts', 'src/shared/slugs'),
    ]);
  });

  it('a sub-feature counts as the feature it sits in for src/shared/', () => {
    const modules = graph({
      'src/features/a/features/x/X.tsx': ['src/shared/dates/formatDate.ts'],
      'src/features/a/features/y/Y.tsx': ['src/shared/dates/formatDate.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/shared/dates/formatDate.ts', 'src/features/a'),
    ]);
  });

  it('a shared feature in shared/ of a feature used by a single sub-feature is reported', () => {
    const modules = graph({
      'src/features/a/features/x/X.tsx': ['src/features/a/shared/f/use.ts'],
      'src/features/a/features/x/features/deep/Deep.tsx': ['src/features/a/shared/title/Title.tsx'],
      'src/features/a/features/y/Y.tsx': ['src/features/a/shared/title/Title.tsx'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/features/a/shared/f/use.ts', 'src/features/a/features/x'),
    ]);
  });

  it('a shared feature of a feature used only by the files of that feature is reported', () => {
    const modules = graph({
      'src/features/a/A.tsx': ['src/features/a/shared/d/f.ts'],
      'src/features/a/lib/b.ts': ['src/features/a/shared/d/f.ts'],
    });
    const [message] = messagesOf(consumerViolations('src', modules));
    assert.match(
      message,
      /^src\/features\/a\/shared\/d\/f\.ts is only used by src\/features\/a outside/u,
    );
    assert.match(message, /its sub-features: move it out of shared\/ into the kind folders of /u);
    assert.match(message, /src\/features\/a, its test following it under test\/unit$/u);
  });

  it('a shared feature nested in a shared feature counts the sub-features of its parent', () => {
    const modules = graph({
      'src/shared/p/features/steps/steps.ts': ['src/shared/p/shared/lock/lock.ts'],
      'src/shared/p/features/budget/budget.ts': ['src/shared/p/shared/lock/lock.ts'],
      'src/shared/p/features/budget/total.ts': ['src/shared/p/shared/m/m.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/shared/p/shared/m/m.ts', 'src/shared/p/features/budget'),
    ]);
  });

  it('a file of src/shared/ used only by app/ or by the entry points of src/ passes', () => {
    const modules = graph({
      'src/main.tsx': ['src/shared/env/readEnv.ts'],
      'src/app/App.tsx': ['src/shared/theme/theme.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), []);
  });

  it('a file at the root of a shared/ is left to the folder checks', () => {
    const modules = graph({ 'src/features/a/A.tsx': ['src/shared/format.ts'] });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), []);
  });

  it('a nested checked folder gives paths from its parent, like the folder checks', () => {
    const modules = graph({
      'packages/ws/src/features/a/A.tsx': ['packages/ws/src/shared/text/format.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('./packages/ws/src/', modules)), [
      movedInto('src/shared/text/format.ts', 'src/features/a'),
    ]);
  });

  it('a platform variant gets the consumers of its base', () => {
    const modules = graph({
      'src/features/a/A.tsx': ['src/shared/theme/lib/alert.ts'],
      'src/features/b/B.tsx': ['src/shared/theme/lib/alert.ts'],
      'src/shared/theme/lib/alert.web.ts': ['src/shared/theme/alertStore.ts'],
      'src/features/shell/Shell.tsx': ['src/shared/theme/AlertHost.tsx'],
      'src/shared/theme/AlertHost.tsx': ['src/shared/theme/alertStore.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/shared/theme/AlertHost.tsx', 'src/features/shell'),
    ]);
  });

  it('a variant of a platform outside the list keeps its own consumers', () => {
    const modules = graph({
      'src/features/a/A.tsx': ['src/shared/theme/lib/alert.ts'],
      'src/features/b/B.tsx': ['src/shared/theme/lib/alert.ts'],
      'src/shared/theme/lib/alert.tv.ts': ['src/shared/theme/alertStore.ts'],
      'src/features/shell/Shell.tsx': ['src/shared/theme/alertStore.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules, ['web'])), [
      movedInto('src/shared/theme/alertStore.ts', 'src/features/shell'),
    ]);
  });
});
