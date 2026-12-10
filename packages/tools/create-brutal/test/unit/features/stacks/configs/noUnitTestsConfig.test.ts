import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { stacks } from '#src/features/stacks/configs/stacksConfig.ts';
import type { Answers, ChangeCondition, Stack } from '#src/shared/features/stack/StackTypes.ts';

const TEMPLATE_DEPS = '"deps": "depcruise --output-type err-long src test"';

function appliesTo(when: ChangeCondition, answers: Answers): boolean {
  return Object.entries(when).every(([id, expected]) => answers[id] === expected);
}

function replaceOnce(text: string, search: string, replacement: string): string {
  assert.equal(text.split(search).length - 1, 1, `"${search}" must be found once in ${text}`);
  return text.replace(search, () => replacement);
}

function depsScript(stack: Stack, answers: Answers): string {
  return stack.changes
    .filter((change) => appliesTo(change.when, answers))
    .flatMap((change) => change.edits ?? [])
    .flatMap((edit) =>
      edit.file === 'package.json' && 'replace' in edit && edit.replace.includes('err-long src')
        ? [edit]
        : [],
    )
    .reduce((text, edit) => replaceOnce(text, edit.replace, edit.with), TEMPLATE_DEPS);
}

function stackNamed(id: string): Stack {
  const found = stacks.find((stack) => stack.id === id);
  assert.ok(found);
  return found;
}

describe('the deps script of a frontend stack', () => {
  for (const id of ['vite', 'next']) {
    const stack = stackNamed(id);

    it(`${id} keeps test when unit tests are on`, () => {
      assert.match(
        depsScript(stack, { 'unit-tests': true, e2e: false, ui: 'none' }),
        /src test"$/u,
      );
      assert.match(
        depsScript(stack, { 'unit-tests': true, e2e: false, ui: 'shadcn' }),
        /src test third-party"$/u,
      );
    });

    it(`${id} keeps test when only e2e tests are on`, () => {
      assert.match(
        depsScript(stack, { 'unit-tests': false, e2e: true, ui: 'none' }),
        /src test"$/u,
      );
      assert.match(
        depsScript(stack, { 'unit-tests': false, e2e: true, ui: 'shadcn' }),
        /src test third-party"$/u,
      );
    });

    it(`${id} drops test when unit and e2e tests are off`, () => {
      assert.match(depsScript(stack, { 'unit-tests': false, e2e: false, ui: 'none' }), /src"$/u);
      assert.match(
        depsScript(stack, { 'unit-tests': false, e2e: false, ui: 'shadcn' }),
        /src third-party"$/u,
      );
    });
  }
});

describe('the deps script of a stack without e2e tests', () => {
  for (const id of ['fastify', 'package', 'react-native']) {
    const stack = stackNamed(id);

    it(`${id} keeps test when unit tests are on`, () => {
      assert.match(depsScript(stack, { 'unit-tests': true }), /src test"$/u);
    });

    it(`${id} drops test when unit tests are off`, () => {
      assert.match(depsScript(stack, { 'unit-tests': false }), /src"$/u);
    });
  }
});
