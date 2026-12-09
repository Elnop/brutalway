# brutal-graph formats

The JSON that `brutal-graph` writes for one analysis and for the diff between two, for tools that read it.

# The JSON format

`--json` and `analyzeRepo` produce a graph with a `formatVersion`, currently `"2.0"`:

```json
{
  "formatVersion": "2.0",
  "tool": { "name": "brutal-graph", "version": "0.1.0" },
  "createdAt": "2026-12-06T10:00:00.000Z",
  "repo": { "label": "my-repo", "url": null, "commit": null },
  "projects": [{ "path": ".", "name": "my-repo" }],
  "files": [{ "path": "src/main.ts", "role": "entry", "lang": "ts", "size": 120 }],
  "edges": [{ "from": 0, "to": 1, "kind": "static", "cycle": false }],
  "externals": [
    { "id": "package:react", "kind": "package", "name": "react" },
    { "id": "http:api.github.com", "kind": "http", "name": "api.github.com", "scope": "remote" }
  ],
  "externalEdges": [
    {
      "from": 0,
      "to": 0,
      "kind": "static",
      "locations": [{ "line": 1, "column": 22, "target": "react" }]
    },
    {
      "from": 0,
      "to": 1,
      "kind": "call",
      "locations": [{ "line": 8, "column": 3, "target": "/repos/:owner/:repo" }]
    }
  ],
  "unresolved": 1,
  "unresolvedImports": [{ "from": 0, "specifier": "./gone" }],
  "assets": 2
}
```

- `from` and `to` of an edge are indexes into `files`.
- `kind` of an edge is `static`, `dynamic`, `require`, `reexport`, `type` or `css`.
- `role` is `entry`, `component`, `hook`, `module`, `types`, `config`, `style`, `content` or `test`.
- `unresolvedImports` is read as an empty list when a file does not have it. It lists each import that resolves to nothing: `from` is an index into `files` and `specifier` is the text as written in the source, query included. `unresolved` is the length of that list.
- `assets` is optional: a file written before it existed does not have it.
- `content` appears on a file only with `--embed-sources`.
- `externals` and `externalEdges` are described below. `externalEdges` is read as an empty list when a file does not have it.

## External dependencies

Each `externals` entry is a node outside the repository, with a unique `id` (`<kind>:<name>`, a duplicate id makes the file invalid), a `kind`, a `name` and, for `http` nodes, a `scope`. The kind is an open string, so other kinds (environment variables, databases) can be added in a minor version. A reader keeps the kinds it does not know and ignores them.

| `kind` | `name` | Meaning |
|---|---|---|
| `package` | `react`, `@scope/name` | an npm package: the bare specifier with its scope, subpaths folded into the package (`lodash/fp` is `lodash`) |
| `builtin` | `node:fs` | a Node.js built-in, whether imported as `node:fs`, `fs` or `fs/promises` |
| `http` | `api.github.com`, `/api`, `?` | a network target, grouped by origin |

The `scope` of an `http` node says what its name is: `remote` for an origin (`api.github.com`, `localhost:3000`, even a host that is called `unknown`), `same-origin` for a path of the site itself (`/api`, grouped by first segment, or `/`), and `unknown` for the single node `http:?` of calls whose target cannot be resolved. The name of that node is `?`, which cannot be a host, so it never collides with a real origin: a host app shows its own label for it. `scope` is optional for other kinds and a reader ignores a value it does not know.

A package of the repository that resolves to its files stays internal and never appears here. The bare names of built-ins (`fs`, `path`, ...) are taken for built-ins even though an npm package can share the name (`buffer`, `process`, `punycode`).

Each `externalEdges` entry says that the file `from` (an index into `files`) uses the external `to` (an index into `externals`). A file has at most one edge per external and `kind`, and each use is one item of `locations`, sorted by position:

- `kind` is the import kind (`static`, `dynamic`, `require`, `reexport`, `type`, `css`) for a package or a built-in, and `call` for a network call;
- `line` and `column` start at 1 and point at the specifier of an import, or at the start of a call;
- `target` is the specifier as written (`lodash/fp`, `node:fs/promises`) for an import, and the path of the URL for a call. It is missing for a call whose target cannot be resolved.

The files that use an external are the `from` of its edges. A host that collapses folders adds up the edges of the files inside.

