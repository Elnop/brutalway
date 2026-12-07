import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { legacyRedirectScript } from '@/features/seo/lib/legacyRedirectScript.ts';

const TABLE = {
  '#/docs/brutalway/README.md': '/docs/brutalway/README/',
  '#/docs/brutalway/docs/spaced file.md': '/docs/brutalway/docs/spaced%20file/',
  '#/docs': '/docs/brutalway/README/',
  '#/graph': '/graph/',
};

function replacedWith(hash: string): string[] {
  const calls: string[] = [];
  const code = legacyRedirectScript(TABLE).replaceAll(/^<script>|<\/script>$/gu, '');
  runInNewContext(code, {
    location: {
      hash,
      replace: (target: string) => {
        calls.push(target);
      },
    },
  });
  return calls;
}

describe('legacyRedirectScript', () => {
  it('wraps the code in a script element', () => {
    const script = legacyRedirectScript(TABLE);
    expect(script.startsWith('<script>')).toBe(true);
    expect(script.endsWith('</script>')).toBe(true);
  });

  it('keeps the section of a double hash', () => {
    expect(replacedWith('#/docs/brutalway/README.md#run-it')).toStrictEqual([
      '/docs/brutalway/README/#run-it',
    ]);
  });

  it('redirects a plain path', () => {
    expect(replacedWith('#/docs/brutalway/README.md')).toStrictEqual(['/docs/brutalway/README/']);
  });

  it('decodes the path before the lookup', () => {
    expect(replacedWith('#/docs/brutalway/docs/spaced%20file.md')).toStrictEqual([
      '/docs/brutalway/docs/spaced%20file/',
    ]);
  });

  it('redirects the bare section root', () => {
    expect(replacedWith('#/docs')).toStrictEqual(['/docs/brutalway/README/']);
  });

  it('keeps the graph query untouched', () => {
    expect(replacedWith('#/graph?repo=o%2Fr')).toStrictEqual(['/graph/?repo=o%2Fr']);
    expect(replacedWith('#/graph?file')).toStrictEqual(['/graph/?file']);
  });

  it('keeps both the query and the section', () => {
    expect(replacedWith('#/graph?file#top')).toStrictEqual(['/graph/?file#top']);
  });

  it('ignores a trailing slash on the legacy path', () => {
    expect(replacedWith('#/graph/')).toStrictEqual(['/graph/']);
  });

  it('does nothing for an empty hash, a landing anchor or an unknown path', () => {
    expect(replacedWith('')).toStrictEqual([]);
    expect(replacedWith('#')).toStrictEqual([]);
    expect(replacedWith('#top')).toStrictEqual([]);
    expect(replacedWith('#/')).toStrictEqual([]);
    expect(replacedWith('#/foo')).toStrictEqual([]);
    expect(replacedWith('#/constructor')).toStrictEqual([]);
  });

  it('does nothing and does not throw on a malformed escape', () => {
    expect(replacedWith('#/docs/brutalway/%E0%A4%A')).toStrictEqual([]);
  });

  it('escapes the less-than sign in the embedded table', () => {
    const script = legacyRedirectScript({ '#/a': '/</script>/' });
    expect(script.slice('<script>'.length, -'</script>'.length)).not.toContain('<');
  });
});
