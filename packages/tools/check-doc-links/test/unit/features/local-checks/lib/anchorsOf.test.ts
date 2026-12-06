import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { anchorsOf } from '#src/features/local-checks/lib/anchorsOf.ts';

describe('anchorsOf', () => {
  it('slugs every heading, numbering repeats and dropping emoji', () => {
    assert.deepEqual(
      anchorsOf('# Hello World\n## Hello World\n## `code` and 🎉\n'),
      new Set(['hello-world', 'hello-world-1', 'code-and-']),
    );
  });

  it('keeps the id and the name of html anchors, lowercased', () => {
    const anchors = anchorsOf('<a id="Top"></a>\n<a name="end">x</a>\n');
    assert.equal(anchors.has('top'), true);
    assert.equal(anchors.has('end'), true);
  });

  it('a document without heading or anchor has none', () => {
    assert.equal(anchorsOf('just text\n').size, 0);
  });
});
