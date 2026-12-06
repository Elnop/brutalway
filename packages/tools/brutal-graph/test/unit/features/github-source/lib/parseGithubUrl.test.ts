import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseGithubUrl } from '#src/features/github-source/lib/parseGithubUrl.ts';

const plain = { owner: 'o', repo: 'r', ref: null, subdir: null };

describe('parseGithubUrl', () => {
  const accepted: [string, unknown][] = [
    ['https://github.com/o/r', plain],
    ['github.com/o/r', plain],
    ['o/r', plain],
    ['https://github.com/o/r.git', plain],
    ['https://github.com/o/r/', plain],
    ['https://github.com/o/r/tree/main', { ...plain, ref: 'main' }],
    [
      'https://github.com/o/r/tree/v1/packages/a/src',
      { ...plain, ref: 'v1', subdir: 'packages/a/src' },
    ],
    ['github.com/o/r/tree/dev/apps/web/', { ...plain, ref: 'dev', subdir: 'apps/web' }],
  ];
  for (const [input, expected] of accepted) {
    it(`accepts ${input}`, () => {
      assert.deepEqual(parseGithubUrl(input), expected);
    });
  }

  const rejected = [
    'https://gitlab.com/o/r',
    'https://evil.com/github.com/o/r',
    'example.com/o/r',
    'https://github.com/o',
    'https://github.com/o/r/issues/3',
    '',
  ];
  for (const input of rejected) {
    it(`rejects "${input}"`, () => {
      assert.equal(parseGithubUrl(input), null);
    });
  }
});
