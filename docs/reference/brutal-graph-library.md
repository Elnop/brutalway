# brutal-graph as a library

The functions and React components that `brutal-graph` exports, to analyse a project or show its graph from your own code.

# Use it as a library

`brutal-graph/analyze` has no dependency on a browser, on the file system or on React, which is an optional peer. A bundler that resolves the `browser` condition, such as Vite, takes the WebAssembly build of oxc, and the test suite bundles it that way and runs it in Chromium, on a page without cross-origin isolation:

```ts
import { analyzeRepo, memorySourceFs } from 'brutal-graph/analyze';

const fs = memorySourceFs('/repo', {
  'src/main.ts': "import { add } from './add.ts';\nadd(1, 2);",
  'src/add.ts': 'export const add = (a: number, b: number) => a + b;',
});
const graph = await analyzeRepo(fs, { label: 'demo', toolVersion: '0.1.0' });
```

It also exports `diffGraphs`, `parseGraphJson`, `checkFormatVersion`, `FORMAT_VERSION`, the `SourceFs` type, the graph types such as `Graph`, and the `GithubLoadOptions` and `GithubFetch` types of the GitHub loader.

## Public GitHub repositories

```ts
import { analyzeRepo, loadGithubRepo, parseGithubUrl } from 'brutal-graph/analyze';

const ref = parseGithubUrl('https://github.com/owner/repo');
if (ref !== null) {
  const loaded = await loadGithubRepo(ref, { fetch });
  if (!('error' in loaded)) {
    const graph = await analyzeRepo(loaded.fs, {
      label: ref.repo,
      toolVersion: '0.1.0',
      url: loaded.url,
      commit: loaded.commit,
    });
  }
}
```

`parseGithubUrl` accepts `https://github.com/owner/repo`, the short form `owner/repo`, and a `/tree/<ref>/<subdir>` suffix that picks a branch or tag and a folder. It returns `null` for anything else.

Only public repositories are read, with no token, through the GitHub API and `raw.githubusercontent.com`. That brings these limits:

- a repository with more than `MAX_GITHUB_FILES` (5000) source files is refused;
- a file tree that GitHub reports as truncated is refused;
- the API rate limit of anonymous requests applies, and shows as a `rate-limited` error.

The error is `{ code, message }`, with `code` one of `not-found`, `rate-limited`, `truncated`, `too-many-files` and `network`. The `message` is written in French, ready to show to a user. For a repository that hits a limit, run `npx brutal-graph` on a local clone.

## Diff between two analyses

```ts
import { analyzeRepo, changedPaths, diffGraphs } from 'brutal-graph/analyze';

const base = await analyzeRepo(baseFs, { label: 'demo', toolVersion: '0.1.0' });
const head = await analyzeRepo(headFs, { label: 'demo', toolVersion: '0.1.0' });
const renames = [{ from: 'src/old.ts', to: 'src/renamed.ts' }];
const changed = await changedPaths(baseFs, headFs, headFs.paths, renames);
const diff = diffGraphs(base, head, renames, changed);
```

