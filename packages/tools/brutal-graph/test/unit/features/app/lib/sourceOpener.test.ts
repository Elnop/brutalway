import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';
import { sourceOpener } from '#src/features/app/lib/sourceOpener.ts';

function provider(url: string | null, opened?: string[]): SourceProvider {
  const base: SourceProvider = { read: async () => null, openUrl: () => url };
  return opened === undefined ? base : { ...base, open: (path) => opened.push(path) };
}

describe('sourceOpener', () => {
  it('calls open when the provider has it, whatever its URL', () => {
    const opened: string[] = [];
    const opener = sourceOpener(provider('/open?path=a.ts', opened), 'a.ts');
    assert.equal(opener?.kind, 'call');
    if (opener?.kind === 'call') {
      opener.open();
    }
    assert.deepEqual(opened, ['a.ts']);
  });

  it('links only to an http or https URL', () => {
    const url = 'https://github.com/o/r/blob/abc/a.ts';
    assert.deepEqual(sourceOpener(provider(url), 'a.ts'), { kind: 'link', url });
    assert.deepEqual(sourceOpener(provider('HTTP://host/a.ts'), 'a.ts'), {
      kind: 'link',
      url: 'HTTP://host/a.ts',
    });
    assert.equal(sourceOpener(provider('/open?path=a.ts'), 'a.ts'), null);
    assert.equal(sourceOpener(provider('javascript:alert(1)'), 'a.ts'), null);
    assert.equal(sourceOpener(provider(null), 'a.ts'), null);
    assert.equal(sourceOpener(undefined, 'a.ts'), null);
  });
});
