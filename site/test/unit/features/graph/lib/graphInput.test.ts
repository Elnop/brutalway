import { describe, expect, it } from 'vitest';
import { graphInput } from '@/features/graph/lib/graphInput.ts';

describe('graphInput', () => {
  it('reads owner and repo from blob, query and ssh forms', () => {
    expect(graphInput('https://github.com/o/r')).toStrictEqual({
      kind: 'github',
      ref: { owner: 'o', repo: 'r', ref: null, subdir: null },
    });
    expect(graphInput('https://github.com/o/r?tab=readme')).toMatchObject({
      kind: 'github',
      ref: { owner: 'o', repo: 'r' },
    });
    expect(graphInput('https://github.com/o/r#readme')).toMatchObject({
      kind: 'github',
      ref: { owner: 'o', repo: 'r' },
    });
    expect(graphInput('git@github.com:o/r.git')).toMatchObject({
      kind: 'github',
      ref: { owner: 'o', repo: 'r', ref: null, subdir: null },
    });
    expect(graphInput('https://github.com/o/r/blob/main/src/x.ts')).toStrictEqual({
      kind: 'github',
      ref: { owner: 'o', repo: 'r', ref: 'main', subdir: 'src' },
    });
    expect(graphInput('https://github.com/o/r/blob/main/x.ts')).toStrictEqual({
      kind: 'github',
      ref: { owner: 'o', repo: 'r', ref: 'main', subdir: null },
    });
  });

  it('keeps owner and repo for other github pages', () => {
    const expected = { kind: 'github', ref: { owner: 'o', repo: 'r', ref: null, subdir: null } };
    expect(graphInput('https://github.com/o/r/issues/1')).toStrictEqual(expected);
    expect(graphInput('https://github.com/o/r/commits/main')).toStrictEqual(expected);
    expect(graphInput('https://github.com/o/r/pulls')).toStrictEqual(expected);
    expect(graphInput('https://github.com/o/r/blame/main/x.ts')).toStrictEqual(expected);
  });

  it('reads schemeless and short forms', () => {
    expect(graphInput('github.com/o/r/tree/main/src')).toStrictEqual({
      kind: 'github',
      ref: { owner: 'o', repo: 'r', ref: 'main', subdir: 'src' },
    });
    expect(graphInput('www.github.com/o/r/tree/main')).toStrictEqual({
      kind: 'github',
      ref: { owner: 'o', repo: 'r', ref: 'main', subdir: null },
    });
    expect(graphInput('github.com/o/r/blob/main/x.ts')).toStrictEqual({
      kind: 'github',
      ref: { owner: 'o', repo: 'r', ref: 'main', subdir: null },
    });
    expect(graphInput('github.com/o/r/issues/1')).toMatchObject({ kind: 'github' });
    expect(graphInput('o/r')).toStrictEqual({
      kind: 'github',
      ref: { owner: 'o', repo: 'r', ref: null, subdir: null },
    });
  });

  it('refuses gitlab.com/o/r with a message', () => {
    const result = graphInput('gitlab.com/o/r');
    expect(result.kind).toBe('error');
    expect(result).toHaveProperty('message', expect.stringContaining('GitHub'));
  });

  it('explains an empty input', () => {
    expect(graphInput('   ')).toStrictEqual({
      kind: 'error',
      message: 'Paste a GitHub repository URL, like github.com/owner/repo.',
    });
  });
});