`diffGraphs(base, head, renames?, changed?)` is pure and returns a `GraphDiff` (see [The diff format](brutal-graph-formats.md#the-diff-format)). `renames` is a list of `Rename` (`{ from, to }`), where `from` is a path of the base and `to` a path of the head; one that matches neither graph is ignored. `changed` is a list of paths of the head whose content changed, for example from `changedPaths(baseReader, headReader, paths, renames)`, which compares the text of each path on the two sides (a reader is `{ read(path) }`, such as a `SourceFs`). The `GraphDiff`, `Rename` and related types, and `DIFF_FORMAT_VERSION`, are exported too.

## GitHub pull requests and commits

```ts
import {
  analyzeRepo,
  diffGraphs,
  loadGithubComparison,
  parseGithubPullUrl,
} from 'brutal-graph/analyze';

const pull = parseGithubPullUrl('https://github.com/owner/repo/pull/12');
if (pull !== null) {
  const loaded = await loadGithubComparison(
    { owner: pull.owner, repo: pull.repo, pull: pull.number },
    { fetch },
  );
  if (!('error' in loaded)) {
    const options = { label: pull.repo, toolVersion: '0.1.0', url: loaded.base.url };
    const base = await analyzeRepo(loaded.base.fs, { ...options, commit: loaded.base.commit });
    const head = await analyzeRepo(loaded.head.fs, { ...options, commit: loaded.head.commit });
    const diff = diffGraphs(base, head, loaded.renames, loaded.changed);
  }
}
```

`loadGithubComparison(target, { fetch })` takes one of:

- `{ owner, repo, pull }`, a pull request: the base is the merge base of the pull request and its head, as in « Files changed » on GitHub;
- `{ owner, repo, base, head }`, two refs (branches, tags or commits): the comparison is exactly `base` against `head`, like `--compare <base>..<head>`;
- `{ owner, repo, commit }`, a commit against its first parent. A commit without parent gives a `not-found` error.

It returns `{ error }`, with the same codes as `loadGithubRepo`, or:

| Field | Meaning |
|---|---|
| `base`, `head` | each a `{ fs, commit, url }` like `loadGithubRepo`. `base.commit` is the commit that was loaded |
| `renames` | read from the `previous_filename` of the renamed files |
| `changed` | the source files of the head whose text differs from the base, renames followed |
| `requestedBase` | the commit asked as the base (for a pull request, its base branch tip) |
| `mergeBase` | the merge base reported by GitHub. It is `base.commit` for a pull request, and equal to `requestedBase` when the head is ahead of the base |
| `truncated` | `true` when the compare API listed 300 files, its limit |

For a pull request, and for two refs where the head is ahead of the base, the compare API lists the changed files, so only those are downloaded for the head and the contents of the other files come from the base. That keeps a pull request inside the anonymous rate limit. For two refs that have diverged (the merge base is not the requested base, which includes a head that is behind), the base is loaded at the requested ref and the head is downloaded whole, and `renames` is empty because GitHub lists the changes from the merge base. When `truncated` is `true` the head is downloaded whole too, and `renames` only holds the renames of the 300 files that were listed, so it may be incomplete; a display of the result should say so. `onProgress(done, total, phase)` is called with `phase` `'base'` then `'head'`, each phase counting its own downloads.

`githubCapabilities(repository, { fetch, toolVersion })` builds `loadComparison` and `listCommits` for a public repository `{ owner, repo }` from `loadGithubComparison` and `loadGithubCommits(target, { fetch })`, which lists the commits of a repository (100 at most, optionally from `sha`), plus `readSource` that reads the files of the sides it loaded. The result goes straight to the `capabilities` of `GraphRoot`; `fetch` is injected, so it is testable without a network.

## React view

`brutal-graph/app` exports the view as `GraphApp`, with its `GraphAppProps` and `SourceProvider` types. It needs React 19, and you must import the stylesheet `brutal-graph/app.css` once:

```tsx
import { GraphApp } from 'brutal-graph/app';
import type { SourceProvider } from 'brutal-graph/app';
import type { Graph } from 'brutal-graph/analyze';
import 'brutal-graph/app.css';

const sources: SourceProvider = {
  read: async (path) => {
    const response = await fetch(`/source?path=${encodeURIComponent(path)}`);
    return response.ok ? response.text() : null;
  },
  openUrl: (path) => `https://github.com/owner/repo/blob/main/${path}`,
};

export function Viewer({ graph }: { graph: Graph }) {
  return <GraphApp graph={graph} sources={sources} title="owner/repo" />;
}
```

| Prop | Meaning |
|---|---|
| `graph` | the graph to show |
| `sources` | optional, a `SourceProvider`. Without it, the view shows only the `content` embedded in the graph (`--embed-sources`), if there is any |
| `title` | optional name of the project, shown as the first segment of the breadcrumb. It defaults to the label of the repository in the graph |
| `leading` | optional React content placed at the start of the header row, before the breadcrumb. It is provided by the host app, for a back link for instance |
| `trailing` | optional React content placed at the end of the header row, after the counts. It is provided by the host app, for actions for instance |

The header is one row: `leading`, the breadcrumb, the counts (`3 fichiers · 2 imports`), a flexible space, the « Exporter » button (see [Export the graph](../../packages/tools/brutal-graph/README.md#export-the-graph)), then `trailing`. Without the two slots it still shows the breadcrumb and the counts. On a narrow screen the row wraps, and a long breadcrumb scrolls horizontally inside its own line instead of pushing `trailing` out of view.

Keep `sources` stable, declared outside the component as above or memoized: a new object on each render reloads the source shown.

A `SourceProvider` has:

- `read(path, revision?)`: the text of a file, or `null` when it is not available. The changes view passes the commit to read it at (absent for the working tree), and a host that cannot read other revisions ignores it;
- `openUrl(path)`: a link to the file, or `null`. It is used when `open` is missing;
- `open?(path)`: opens the file itself, in an editor for instance. When set, it replaces the link.

## React root

`brutal-graph/app` also exports `GraphRoot`, the whole page: the landing, the views, the link and the history. `GraphApp` alone shows the simple view, without landing or history. Both are used the same way, `GraphRoot` taking the props of `GraphApp` (`graph`, `sources`, `title`, `leading`, `trailing`) and these:

```tsx
import { GraphRoot } from 'brutal-graph/app';
import type { GraphRootProps } from 'brutal-graph/app';
```

| Prop | Meaning |
|---|---|
| `linkScope` | optional, `'public'` or `'local'`. With `'local'`, the tooltip of « Copier le lien » says the link only works on this machine |
| `shareUrl` | optional, returns the URL « Copier le lien » copies. It defaults to the current address |
| `entryPoints` | optional, the cards of the landing. It defaults to the simple view |
| `initialFragment` | optional, the fragment to open, for a host that keeps its own routing. It is used only when the address of the page has no `#`, and is then written into the address with `replaceState` |
| `capabilities` | optional, what the host can do: `loadRevision(ref)`, `loadComparison(source)` returning `{ base, head, diff, truncated? }` for a `ComparisonSource` (`{ kind: 'pr', number }`, `{ kind: 'commits', base, head }`, `{ kind: 'commit', sha }`, `{ kind: 'worktree', base }` or `{ kind: 'default' }`), `listCommits(from?)` returning `CommitInfo[]` (`{ sha, parent, subject, date }`), and `readSource(revision, path)` to read a file at a commit when the host has no `sources` that can (`loadComparison` also receives `{ signal }`, aborted when the source changes before the answer). A view that requires a capability the host does not give is not offered |

An `EntryPoint` has an `id`, a `name`, a `description`, the `view` it opens, the `state` of that view as `key: value` fragment pairs, and optionally `requires`, a list of capabilities. The « Changements » entry requires `loadComparison`, and the commit navigation of the changes view requires `listCommits`. The landing hides an entry whose view is unknown or whose required capability is missing. `GraphRootProps`, the props of `GraphRoot` for a host that types them, `Capabilities` and `EntryPoint` are exported as types.

The site documentation follows once the site switches to this version.
