import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseSync } from 'oxc-parser';
import { findNetworkCalls } from '#src/features/analysis/lib/findNetworkCalls.ts';
import type { NetworkTarget } from '#src/features/analysis/types/ImportsTypes.ts';
import TEXTS from '#test/support/fixtures/findNetworkCalls.json' with { type: 'json' };

function callsOf(code: string, path = 'src/api.ts'): (NetworkTarget | null)[] {
	const { program, module } = parseSync(path, code, { lang: 'ts' });
	return findNetworkCalls(program, module).map((call) => call.target);
}

function targetsOf(code: string, path = 'src/api.ts'): ({ name: string; path: string } | null)[] {
	return callsOf(code, path).map((target) =>
		target === null ? null : { name: target.name, path: target.path },
	);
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
		const code = TEXTS.turnsTemplateExpressionsIntoParamPlaceholdersCode;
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
		const code = TEXTS.givesAnUnknownTargetForACode;
		assert.deepEqual(targetsOf(code), [null, null, null, null, null, null, null]);
	});

	it('finds globalThis.fetch and window.fetch', () => {
		assert.deepEqual(targetsOf("globalThis.fetch('/api/a');window.fetch('/api/b');"), [
			{ name: '/api', path: '/api/a' },
			{ name: '/api', path: '/api/b' },
		]);
	});

	it('finds axios called directly, by method and with a url option', () => {
		const code = TEXTS.findsAxiosCalledDirectlyByMethodCode;
		assert.deepEqual(targetsOf(code), [
			{ name: 'a.dev', path: '/one' },
			{ name: 'a.dev', path: '/two' },
			{ name: '/api', path: '/api/three' },
			null,
		]);
	});

	it('finds ky, got and ofetch under any local name', () => {
		const code = TEXTS.findsKyGotAndOfetchUnderCode;
		assert.deepEqual(targetsOf(code), [
			{ name: 'k.dev', path: '/a' },
			{ name: 'g.dev', path: '/b' },
			{ name: 'o.dev', path: '/c' },
		]);
	});

	it('finds node:http and node:https get and request', () => {
		const code = TEXTS.findsNodeHttpAndNodeHttpsGetAndCode;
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
		const code = TEXTS.ignoresSameNamedMethodsOnValuesThatCode;
		assert.deepEqual(targetsOf(code), []);
	});

	it('gives the offset of the call', () => {
		const code = "const é = 1;\nfetch('/api/a');";
		const { program, module } = parseSync('src/api.ts', code, { lang: 'ts' });
		const [call] = findNetworkCalls(program, module);
		assert.equal(call?.offset, code.indexOf('fetch'));
	});

	it('marks the scope of a target: remote for an origin, same-origin for a path', () => {
		assert.deepEqual(
			callsOf("fetch('https://a.dev/x');fetch('/api/y');fetch('http://unknown/z');"),
			[
				{ name: 'a.dev', path: '/x', scope: 'remote' },
				{ name: '/api', path: '/api/y', scope: 'same-origin' },
				{ name: 'unknown', path: '/z', scope: 'remote' },
			],
		);
	});

	it('reads the scheme case-insensitively and lowercases the host', () => {
		assert.deepEqual(targetsOf("fetch('HTTPS://Up.IO/Path');"), [{ name: 'up.io', path: '/Path' }]);
	});

	it('follows an axios instance and joins its literal baseURL', () => {
		const code = TEXTS.followsAnAxiosInstanceAndJoinsCode;
		assert.deepEqual(targetsOf(code), [
			{ name: 'api.x.io', path: '/v1/users' },
			{ name: 'api.x.io', path: '/v1/users/:id' },
			{ name: 'other.io', path: '/a' },
			null,
			{ name: '/api', path: '/api/a' },
			null,
		]);
	});

	it('follows ky, got and ofetch instances with their own base option', () => {
		const code = TEXTS.followsKyGotAndOfetchInstancesCode;
		assert.deepEqual(targetsOf(code), [
			{ name: 'k.dev', path: '/api/users' },
			{ name: 'k2.dev', path: '/me' },
			{ name: 'g.dev', path: '/items' },
			{ name: 'o.dev', path: '/x/list' },
			{ name: 'o.dev', path: '/x/list/:id' },
		]);
	});

	it('does not follow create or extend on something that is not a client', () => {
		const code =
			"import axios from 'axios';\nconst store = makeStore.create({});\nstore.get('/api/a');";
		assert.deepEqual(targetsOf(code), []);
	});

	it('ignores fetch when the file declares its own', () => {
		const declared = TEXTS.ignoresFetchWhenTheFileDeclaresDeclared;
		const parameter = "export const run = (fetch) => fetch('/api/b');";
		const imported = "import { fetch } from './fetcher';\nfetch('/api/c');";
		const variable = "const fetch = makeFetch();\nfetch('/api/d');";
		for (const code of [declared, parameter, imported, variable]) {
			assert.deepEqual(targetsOf(code), []);
		}
	});

	it('keeps fetch imported from a fetch package and the global one', () => {
		assert.deepEqual(targetsOf("import fetch from 'node-fetch';\nfetch('/api/a');"), [
			{ name: '/api', path: '/api/a' },
		]);
	});

	it('ignores a client name shadowed by a parameter', () => {
		const code = "import axios from 'axios';\nexport const run = (axios) => axios.get('/api/a');";
		assert.deepEqual(targetsOf(code), []);
	});

	it('reads node http options with hostname or host, port and path', () => {
		const code = TEXTS.readsNodeHttpOptionsWithHostnameCode;
		assert.deepEqual(targetsOf(code), [
			{ name: 'api.dev', path: '/v1/items' },
			{ name: 'localhost:8080', path: '/' },
			null,
			{ name: 'h.dev', path: '/u/:id' },
		]);
	});

	it('finds destructured requires and the default of a required module', () => {
		const code = TEXTS.findsDestructuredRequiresAndTheDefaultCode;
		assert.deepEqual(targetsOf(code, 'src/legacy.cjs'), [
			{ name: 'o.dev', path: '/a' },
			{ name: 'a.dev', path: '/b' },
			{ name: 's.dev', path: '/c' },
		]);
	});

	it('gives an unknown target to relative calls on an instance whose base is not a literal', () => {
		const code = TEXTS.givesAnUnknownTargetToRelativeCode;
		assert.deepEqual(targetsOf(code), [
			null,
			null,
			null,
			{ name: 'abs.dev', path: '/x' },
			{ name: 'k.dev', path: '/users' },
		]);
	});

	it('lets a local variable shadow a client but keeps a required fetch package', () => {
		const shadowed =
			"import axios from 'axios';\nconst axios2 = 1;\nconst axios = mock();\naxios.get('/api/a');";
		const undici = "const { fetch } = require('undici');\nfetch('/api/b');";
		const nodeFetch = "const fetch = require('node-fetch');\nfetch('/api/c');";
		assert.deepEqual(targetsOf(shadowed), []);
		assert.deepEqual(targetsOf(undici, 'src/a.cjs'), [{ name: '/api', path: '/api/b' }]);
		assert.deepEqual(targetsOf(nodeFetch, 'src/b.cjs'), [{ name: '/api', path: '/api/c' }]);
	});

	it('keeps fetch as a network call when it is destructured', () => {
		const parameter =
			"export function load({ fetch }) { return fetch('/api/a'); }\nfetch('/api/b');";
		const variable = "const { fetch } = event;\nfetch('/api/c');";
		assert.deepEqual(targetsOf(parameter), [
			{ name: '/api', path: '/api/a' },
			{ name: '/api', path: '/api/b' },
		]);
		assert.deepEqual(targetsOf(variable), [{ name: '/api', path: '/api/c' }]);
	});

	it('gives an unknown target to a node http port that is not a literal', () => {
		const code = TEXTS.givesAnUnknownTargetToACode;
		assert.deepEqual(targetsOf(code), [null, { name: 'h.dev:8080', path: '/a' }]);
	});

	it('lets the port written in the host win over the port option', () => {
		const code = "import http from 'node:http';\nhttp.get({ host: 'h.dev:3000', port: 8080 });";
		assert.deepEqual(targetsOf(code), [{ name: 'h.dev:3000', path: '/' }]);
	});
});
