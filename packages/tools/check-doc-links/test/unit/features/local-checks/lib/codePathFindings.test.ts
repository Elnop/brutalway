import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { codePathFindings } from '#src/features/local-checks/lib/codePathFindings.ts';

const PREFIXES = ['src/', 'docs/'];

function project(files: string[]): string {
  const root = mkdtempSync(join(tmpdir(), 'code-paths-'));
  for (const file of files) {
    const path = join(root, file);
    if (file.endsWith('/')) {
      mkdirSync(path, { recursive: true });
    } else {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, '');
    }
  }
  return root;
}

function summary(content: string, files: string[], prefixes: string[] = PREFIXES): string[] {
  const findings = codePathFindings({ path: 'README.md', content }, project(files), prefixes);
  return findings.map((finding) => `${finding.rule} ${finding.line} ${finding.target}`);
}

describe('codePathFindings', () => {
  it('a path with a configured prefix must exist', () => {
    assert.deepEqual(summary('`src/a.ts`', ['src/a.ts']), []);
    assert.deepEqual(summary('\n`src/a.ts`', []), ['missing-path 2 src/a.ts']);
  });

  it('a line or a fragment suffix is dropped before resolving', () => {
    assert.deepEqual(summary('`src/a.ts:12` `src/a.ts#L3`', ['src/a.ts']), []);
    assert.deepEqual(summary('`src/a.ts:12`', []), ['missing-path 1 src/a.ts:12']);
  });

  it('a folder counts', () => {
    assert.deepEqual(summary('`docs/guides/`', ['docs/guides/']), []);
  });

  it('values that are not plain paths are not reported', () => {
    const values = [
      '`src/`',
      '`src/features/<name>/lib`',
      '`src/**/*.ts`',
      '`src/{a,b}`',
      '`src/a.ts and more`',
      '`lib/x.ts`',
      '`src/...`',
    ];
    assert.deepEqual(summary(values.join(' '), []), []);
  });

  it('a path in a fenced code block is not reported', () => {
    assert.deepEqual(summary('```\nsrc/a.ts\n```\n', []), []);
  });

  it('without prefixes, nothing is reported', () => {
    assert.deepEqual(summary('`src/a.ts`', [], []), []);
  });

  it('the finding carries the message', () => {
    const [finding] = codePathFindings(
      { path: 'docs/a.md', content: '`src/a.ts`' },
      project([]),
      PREFIXES,
    );
    assert.equal(
      finding?.message,
      [
        'docs/a.md:1 mentions src/a.ts, which does not exist in the project: ',
        'fix the path or remove it. ',
        'A path that states a convention is written as a pattern,',
        ' such as `dir/*.ts` or `dir/<feature>/X.test.ts`, which is not checked.',
      ].join(''),
    );
  });
});