Network calls are found for `fetch` (also `globalThis.fetch`, `window.fetch`, `self.fetch`) and for the HTTP clients that the file imports or requires: `axios`, `ky`, `got`, `ofetch`, and `get` and `request` of `node:http` and `node:https`. The first argument is read as a URL, or as an options object: its `url` option, or `hostname` / `host`, `port` and `path` for `node:http` and `node:https`. The scheme is read in any case and the host is lowercased. An instance made with `axios.create`, `ky.create`, `ky.extend`, `got.extend` or `ofetch.create` is followed too, `const api = axios.create({ baseURL: 'https://api.x.io/v1' })` then `api.get('/users')` giving `api.x.io` and `/v1/users`. A literal `baseURL`, `baseUrl` or `prefixUrl` is joined to the path of each call. An instance without the option inherits the base of the client it comes from; one with an option that is not a literal (`process.env.API_URL`, a variable) sends its relative calls to the `http:?` node. An instance without any base only resolves absolute URLs and paths from the root. Clients are found through `import`, `require`, `require(...).default` and a destructured `require`. A file that declares its own `fetch` or client name (function, class, variable, plain parameter, or import of a local module) is not read for that name, wherever the declaration is in the file. Names that are destructured (`load({ fetch })`, `const { fetch } = event`), and `fetch` taken from `node-fetch`, `cross-fetch`, `isomorphic-fetch` or `undici` by `import` or `require`, still count as the network `fetch`. With `host` and `port` options, a port written in `host` wins, and a `port` that is not a literal gives an unknown target:

- a literal or template URL `https://api.github.com/repos/${owner}/${repo}?page=2` becomes the `api.github.com` node, with the target `/repos/:owner/:repo`: the host is lowercased, the port is kept, the query and the fragment are dropped, and a dynamic segment becomes `:name` after the variable or the property;
- a path from the root of the site, such as `/api/users/${id}`, is grouped by its first segment under the `/api` node, with the whole path as target (`/api/users/:id`); a call to the root is grouped under `/`;
- anything else becomes a call to the `http:?` node (scope `unknown`), without target, so that the file is still marked as calling the network: a variable, a URL that starts with a variable (`${BASE}/users`), a host with a variable, a relative path without a leading slash.

Calls made inside `node_modules` and URLs built across several functions or files are not followed.

## Versions

The format 2.0 replaces the `externals` of 1.x, which were `{ name, count }` entries without the files that use them. `parseGraphJson` still reads a 1.x file: each of its externals becomes a `package` node (a `builtin` node for a `node:` name or a bare built-in name), with no `externalEdges` because 1.x does not say which file imports what, and the count is dropped. The graph it returns has the version 2.0.

The version follows one policy. A file with a major version other than 1 or 2 is refused with an error that names the supported versions, because its meaning may have changed. A file with a newer minor version than the current one is read, with a warning, because it only adds fields and values: an unknown `role` is read as `module`, an unknown `lang` as `ts` and an unknown `kind` as `static`. With the supported version, an unknown value is an error. `parseGraphJson` applies it and returns either the graph, with its warning, or an error message.

# The diff format

`--compare ... --json` and `diffGraphs` produce a diff with a `diffFormatVersion`, currently `"1.0"`. It compares two graphs by file path, not by index:

```json
{
  "diffFormatVersion": "1.0",
  "tool": { "name": "brutal-graph", "version": "0.3.1" },
  "base": { "label": "my-repo", "url": null, "commit": "3f2c..." },
  "head": { "label": "my-repo", "url": null, "commit": null },
  "files": {
    "added": ["src/new.ts"],
    "removed": ["src/gone.ts"],
    "kept": 5,
    "renamed": [{ "from": "src/old.ts", "to": "src/renamed.ts" }],
    "changed": ["src/b.ts", "src/d.ts"]
  },
  "edges": {
    "added": [{ "from": "src/b.ts", "to": "src/a.ts", "kind": "static" }],
    "removed": [{ "from": "src/d.ts", "to": "src/c.ts", "kind": "static" }],
    "kept": 3
  },
  "cycles": {
    "appeared": [{ "files": ["src/a.ts", "src/b.ts"] }],
    "disappeared": [{ "files": ["src/c.ts", "src/d.ts"] }]
  },
  "externals": {
    "added": [{ "id": "package:react", "kind": "package", "name": "react" }],
    "removed": [{ "id": "builtin:node:path", "kind": "builtin", "name": "node:path" }]
  },
  "externalEdges": {
    "added": [{ "path": "src/new.ts", "externalId": "package:react", "kind": "static" }],
    "removed": [{ "path": "src/gone.ts", "externalId": "builtin:node:path", "kind": "static" }],
    "kept": 1
  }
}
```

- `base` and `head` are the `repo` of each analysis. `head.commit` is `null` for the working tree. `tool` is the one of the head.
- `files.changed` lists the kept files whose text differs between the two sides, a renamed file that was also modified included. It is read from the contents, not from the analysis, so it is given to `diffGraphs` by the caller (see `changedPaths`); `diffGraphs` without it leaves it empty.
- A rename maps the path of the base to the path of the head before anything is compared. `files.kept` counts the files of both sides, `renamed` among them, so `files.added` and `files.removed` never list a renamed file, and the paths of `edges`, `cycles` and `externalEdges` are the paths of the head.
- An edge is identified by `from`, `to` and `kind`, an external edge by `path`, `externalId` and `kind`, an external by its `id`. `kept` counts those present on both sides.
- A cycle is identified by its sorted set of files, as the « Cycles » layer groups them. A cycle that gains or loses a file appears in `disappeared` with its old files and in `appeared` with its new ones.
- Lists are sorted. The diff of a graph with itself is empty: nothing added, nothing removed.
