import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseSync } from 'oxc-parser';
import { findNetworkCalls } from '#src/features/analysis/lib/findNetworkCalls.ts';
import type { NetworkTarget } from '#src/features/analysis/types/ImportsTypes.ts';

function targetsOf(code: string, path = 'src/api.ts'): (NetworkTarget | null)[] {
  const { program, module } = parseSync(path, code, { lang: 'ts' });
  return findNetworkCalls(program, module).map((call) => call.target);
}

describe('findNetworkCalls', () => {
  it('finds fetch with a literal absolute url, grouped by origin', () => {
    assert.deepEqual(targetsOf("fetch('https://api.github.com/repos/x?page=2#top');"), [
      { name: 'api.github.com', path: '/repos/x' },
    ]);
  });

  it('keeps the port, lowercases the host and gives / for an empty path', () => {
    assert.deepEqual(targetsOf("fetch('http://LOCALHOST:3000');"), [
      { name: 'localhost:3000', path: '/' },
    ]);
  });

  it('groups a same-origin path under its first segment', () => {
    assert.deepEqual(targetsOf("fetch('/api/users/list');fetch('/');"), [
      { name: '/api', path: '/api/users/list' },
      { name: '/', path: '/' },
    ]);
  });

  it('turns template expressions into :param placeholders', () => {
    const code = [
      'fetch(`https://api.x.dev/users/${id}/posts/${post.slug}`);',
      'fetch(`/api/items/${a + b}`);',
    ].join('\n');
    assert.deepEqual(targetsOf(code), [
      { name: 'api.x.dev', path: '/users/:id/posts/:slug' },
      { name: '/api', path: '/api/items/:param' },
    ]);
  });

  it('folds string concatenation like a template', () => {
    assert.deepEqual(targetsOf("fetch('/api/users/' + id + '/avatar');"), [
      { name: '/api', path: '/api/users/:id/avatar' },
    ]);
  });

  it('reads through parentheses and type assertions', () => {
    assert.deepEqual(targetsOf("fetch(('/api/a' as string));"), [{ name: '/api', path: '/api/a' }]);
  });

  it('gives an unknown target for a value that cannot be resolved', () => {
    const code = [
      'fetch(url);',
      'fetch(`${BASE}/users`);',
      'fetch(BASE + "/users");',
      'fetch(`https://${host}/users`);',
      'fetch("users.json");',
      'fetch();',
      'fetch(`/${segment}/users`);',
    ].join('\n');
    assert.deepEqual(targetsOf(code), [null, null, null, null, null, null, null]);
  });

  it('finds globalThis.fetch and window.fetch', () => {
    assert.deepEqual(targetsOf("globalThis.fetch('/api/a');window.fetch('/api/b');"), [
      { name: '/api', path: '/api/a' },
      { name: '/api', path: '/api/b' },
    ]);
  });

  it('finds axios called directly, by method and with a url option', () => {
    const code = [
      "import axios from 'axios';",
      "axios('https://a.dev/one');",
      "axios.post('https://a.dev/two', body);",
      "axios.request({ url: '/api/three', method: 'get' });",
      'axios.get(dynamicUrl);',
    ].join('\n');
    assert.deepEqual(targetsOf(code), [
      { name: 'a.dev', path: '/one' },
      { name: 'a.dev', path: '/two' },
      { name: '/api', path: '/api/three' },
      null,
    ]);
  });

  it('finds ky, got and ofetch under any local name', () => {
    const code = [
      "import client from 'ky';",
      "import { got } from 'got';",
      "import { ofetch } from 'ofetch';",
      "client.get('https://k.dev/a');",
      "got('https://g.dev/b');",
      "ofetch('https://o.dev/c');",
    ].join('\n');
    assert.deepEqual(targetsOf(code), [
      { name: 'k.dev', path: '/a' },
      { name: 'g.dev', path: '/b' },
      { name: 'o.dev', path: '/c' },
    ]);
  });

  it('finds node:http and node:https get and request', () => {
    const code = [
      "import http from 'node:http';",
      "import * as https from 'https';",
      "import { get } from 'node:https';",
      "http.get('http://h.dev/a');",
      "https.request('https://s.dev/b');",
      "get('https://s.dev/c');",
    ].join('\n');
    assert.deepEqual(targetsOf(code), [
      { name: 'h.dev', path: '/a' },
      { name: 's.dev', path: '/b' },
      { name: 's.dev', path: '/c' },
    ]);
  });

  it('finds a client loaded with require', () => {
    const code = "const axios = require('axios');\naxios.get('https://r.dev/a');";
    assert.deepEqual(targetsOf(code, 'src/legacy.cjs'), [{ name: 'r.dev', path: '/a' }]);
  });

  it('ignores same-named methods on values that are not an imported client', () => {
    const code = [
      "import axios from 'axios';",
      "import { Router } from 'express';",
      "cache.get('/api/a');",
      "router.get('/api/b');",
      "axios.interceptors.use('/api/c');",
      "axios.create({ baseURL: '/api' });",
    ].join('\n');
    assert.deepEqual(targetsOf(code), []);
  });

  it('gives the offset of the call', () => {
    const code = "const é = 1;\nfetch('/api/a');";
    const { program, module } = parseSync('src/api.ts', code, { lang: 'ts' });
    const [call] = findNetworkCalls(program, module);
    assert.equal(call?.offset, code.indexOf('fetch'));
  });
});
