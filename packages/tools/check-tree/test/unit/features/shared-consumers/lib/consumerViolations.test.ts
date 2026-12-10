import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { consumerViolations } from '#src/features/shared-consumers/lib/consumerViolations.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

function messagesOf(violations: readonly Violation[]): string[] {
  return violations.map(({ message }) => message);
}

function movedInto(f: string, s: string): string {
  const tail = 'its test following it under test/unit or test/integration';
  return `${f} is only used by ${s}: move it into ${s}, ${tail}`;
}

function domainOnly(f: string, d: string): string {
  const target = `${d}/shared/features/`;
  const tail = 'its test following it under test/unit or test/integration';
  return `${f} is only used by the domain ${d}: move it into ${target}, ${tail}`;
}

function graph(edges: Record<string, string[]>) {
  const sources = new Set([...Object.keys(edges), ...Object.values(edges).flat()]);
  return [...sources].map((source) => ({
    source,
    imports: edges[source] ?? [],
    runtimeImports: edges[source] ?? [],
  }));
}

describe('consumerViolations', () => {
  it('a file of a shared feature in src/shared/features/ used by two features passes', () => {
    const modules = graph({
      'src/features/a/A.tsx': ['src/shared/features/dates/formatDate.ts'],
      'src/features/b/B.tsx': ['src/shared/features/dates/formatDate.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), []);
  });

  it('a file used by a single feature or a single shared feature is reported', () => {
    const modules = graph({
      'src/features/a/A.tsx': ['src/shared/features/dates/formatDate.ts'],
      'src/features/a/lib/b.ts': ['src/shared/features/dates/formatDate.ts'],
      'src/shared/features/todos/todosStore.ts': ['src/shared/features/ids/id.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/shared/features/dates/formatDate.ts', 'src/features/a'),
      movedInto('src/shared/features/ids/id.ts', 'src/shared/features/todos'),
    ]);
  });

  it('a whole shared feature used by a single feature is reported', () => {
    const modules = graph({
      'src/features/list/List.tsx': ['src/shared/features/todos/todosStore.ts'],
      'src/shared/features/todos/todosStore.ts': ['src/shared/features/todos/TodosTypes.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/shared/features/todos/todosStore.ts', 'src/features/list'),
      movedInto('src/shared/features/todos/TodosTypes.ts', 'src/features/list'),
    ]);
  });

  it('consumers pass through the files of one shared feature, not into another one', () => {
    const modules = graph({
      'src/features/a/A.tsx': [
        'src/shared/features/dates/formatDate.ts',
        'src/shared/features/slugs/slugify.ts',
      ],
      'src/features/b/B.tsx': [
        'src/shared/features/dates/formatDate.ts',
        'src/shared/features/slugs/slugify.ts',
      ],
      'src/shared/features/dates/formatDate.ts': ['src/shared/features/dates/pad.ts'],
      'src/shared/features/slugs/slugify.ts': ['src/shared/features/text/lower.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/shared/features/text/lower.ts', 'src/shared/features/slugs'),
    ]);
  });

  it('a sub-feature counts as the feature it sits in for src/shared/features/', () => {
    const modules = graph({
      'src/features/a/features/x/X.tsx': ['src/shared/features/dates/formatDate.ts'],
      'src/features/a/features/y/Y.tsx': ['src/shared/features/dates/formatDate.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/shared/features/dates/formatDate.ts', 'src/features/a'),
    ]);
  });

  it('a shared feature in shared/ of a feature used by a single sub-feature is reported', () => {
    const modules = graph({
      'src/features/a/features/x/X.tsx': ['src/features/a/shared/features/f/use.ts'],
      'src/features/a/features/x/features/deep/Deep.tsx': [
        'src/features/a/shared/features/title/Title.tsx',
      ],
      'src/features/a/features/y/Y.tsx': ['src/features/a/shared/features/title/Title.tsx'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/features/a/shared/features/f/use.ts', 'src/features/a/features/x'),
    ]);
  });

  it('a shared feature of a feature used only by the files of that feature is reported', () => {
    const modules = graph({
      'src/features/a/A.tsx': ['src/features/a/shared/features/d/f.ts'],
      'src/features/a/lib/b.ts': ['src/features/a/shared/features/d/f.ts'],
    });
    const [message] = messagesOf(consumerViolations('src', modules));
    assert.match(
      message,
      /^src\/features\/a\/shared\/features\/d\/f\.ts is only used by src\/features\/a outside/u,
    );
    assert.match(message, /its sub-features: move it out of shared\/ into the kind folders of /u);
    assert.match(
      message,
      /src\/features\/a, its test following it under test\/unit or test\/integration$/u,
    );
  });

  it('a shared feature nested in a shared feature counts the sub-features of its parent', () => {
    const modules = graph({
      'src/shared/features/p/features/steps/steps.ts': [
        'src/shared/features/p/shared/features/lock/lock.ts',
      ],
      'src/shared/features/p/features/budget/budget.ts': [
        'src/shared/features/p/shared/features/lock/lock.ts',
      ],
      'src/shared/features/p/features/budget/total.ts': [
        'src/shared/features/p/shared/features/m/m.ts',
      ],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto(
        'src/shared/features/p/shared/features/m/m.ts',
        'src/shared/features/p/features/budget',
      ),
    ]);
  });

  it('a file of src/shared/ used only by app/ or by an entry point passes', () => {
    const modules = graph({
      'src/main.tsx': ['src/shared/features/env/readEnv.ts'],
      'src/app/App.tsx': ['src/shared/features/theme/theme.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), []);
  });

  it('a file at the root of a shared/ is left to the folder checks', () => {
    const modules = graph({ 'src/features/a/A.tsx': ['src/shared/features/format.ts'] });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), []);
  });

  it('a nested checked folder gives paths from its parent, like the folder checks', () => {
    const modules = graph({
      'packages/ws/src/features/a/A.tsx': ['packages/ws/src/shared/features/text/format.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('./packages/ws/src/', modules)), [
      movedInto('src/shared/features/text/format.ts', 'src/features/a'),
    ]);
  });

  it('a platform variant gets the consumers of its base', () => {
    const modules = graph({
      'src/features/a/A.tsx': ['src/shared/features/theme/lib/alert.ts'],
      'src/features/b/B.tsx': ['src/shared/features/theme/lib/alert.ts'],
      'src/shared/features/theme/lib/alert.web.ts': ['src/shared/features/theme/alertStore.ts'],
      'src/features/shell/Shell.tsx': ['src/shared/features/theme/AlertHost.tsx'],
      'src/shared/features/theme/AlertHost.tsx': ['src/shared/features/theme/alertStore.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/shared/features/theme/AlertHost.tsx', 'src/features/shell'),
    ]);
  });

  it('a variant of a platform outside the list keeps its own consumers', () => {
    const modules = graph({
      'src/features/a/A.tsx': ['src/shared/features/theme/lib/alert.ts'],
      'src/features/b/B.tsx': ['src/shared/features/theme/lib/alert.ts'],
      'src/shared/features/theme/lib/alert.tv.ts': ['src/shared/features/theme/alertStore.ts'],
      'src/features/shell/Shell.tsx': ['src/shared/features/theme/alertStore.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules, ['web'])), [
      movedInto('src/shared/features/theme/alertStore.ts', 'src/features/shell'),
    ]);
  });

  it('a root shared feature used by two members of one domain is reported for the domain', () => {
    const modules = graph({
      'src/domains/todos/features/list/List.tsx': ['src/shared/features/dates/formatDate.ts'],
      'src/domains/todos/features/stats/Stats.tsx': ['src/shared/features/dates/formatDate.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      domainOnly('src/shared/features/dates/formatDate.ts', 'src/domains/todos'),
    ]);
  });

  it('a root shared feature used by a member of two domains passes', () => {
    const modules = graph({
      'src/domains/todos/features/list/List.tsx': ['src/shared/features/dates/formatDate.ts'],
      'src/domains/notes/features/pad/Pad.tsx': ['src/shared/features/dates/formatDate.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), []);
  });

  it('a domain shared feature used by two members passes', () => {
    const modules = graph({
      'src/domains/todos/features/list/List.tsx': ['src/domains/todos/shared/features/todos/x.ts'],
      'src/domains/todos/features/stats/Stats.tsx': [
        'src/domains/todos/shared/features/todos/x.ts',
      ],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), []);
  });

  it('a domain shared feature used by a single member is reported with slotOnly', () => {
    const modules = graph({
      'src/domains/todos/features/list/List.tsx': ['src/domains/todos/shared/features/todos/x.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/domains/todos/shared/features/todos/x.ts', 'src/domains/todos/features/list'),
    ]);
  });

  it('a nested domain counts as one slot for the shared feature of its parent', () => {
    const inNested = graph({
      'src/domains/p/domains/n/features/a/A.tsx': ['src/domains/p/shared/features/s/s.ts'],
      'src/domains/p/domains/n/features/b/B.tsx': ['src/domains/p/shared/features/s/s.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', inNested)), [
      domainOnly('src/domains/p/shared/features/s/s.ts', 'src/domains/p/domains/n'),
    ]);
    const acrossParent = graph({
      'src/domains/p/features/m/M.tsx': ['src/domains/p/shared/features/s/s.ts'],
      'src/domains/p/domains/n/features/a/A.tsx': ['src/domains/p/shared/features/s/s.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', acrossParent)), []);
  });

  it('a shared feature of a member of a domain follows the rules of a feature', () => {
    const modules = graph({
      'src/domains/d/features/m/features/sub/Sub.tsx': [
        'src/domains/d/features/m/shared/features/t/x.ts',
      ],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto(
        'src/domains/d/features/m/shared/features/t/x.ts',
        'src/domains/d/features/m/features/sub',
      ),
    ]);
  });

  it('a member of src/shared/domains/ is a shared feature', () => {
    const single = graph({
      'src/features/a/A.tsx': ['src/shared/domains/images/features/crop/crop.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', single)), [
      movedInto('src/shared/domains/images/features/crop/crop.ts', 'src/features/a'),
    ]);
    const two = graph({
      'src/features/a/A.tsx': ['src/shared/domains/images/features/crop/crop.ts'],
      'src/features/b/B.tsx': ['src/shared/domains/images/features/crop/crop.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', two)), []);
  });

  it('a shared feature of a shared domain used by a single member is reported', () => {
    const modules = graph({
      'src/shared/domains/images/features/crop/Crop.tsx': [
        'src/shared/domains/images/shared/features/resize/resize.ts',
      ],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto(
        'src/shared/domains/images/shared/features/resize/resize.ts',
        'src/shared/domains/images/features/crop',
      ),
    ]);
  });

  it('a domain named shared holds members, not shared features of src/domains', () => {
    const modules = graph({
      'src/features/a/A.tsx': ['src/domains/shared/features/m/m.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), []);
  });

  it('a variant of a member of a domain gets the consumers of its base', () => {
    const modules = graph({
      'src/domains/d/features/a/A.tsx': ['src/domains/d/shared/features/t/Title.tsx'],
      'src/domains/d/features/b/B.tsx': ['src/domains/d/shared/features/t/Title.tsx'],
      'src/domains/d/shared/features/t/Title.native.tsx': ['src/domains/d/shared/features/t/s.ts'],
      'src/domains/d/shared/features/t/Title.tsx': ['src/domains/d/shared/features/t/s.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules, ['native'])), []);
  });

  it('a file with no importer, such as one only tests import, is not reported', () => {
    const modules = graph({
      'src/domains/d/shared/features/t/t.ts': [],
      'src/shared/features/u/u.ts': [],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), []);
  });

  it('a file of the root used only by app/ or by a domain-free entry point passes', () => {
    const modules = graph({
      'src/main.tsx': ['src/shared/features/env/readEnv.ts'],
      'src/app/App.tsx': ['src/shared/features/theme/theme.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), []);
  });

  it('a folder not named src, relative or absolute, is checked like src', () => {
    const lib = graph({ 'lib/features/a/A.tsx': ['lib/shared/features/dates/d.ts'] });
    assert.deepEqual(messagesOf(consumerViolations('lib', lib)), [
      movedInto('lib/shared/features/dates/d.ts', 'lib/features/a'),
    ]);
    const root = '/abs/src';
    const absolute = graph({ [`${root}/features/a/A.tsx`]: [`${root}/shared/features/d/d.ts`] });
    assert.deepEqual(messagesOf(consumerViolations(root, absolute)), [
      movedInto('src/shared/features/d/d.ts', 'src/features/a'),
    ]);
  });

  it('a file imported only by a test has no consumer', () => {
    const modules = graph({ 'test/unit/dates.test.ts': ['src/shared/features/dates/d.ts'] });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), []);
  });

  it('a test importing a file does not add a consumer to it', () => {
    const modules = graph({
      'src/features/a/A.tsx': ['src/shared/features/dates/d.ts'],
      'test/unit/dates.test.ts': ['src/shared/features/dates/d.ts'],
    });
    assert.deepEqual(messagesOf(consumerViolations('src', modules)), [
      movedInto('src/shared/features/dates/d.ts', 'src/features/a'),
    ]);
  });
});
