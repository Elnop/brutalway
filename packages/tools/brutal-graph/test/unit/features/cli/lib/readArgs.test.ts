import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readArgs } from '#src/features/cli/lib/readArgs.ts';

describe('readArgs', () => {
  it('applies the defaults', () => {
    assert.deepEqual(readArgs([]), {
      dir: '.',
      port: 4321,
      open: true,
      json: null,
      embedSources: false,
      compare: null,
      ignoredWithCompare: [],
    });
  });

  it('reads the directory and every flag', () => {
    assert.deepEqual(
      readArgs([
        'some/dir',
        '--port',
        '8080',
        '--no-open',
        '--json',
        'out.json',
        '--embed-sources',
      ]),
      {
        dir: 'some/dir',
        port: 8080,
        open: false,
        json: 'out.json',
        embedSources: true,
        compare: null,
        ignoredWithCompare: ['--port', '--no-open', '--embed-sources'],
      },
    );
  });

  it('accepts port 0', () => {
    assert.deepEqual(readArgs(['--port', '0']), {
      ...defaults(),
      port: 0,
      ignoredWithCompare: ['--port'],
    });
  });

  it('rejects an unknown flag', () => {
    const result = readArgs(['--nope']);
    assert.ok('error' in result);
    assert.match(result.error, /nope/u);
  });

  it('rejects a non numeric port', () => {
    const result = readArgs(['--port', 'abc']);
    assert.ok('error' in result);
    assert.match(result.error, /port/u);
  });

  it('rejects a port out of range', () => {
    assert.ok('error' in readArgs(['--port', '70000']));
  });

  it('rejects a flag missing its value', () => {
    assert.ok('error' in readArgs(['--json']));
  });

  it('reads --compare with one or two refs', () => {
    assert.deepEqual(readArgs(['--compare', 'main']), {
      ...defaults(),
      compare: { base: 'main', head: null },
    });
    assert.deepEqual(readArgs(['--compare', 'a..b']), {
      ...defaults(),
      compare: { base: 'a', head: 'b' },
    });
  });

  it('rejects a malformed --compare', () => {
    assert.ok('error' in readArgs(['--compare', '..b']));
    assert.ok('error' in readArgs(['--compare']));
  });

  it('rejects two directories', () => {
    assert.ok('error' in readArgs(['a', 'b']));
  });
});

function defaults() {
  return {
    dir: '.',
    port: 4321,
    open: true,
    json: null,
    embedSources: false,
    compare: null,
    ignoredWithCompare: [],
  };
}
