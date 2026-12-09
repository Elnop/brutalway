import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { stacks } from '#src/features/stacks/configs/stacksConfig.ts';
import { missingStackPaths } from '#test-support/missingStackPaths.ts';
import { satisfiesRules } from '#test-support/satisfiesRules.ts';
import { candidateValues, isChoice } from '#test-support/optionValues.ts';
import type { AnswerValue, StackOption } from '#src/shared/stack/StackTypes.ts';

const OPTIONS_DOC = 'docs/reference/options.md';
const DOMAIN_LAYOUT_STACK_IDS = ['package', 'fastify', 'vite', 'next', 'react-native'];
const REPOSITORY_ROOT = join(import.meta.dirname, ...Array<string>(8).fill('..'));

function shownValue(value: AnswerValue): string {
  if (typeof value === 'string') return `\`${value}\``;
  return value ? 'yes' : 'no';
}

function shownFlag(id: string, value: AnswerValue): string {
  if (typeof value === 'string') return `--${id} ${value}`;
  return value ? `--${id}` : `--no-${id}`;
}

function incompatibleFlags(option: StackOption, options: StackOption[]): string {
  return candidateValues(option)
    .flatMap((value) =>
      options
        .filter((other) => other.id !== option.id)
        .flatMap((other) =>
          candidateValues(other)
            .filter(
              (otherValue) =>
                !satisfiesRules(options, { [option.id]: value, [other.id]: otherValue }),
            )
            .map(
              (otherValue) =>
                `\`${shownFlag(option.id, value)}\` with \`${shownFlag(other.id, otherValue)}\``,
            ),
        ),
    )
    .join(', ');
}

function expectedRow(option: StackOption, options: StackOption[]): string[] {
  return [
    isChoice(option) ? `\`--${option.id}\`` : `\`--[no-]${option.id}\``,
    candidateValues(option).map(shownValue).join(', '),
    shownValue(option.default),
    incompatibleFlags(option, options),
  ];
}

function documentedRows(text: string): string[][] {
  return text
    .split('\n')
    .filter((line) => line.startsWith('| `--'))
    .map((line) =>
      line
        .slice(1, -1)
        .split('|')
        .map((cell) => cell.trim()),
    );
}

describe('the options page of each template', () => {
  for (const stack of stacks) {
    it(`lists the flag, values, default and incompatible flags of every ${stack.id} option`, () => {
      const text = readFileSync(join(REPOSITORY_ROOT, stack.directory, OPTIONS_DOC), 'utf8');
      assert.deepStrictEqual(
        documentedRows(text),
        stack.options.map((option) => expectedRow(option, stack.options)),
      );
    });
  }
});

describe('the stacks that follow the domain layout', () => {
  for (const stack of stacks.filter(({ id }) => DOMAIN_LAYOUT_STACK_IDS.includes(id))) {
    it(`finds every path that a ${stack.id} change removes, moves or edits in its template`, () => {
      assert.deepStrictEqual(missingStackPaths(stack, REPOSITORY_ROOT), []);
    });
  }
});
